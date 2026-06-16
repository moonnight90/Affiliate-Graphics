import os
import re

GRAPHIC_TYPE_SUFFIXES = {
    "banner": "banner",
    "graphic": "marketing_graphic",
    "marketing_graphic": "marketing_graphic",
    "logo": "other",
}


def parse_filename(filename):
    name, extension = os.path.splitext(filename)
    parts = name.split("_")
    prefix = parts[0]
    graphic_type = "other"

    for part in parts[1:]:
        normalized = part.lower()
        if normalized in GRAPHIC_TYPE_SUFFIXES:
            graphic_type = GRAPHIC_TYPE_SUFFIXES[normalized]
            break

    safe_filename = re.sub(r"[^\w.\-]", "_", filename)

    return {
        "prefix": prefix,
        "is_numeric": prefix.isdigit(),
        "graphic_type": graphic_type,
        "safe_filename": safe_filename,
        "extension": extension.lower(),
    }


def match_affiliate(filename):
    from users.models import Affiliate

    parsed = parse_filename(filename)
    prefix = parsed["prefix"]

    print(f"Matching affiliate for filename: {filename}, prefix: {prefix}, is_numeric: {parsed['is_numeric']}, graphic_type: {parsed['graphic_type']}")

    try:
        if parsed["is_numeric"]:
            print(f"Searching for affiliate by ID: {prefix}")
            affiliate = Affiliate.objects.select_related("user").get(id=int(prefix))
            print(f"Found affiliate by ID: {affiliate.id}")
        else:
            affiliate = Affiliate.objects.select_related("user").get(coupon_code__iexact=prefix)
        return affiliate, parsed["graphic_type"], None
    except Affiliate.DoesNotExist:
        return None, parsed["graphic_type"], f"No affiliate found for '{prefix}'"


def build_saved_filename(affiliate_id, graphic_type, extension):
    return f"{affiliate_id}_{graphic_type}{extension}"
