from sqlalchemy.orm import Session

from .auth import hash_password
from .config import get_settings
from .models import AdminUser, Artisan, Product

SEED_ARTISANS = [
    {
        "name": "Shanta Tai",
        "initials": "ST",
        "years_craft": 28,
        "specialty": "Master of Ilkal Border Patchwork",
        "quote": (
            "My grandmother taught me how to keep the running stitch straight without ever "
            "drawing a chalk line. Today, my direct wages from Macche Dubati pay for my "
            "granddaughter’s college books."
        ),
        "village_ward": "Macche Village, Ward 3",
        "pieces_stitched": 140,
        "avatar_bg": "#B85032",
        "avatar_accent": "#1E2F4D",
    },
    {
        "name": "Laxmi Devi",
        "initials": "LD",
        "years_craft": 19,
        "specialty": "Indigo & Kasuti Motif Specialist",
        "quote": (
            "Arranging colors from old sarees is like painting a rangoli on cloth. Every "
            "afternoon, we gather on our veranda in Belagavi’s breeze, sing folk songs, and "
            "create pieces that never repeat."
        ),
        "village_ward": "Macche Village, Ward 1",
        "pieces_stitched": 98,
        "avatar_bg": "#1E2F4D",
        "avatar_accent": "#D49A2A",
    },
    {
        "name": "Kavita",
        "initials": "KV",
        "years_craft": 11,
        "specialty": "Fine Hand-Hemming & Throws",
        "quote": (
            "Families across India cherish knowing who stitched their blanket. Signing my "
            "name on each 1-of-1 tag makes me proud that Macche’s rural artistry lives in so "
            "many bedrooms."
        ),
        "village_ward": "Macche Village, Ward 5",
        "pieces_stitched": 75,
        "avatar_bg": "#264C44",
        "avatar_accent": "#B85032",
    },
]

