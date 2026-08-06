"""Assign deterministic internal SKUs to products that have none.

Every product shipped with an empty `sku`, so Product structured data carried no
stock identifier (the schema previously substituted a fabricated `MPN-{slug}`
value, which has been removed — an MPN names a manufacturer's part, and Zenco is
a supplier, not the manufacturer). A SKU by contrast is the seller's own
identifier, so generating one here is legitimate.

Codes are `ZEN-<CAT>-<NNNN>`, where CAT is a three-letter category code and NNNN
is a per-category sequence assigned in slug order. The scheme is deterministic:
re-running assigns the same code to the same product, and products that already
have a SKU are never touched.

The command is dry-run by default and reversible:

    python manage.py backfill_skus                # preview only
    python manage.py backfill_skus --apply        # write
    python manage.py backfill_skus --revert --apply   # clear generated SKUs
"""
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.products.models import Product

PREFIX = "ZEN"


def category_code(slug: str) -> str:
    """Three-letter, human-readable code from a category slug.

    Three or more words use the initials (mineral-wool-products -> MWP). Two
    words take two letters from the first plus one from the second, which reads
    far better than initials-plus-filler (refractory-bricks -> REB, not RBE).
    """
    words = [w for w in (slug or "uncategorised").replace("_", "-").split("-") if w]
    if not words:
        words = ["uncategorised"]
    if len(words) >= 3:
        code = "".join(w[0] for w in words[:3])
    elif len(words) == 2:
        code = words[0][:2] + words[1][0]
    else:
        code = words[0][:3]
    return code.upper().ljust(3, "X")


def build_assignments(products):
    """Return {product_id: sku} plus the resolved per-category codes."""
    # Guard against two category slugs collapsing to the same three letters.
    codes, used_codes = {}, set()
    slugs = sorted({(p.category.slug if p.category else "uncategorised") for p in products})
    for slug in slugs:
        base = category_code(slug)
        code, n = base, 1
        while code in used_codes:
            n += 1
            code = f"{base[:2]}{n}"
        used_codes.add(code)
        codes[slug] = code

    assignments, counters = {}, {}
    # Sort by slug so numbering is stable across runs regardless of DB ordering.
    for p in sorted(products, key=lambda x: x.slug or ""):
        slug = p.category.slug if p.category else "uncategorised"
        counters[slug] = counters.get(slug, 0) + 1
        assignments[p.id] = f"{PREFIX}-{codes[slug]}-{counters[slug]:04d}"
    return assignments, codes


class Command(BaseCommand):
    help = "Assign deterministic internal SKUs to products missing one."

    def add_arguments(self, parser):
        parser.add_argument("--apply", action="store_true",
                            help="Write changes. Without it the command only previews.")
        parser.add_argument("--revert", action="store_true",
                            help="Clear SKUs that match the generated ZEN-<CAT>-<NNNN> pattern.")

    def handle(self, *args, **options):
        apply_changes = options["apply"]
        products = list(Product.objects.filter(is_deleted=False).select_related("category"))

        if options["revert"]:
            return self._revert(products, apply_changes)

        assignments, codes = build_assignments(products)
        pending = [p for p in products if not (p.sku or "").strip()]
        existing = {(p.sku or "").strip() for p in products if (p.sku or "").strip()}

        self.stdout.write(f"category codes: {codes}")
        self.stdout.write(
            f"products: {len(products)} | already have a SKU: {len(products) - len(pending)} "
            f"| to assign: {len(pending)}"
        )

        planned = []
        for p in sorted(pending, key=lambda x: x.slug or ""):
            sku = assignments[p.id]
            if sku in existing:
                self.stderr.write(self.style.WARNING(f"  collision, skipping: {sku} ({p.slug})"))
                continue
            existing.add(sku)
            planned.append((p, sku))
            self.stdout.write(f"  {sku}  {p.slug}")

        if not apply_changes:
            self.stdout.write(self.style.WARNING(
                f"\nDRY RUN — nothing written. {len(planned)} would be assigned. "
                f"Re-run with --apply to write."))
            return

        with transaction.atomic():
            for p, sku in planned:
                p.sku = sku
                p.save(update_fields=["sku"])
        self.stdout.write(self.style.SUCCESS(f"\nAssigned {len(planned)} SKUs."))

    def _revert(self, products, apply_changes):
        import re
        pattern = re.compile(rf"^{PREFIX}-[A-Z0-9]{{3}}-\d{{4}}$")
        targets = [p for p in products if pattern.match((p.sku or "").strip())]
        for p in targets:
            self.stdout.write(f"  clearing {p.sku}  {p.slug}")
        if not apply_changes:
            self.stdout.write(self.style.WARNING(
                f"\nDRY RUN — {len(targets)} would be cleared. Re-run with --apply."))
            return
        with transaction.atomic():
            for p in targets:
                p.sku = ""
                p.save(update_fields=["sku"])
        self.stdout.write(self.style.SUCCESS(f"\nCleared {len(targets)} generated SKUs."))
