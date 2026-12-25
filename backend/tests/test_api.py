import os

os.environ["DATABASE_URL"] = "sqlite:///./test_macche_dubati.db"
os.environ["RAZORPAY_KEY_ID"] = ""
os.environ["RAZORPAY_KEY_SECRET"] = ""

from fastapi.testclient import TestClient

from app.database import Base, SessionLocal, engine
from app.main import app
from app.seed import seed_initial_data


def setup_module():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()


client = TestClient(app)


def test_health_and_seed_catalog():
    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json()["brand"] == "Macche Dubati"

    products = client.get("/api/products")
    assert products.status_code == 200
    items = products.json()
    assert len(items) == 6
    assert all(item["status"] == "available" for item in items)

    artisans = client.get("/api/artisans")
    assert artisans.status_code == 200
    assert len(artisans.json()) == 3


def test_strict_one_of_one_checkout_flow():
    reserve_payload = {
        "product_ids": ["malnad-dusk"],
        "customer_name": "Ananya Kulkarni",
        "customer_email": "ananya@example.com",
        "customer_phone": "9876543210",
        "shipping_address": "12 Indiranagar 100ft Rd",
        "city": "Bengaluru",
        "state": "Karnataka",
        "pincode": "560038",
    }
    res = client.post("/api/checkout/reserve", json=reserve_payload)
    assert res.status_code == 200
    data = res.json()
    assert data["subtotal_inr"] == 3450
    assert data["amount_paise"] == 345000

    # Second concurrent buyer cannot reserve the same 1-of-1 piece
    conflict = client.post("/api/checkout/reserve", json=reserve_payload)
    assert conflict.status_code == 409

    # Verify payment transitions piece to SOLD
    verify = client.post(
        "/api/checkout/verify",
        json={
            "order_number": data["order_number"],
            "razorpay_order_id": data["razorpay_order_id"],
            "razorpay_payment_id": "pay_mock_123456",
            "razorpay_signature": "mock_sig",
        },
    )
    assert verify.status_code == 200
    assert verify.json()["status"] == "paid"

    product = client.get("/api/products/malnad-dusk").json()
    assert product["status"] == "sold"


def test_cancel_releases_reservation():
    reserve_payload = {
        "product_ids": ["deccan-sun"],
        "customer_name": "Rohan Deshmukh",
        "customer_email": "rohan@example.com",
        "customer_phone": "9876500000",
        "shipping_address": "MG Road",
        "city": "Pune",
        "state": "Maharashtra",
        "pincode": "411001",
    }
    res = client.post("/api/checkout/reserve", json=reserve_payload).json()
    assert client.get("/api/products/deccan-sun").json()["status"] == "reserved"

    cancel = client.post("/api/checkout/cancel", json={"order_number": res["order_number"]})
    assert cancel.status_code == 200
    assert cancel.json()["released"] is True
    assert client.get("/api/products/deccan-sun").json()["status"] == "available"


def test_newsletter_and_admin_flow():
    sub = client.post("/api/newsletter", json={"email": "collector@example.com"})
    assert sub.status_code == 200
    assert sub.json()["subscribed"] is True

    login = client.post(
        "/api/admin/login",
        json={"email": "admin@macchedubati.in", "password": "ChangeMe123!"},
    )
    assert login.status_code == 200
    token = login.json()["access_token"]

    orders = client.get("/api/admin/orders", headers={"Authorization": f"Bearer {token}"})
    assert orders.status_code == 200
    assert len(orders.json()) >= 1


def test_customer_auth_guest_order_linking_and_tracking():
    # Guest order placed in test_strict_one_of_one_checkout_flow used ananya@example.com
    # Step 1: Request registration OTP
    otp_req = client.post(
        "/api/auth/register/request-otp",
        json={
            "full_name": "Ananya Kulkarni",
            "email": "ananya@example.com",
            "password": "StrongPassword123",
            "phone": "9876543210",
        },
    )
    assert otp_req.status_code == 200
    dev_otp = otp_req.json()["dev_otp"]
    assert len(dev_otp) == 6

    # Wrong OTP is rejected
    bad_verify = client.post(
        "/api/auth/register/verify-otp",
        json={"email": "ananya@example.com", "otp": "000000"},
    )
    assert bad_verify.status_code == 400

    # Step 2: Verify valid OTP -> creates user & links guest order
    reg = client.post(
        "/api/auth/register/verify-otp",
        json={"email": "ananya@example.com", "otp": dev_otp},
    )
    assert reg.status_code == 201
    cust_token = reg.json()["access_token"]

    my_orders = client.get(
        "/api/my-orders",
        headers={"Authorization": f"Bearer {cust_token}"},
    )
    assert my_orders.status_code == 200
    orders_list = my_orders.json()
    assert len(orders_list) == 1
    order_num = orders_list[0]["order_number"]

    # Admin ships the order with courier + AWB tracking details
    admin_login = client.post(
        "/api/admin/login",
        json={"email": "admin@macchedubati.in", "password": "ChangeMe123!"},
    )
    admin_token = admin_login.json()["access_token"]
    ship_res = client.patch(
        f"/api/admin/orders/{order_num}",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "status": "shipped",
            "courier_name": "Delhivery",
            "tracking_number": "DLV987654321",
            "tracking_url": "https://www.delhivery.com/track/package/DLV987654321",
        },
    )
    assert ship_res.status_code == 200
    assert ship_res.json()["courier_name"] == "Delhivery"
    assert ship_res.json()["shipped_at"] is not None

    # Public tracking lookup requires matching email or phone
    wrong_track = client.post(
        "/api/orders/track",
        json={"order_number": order_num, "contact": "wrong@example.com"},
    )
    assert wrong_track.status_code == 403

    ok_track = client.post(
        "/api/orders/track",
        json={"order_number": order_num, "contact": "9876543210"},
    )
    assert ok_track.status_code == 200
    assert ok_track.json()["tracking_number"] == "DLV987654321"

    # Unauthenticated direct order lookup is removed (returns 404)
    direct = client.get(f"/api/orders/{order_num}")
    assert direct.status_code == 404