SEED_PRODUCTS = [
    {
        "id": "malnad-dusk",
        "code": "MD-001",
        "name": "Malnad Dusk Dubati",
        "category": "double",
        "category_label": "Double Bed",
        "price_inr": 3450,
        "sarees_recycled": 5,
        "dimensions": '90" × 100" (228 × 254 cm)',
        "weight": "Semi-thick all-season cotton • 5 layers (~1.7 kg)",
        "artisan_name": "Shanta Tai",
        "palette_name": "Terracotta & Ochre",
        "story": (
            "Inspired by late-evening light across the Western Ghats, this generous double-bed "
            "dubati layers sun-washed terracotta cotton sarees with handloom ochre borders and "
            "fine ivory running stitches."
        ),
        "artisan_note": (
            "I paired two vintage Dharwad cotton sarees with a deep rust border so the blanket "
            "feels warm yet airy all night."
        ),
        "care": "Cold gentle wash with mild soap. Dry in shade to keep natural earthy tones rich.",
        "theme_json": {
            "bg": "#B85032",
            "patch1": "#D49A2A",
            "patch2": "#6F2C1E",
            "patch3": "#EFE6D8",
            "accent": "#1E2F4D",
            "stitch": "#FAF6F0",
            "motif": "diamonds",
        },
    },
    {
        "id": "kaveri-indigo",
        "code": "MD-002",
        "name": "Kaveri Indigo Quilt",
        "category": "double",
        "category_label": "Double Bed",
        "price_inr": 3600,
        "sarees_recycled": 6,
        "dimensions": '90" × 102" (228 × 260 cm)',
        "weight": "Semi-thick all-season cotton • 6 layers (~1.9 kg)",
        "artisan_name": "Laxmi Devi",
        "palette_name": "Indigo & Ivory",
        "story": (
            "A serene symphony of deep river indigo, faded denim-blue cotton, and crisp "
            "unbleached ivory saree panels. Tightly hand-quilted with contrasting turmeric "
            "and cream threads."
        ),
        "artisan_note": (
            "Indigo cotton sarees soften faster than any other weave. This 1-of-1 piece took "
            "six full afternoons of rhythmic stitching."
        ),
        "care": "Wash separately on first wash in cold water. Line dry in indirect sunlight.",
        "theme_json": {
            "bg": "#1E2F4D",
            "patch1": "#EFE6D8",
            "patch2": "#3B5978",
            "patch3": "#D49A2A",
            "accent": "#B85032",
            "stitch": "#FAF6F0",
            "motif": "florals",
        },
    },
    {
        "id": "deccan-sun",
        "code": "MD-003",
        "name": "Deccan Sun Dubati",
        "category": "single",
        "category_label": "Single Bed",
        "price_inr": 2450,
        "sarees_recycled": 4,
        "dimensions": '60" × 90" (152 × 228 cm)',
        "weight": "Semi-thick all-season cotton • 4 layers (~1.2 kg)",
        "artisan_name": "Savitri Akka",
        "palette_name": "Forest & Marigold",
        "story": (
            "Bright marigold saffron meets lush Malnad forest green in this cheerful single-bed "
            "dubati. Ideal for solo sleepers, AC rooms, or draped across a wooden daybed."
        ),
        "artisan_note": (
            "The temple borders along the edges come from a 20-year-old festive cotton saree "
            "donated by a family near Belagavi."
        ),
        "care": "Gentle hand or machine wash in cold water. Do not bleach.",
        "theme_json": {
            "bg": "#264C44",
            "patch1": "#D49A2A",
            "patch2": "#1A3630",
            "patch3": "#F4E9D8",
            "accent": "#B85032",
            "stitch": "#FFF7E8",
            "motif": "temples",
        },
    },
    {
        "id": "ilkal-heritage",
        "code": "MD-004",
        "name": "Ilkal Border Heritage Dubati",
        "category": "double",
        "category_label": "Double Bed",
        "price_inr": 3350,
        "sarees_recycled": 5,
        "dimensions": '88" × 98" (223 × 248 cm)',
        "weight": "Semi-thick all-season cotton • 5 layers (~1.6 kg)",
        "artisan_name": "Parvati",
        "palette_name": "Crimson & Mustard",
        "story": (
            "A tribute to North Karnataka’s iconic Ilkal weaving tradition—featuring rescued "
            "crimson pallus, mustard check weaves, and geometric temple-spire motifs stitched "
            "into a collectible quilt."
        ),
        "artisan_note": (
            "Every border strip was hand-aligned to celebrate the original weavers who wove "
            "these sarees decades ago."
        ),
        "care": "Cold wash with mild liquid detergent. Dry flat or line dry in shade.",
        "theme_json": {
            "bg": "#8C2D2B",
            "patch1": "#D49A2A",
            "patch2": "#4A1D1F",
            "patch3": "#EFE6D8",
            "accent": "#1E2F4D",
            "stitch": "#FAF6F0",
            "motif": "stripes",
        },
    },
    {
        "id": "monsoon-earth",
        "code": "MD-005",
        "name": "Monsoon Earth Throw",
        "category": "throw",
        "category_label": "Throws & Wraps",
        "price_inr": 1850,
        "sarees_recycled": 4,
        "dimensions": '52" × 74" (132 × 188 cm)',
        "weight": "Semi-thick all-season cotton • 4 layers (~1.0 kg)",
        "artisan_name": "Kavita",
        "palette_name": "Earth & Teal",
        "story": (
            "Lightweight yet grounding, this sofa throw and reading wrap blends wet-earth brown, "
            "peacock teal, and soft sand cotton layers—perfect for monsoon evenings with filter coffee."
        ),
        "artisan_note": (
            "I finished all four edges with a delicate double-whipped hand stitch so it drapes "
            "gracefully over any armchair."
        ),
        "care": "Easy cold machine wash on delicate cycle. Softens further with every wash.",
        "theme_json": {
            "bg": "#5C4338",
            "patch1": "#2D6A6A",
            "patch2": "#E3D5C1",
            "patch3": "#C97B4B",
            "accent": "#D49A2A",
            "stitch": "#FAF6F0",
            "motif": "diamonds",
        },
    },
    {
        "id": "belgaum-bloom",
        "code": "MD-006",
        "name": "Belgaum Bloom Dubati",
        "category": "single",
        "category_label": "Single Bed",
        "price_inr": 2650,
        "sarees_recycled": 4,
        "dimensions": '62" × 90" (157 × 228 cm)',
        "weight": "Semi-thick all-season cotton • 4 layers (~1.3 kg)",
        "artisan_name": "Meenakshi",
        "palette_name": "Plum & Saffron",
        "story": (
            "Rich jamun plum, warm saffron gold, and delicate floral block-print patches come "
            "together in a joyful single-bed dubati brimming with rural Karnataka charm."
        ),
        "artisan_note": (
            "This blanket uses four contrasting floral sarees so flipping it over gives your "
            "bedroom a completely fresh look."
        ),
        "care": "Gentle cold wash. Dry in shade to protect the deep plum hues.",
        "theme_json": {
            "bg": "#5B2A48",
            "patch1": "#D49A2A",
            "patch2": "#8F3E58",
            "patch3": "#F6EDE0",
            "accent": "#1E2F4D",
            "stitch": "#FAF6F0",
            "motif": "florals",
        },
    },
]


def seed_initial_data(db: Session) -> None:
    settings = get_settings()

    if db.query(AdminUser).count() == 0:
        db.add(
            AdminUser(
                email=settings.admin_email,
                password_hash=hash_password(settings.admin_password),
                full_name="Macche Collective Admin",
            )
        )
        db.commit()

    artisan_map: dict[str, int] = {}
    if db.query(Artisan).count() == 0:
        for data in SEED_ARTISANS:
            artisan = Artisan(**data)
            db.add(artisan)
            db.flush()
            artisan_map[artisan.name] = artisan.id
        db.commit()
    else:
        for artisan in db.query(Artisan).all():
            artisan_map[artisan.name] = artisan.id

    if db.query(Product).count() == 0:
        for item in SEED_PRODUCTS:
            product = Product(
                **item,
                artisan_id=artisan_map.get(item["artisan_name"]),
                status="available",
            )
            db.add(product)
        db.commit()
