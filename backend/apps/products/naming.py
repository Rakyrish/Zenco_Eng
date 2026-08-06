"""
Shared product-name derivation used by Product.save() (for new products) and
the backfill_display_names management command (for existing rows), so both
paths produce identical output from identical input.
"""
import re

from django.utils.text import slugify

_LOCATION_SUFFIX_RE = re.compile(r'\s*(?:Supplier|Supply)\s+in\s+.+$', re.IGNORECASE)
_TEMP_RE = re.compile(r'-?\d+(?:\.\d+)?\s*°C')


def strip_location_suffix(name):
    """Removes a trailing "Supplier/Supply in <location>" doorway-page clause."""
    base = _LOCATION_SUFFIX_RE.sub('', name or '').strip()
    base = re.sub(r'\s{2,}', ' ', base).strip(' -,')
    return base or (name or '').strip()


def derive_display_name(name, schema_data=None):
    """
    Clean product name for H1/cards/breadcrumbs/WhatsApp — the doorway location
    clause is stripped, and a real temperature rating already stored in
    schema_data is appended in parentheses (never invented; ranges use the
    max/headline figure, e.g. "900°C to 1750°C" -> "1750°C").
    """
    base = strip_location_suffix(name)
    matches = _TEMP_RE.findall(str((schema_data or {}).get('temperature_rating') or ''))
    if matches:
        return f"{base} ({matches[-1].replace(' ', '')})"
    return base


def derive_seo_title(name):
    """
    Geo-phrased <title>/meta variant — kept separate from display_name so
    the H1/cards/breadcrumbs stay clean. The brand suffix
    ("| Zenco Systems Ltd — Engineering Division") is appended by the
    frontend's generatePageMetadata() at render time; do not add it here.
    """
    base = strip_location_suffix(name)
    return f"{base} Supplier in Nairobi, Kenya"[:70]


def generate_slug_base(name):
    """
    Slug convention (enforced here so new products can't reproduce the
    malformed/doorway slugs found in the Phase 1 SEO audit): lowercase,
    hyphenated, product name only (location/supplier clause stripped),
    max 6 words. Collision suffixing (-2, -3, ...) is still handled by the
    caller in Product.save().
    """
    base = strip_location_suffix(name)
    slug = slugify(base)
    words = slug.split('-')
    if len(words) > 6:
        slug = '-'.join(words[:6])
    return slug


_MAX_SLUG_WORDS = 8  # a little slack above generate_slug_base's own 6-word target
_MAX_SLUG_SEGMENT_LEN = 30  # loose backstop against runaway single "words"

# The actual Phase 1 bug pattern was a location name fused onto the end of the
# preceding word with no hyphen (e.g. "...blanketnairobi", "...rollnairobi") —
# checking raw segment length doesn't catch this (the fused segments were only
# 11-14 chars, well under any sane length cutoff). Detect the fusion directly:
# a segment that *contains* a location word but isn't *equal* to it.
_LOCATION_WORDS = ('nairobi', 'kenya', 'mombasa', 'kisumu', 'nakuru', 'eldoret',
                   'uganda', 'tanzania', 'rwanda', 'burundi', 'ethiopia')


def is_valid_slug(slug):
    """
    Structural sanity check — not a duplicate of Django's SlugField validator
    (which only checks character set). Catches the exact malformed-slug pattern
    found in the Phase 1 audit (a location word fused onto the previous word
    with no hyphen) plus generic length/word-count sanity limits.
    """
    if not slug or slug != slug.lower():
        return False
    words = slug.split('-')
    if len(words) > _MAX_SLUG_WORDS:
        return False
    for word in words:
        if not word or len(word) > _MAX_SLUG_SEGMENT_LEN:
            return False
        if any(loc in word and word != loc for loc in _LOCATION_WORDS):
            return False
    return True


def normalize_product_name(name):
    """
    Same normalization used for the Phase 1 duplicate-products audit: lowercase,
    strip the location/supplier doorway clause, collapse punctuation — two
    product rows with the same normalized name are the same real-world product.
    """
    base = strip_location_suffix(name).lower()
    base = re.sub(r'[^a-z0-9\s]', '', base)
    base = re.sub(r'\s+', ' ', base).strip()
    return base


def find_duplicate_product(name, exclude_pk=None):
    """
    Returns the first existing, non-deleted product whose normalized name
    matches `name`, or None. Used to abort product creation before a new
    duplicate row gets written (see Product.save()).
    """
    from .models import Product  # local import — naming.py is imported by models.py

    target = normalize_product_name(name)
    if not target:
        return None
    qs = Product.objects.filter(is_deleted=False)
    if exclude_pk:
        qs = qs.exclude(pk=exclude_pk)
    for product in qs.only('id', 'name', 'slug'):
        if normalize_product_name(product.name) == target:
            return product
    return None
