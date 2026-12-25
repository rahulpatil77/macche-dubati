import hashlib
import hmac
import secrets
import razorpay

from ..config import get_settings


class RazorpayService:
    def __init__(self) -> None:
        self.settings = get_settings()

    @property
    def is_live_configured(self) -> bool:
        return self.settings.razorpay_configured

    def _client(self) -> razorpay.Client:
        return razorpay.Client(
            auth=(self.settings.razorpay_key_id, self.settings.razorpay_key_secret)
        )

    def create_order(self, order_number: str, amount_paise: int) -> dict:
        if not self.is_live_configured:
            return {
                "id": f"order_mock_{secrets.token_hex(8)}",
                "amount": amount_paise,
                "currency": "INR",
                "receipt": order_number,
                "is_mock": True,
                "key_id": "rzp_test_mock_mode",
            }

        client = self._client()
        rzp_order = client.order.create(
            {
                "amount": amount_paise,
                "currency": "INR",
                "receipt": order_number,
                "payment_capture": 1,
                "notes": {
                    "brand": "Macche Dubati",
                    "order_number": order_number,
                },
            }
        )
        return {
            "id": rzp_order["id"],
            "amount": rzp_order["amount"],
            "currency": rzp_order["currency"],
            "receipt": order_number,
            "is_mock": False,
            "key_id": self.settings.razorpay_key_id,
        }

    def verify_payment_signature(
        self, razorpay_order_id: str, razorpay_payment_id: str, razorpay_signature: str
    ) -> bool:
        if not self.is_live_configured:
            # In mock mode (when Razorpay keys are not yet configured in .env)
            return razorpay_order_id.startswith("order_mock_") and bool(razorpay_payment_id)

        client = self._client()
        try:
            client.utility.verify_payment_signature(
                {
                    "razorpay_order_id": razorpay_order_id,
                    "razorpay_payment_id": razorpay_payment_id,
                    "razorpay_signature": razorpay_signature,
                }
            )
            return True
        except razorpay.errors.SignatureVerificationError:
            return False

    def verify_webhook_signature(self, payload_body: bytes, signature_header: str) -> bool:
        secret = self.settings.razorpay_webhook_secret
        if not secret:
            return False
        expected = hmac.new(
            secret.encode("utf-8"),
            payload_body,
            hashlib.sha256,
        ).hexdigest()
        return hmac.compare_digest(expected, signature_header)
