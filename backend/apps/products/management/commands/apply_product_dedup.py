"""
Management command: apply_product_dedup

Applies the Phase 4 SEO-remediation dedup plan approved for the 9 duplicate
product groups found in the Phase 1 audit:
  - Renames the 2 canonical slugs that still carried the old doorway
    "-supplier-nairobi" suffix to a clean, convention-matching slug.
  - Unpublishes (status='archived', is_active=False) the 15 loser rows —
    the corresponding 301s live in frontend/next.config.js.

One-time, hardcoded to the specific approved product IDs (not a general
dedup tool) — safe to re-run, --dry-run previews without saving.
"""
from django.core.management.base import BaseCommand

from apps.products.models import Product

# Canonical rows whose own slug needs cleaning up (old doorway slug -> new clean slug)
CANONICAL_SLUG_RENAMES = {
    '50635c20-729f-4a63-b4c2-cdd0a306f387': 'high-alumina-refractory-castable',
    'e5342a2b-cc11-4ed6-a208-c45d3484456f': 'refractory-brick',
}

# Loser rows to unpublish (301 redirect to their group's canonical lives in next.config.js)
LOSER_IDS = [
    'ab59ed14-70d0-4991-a09e-290173b0ac37',  # calcium-silicate-board-supplier-kenya
    '476b9ed7-fc26-45cf-bd81-3ad9f02a6b88',  # calcium-silicate-board-supplier-nairobi
    '3600fa2b-0fd5-4a56-a394-7eb1ef87ce0e',  # calcium-silicate-insulation-board-in-kenya-uganda-tanzania
    '860e9663-9506-449c-8f7e-5f63b6a7c200',  # calcium-silicate-insulation-board-supplier-nairobi
    'fcbc9e25-5c95-4d69-b951-3d5913dd1e94',  # ceramic-fiber-blanket-in-kenya-uganda-tanzania
    'db1ba414-595f-4707-b832-5898eebcbe61',  # ceramic-fiber-blanket-supplier-kenya
    '2c3d7fc9-6c05-4836-884b-3a1899bd8845',  # high-temperature-textile-supplier-nairobi
    'e60954d8-5a67-4dbc-a7e3-266c816d29b5',  # high-temperature-textile-rollnairobi (malformed)
    '5b13a5ae-5c8c-4959-a4d0-af53df73676c',  # high-temperature-textile-roll-supplier-nairobi
    'f4a83f92-5225-4a5e-aa96-81ca7dc47b7c',  # high-temperature-textile-rope-supplier-nairobi
    '7da39f54-6048-47d3-a8a9-ce50f34592af',  # high-temperature-textile-rope-supplier
    'e2ad9866-ef23-45fe-b4f7-cc42c5108a79',  # high-temperature-insulation-blanket-supplier-nairobi
    '531d88a4-ff9c-4033-b716-7c97d9b932cc',  # high-temperature-insulation-blanketnairobi (malformed)
    '0cc7424b-2f76-41af-ba8e-168c20384074',  # high-alumina-refractory-castable-supplier-nairobi-kenya
    '06a76701-13c1-42fc-9d9a-28587d2f7526',  # refractory-brick-supply-nairobi
]


class Command(BaseCommand):
    help = 'Apply the approved Phase 4 dedup plan: rename 2 canonical slugs, unpublish 15 loser products.'

    def add_arguments(self, parser):
        parser.add_argument('--dry-run', action='store_true', help='Preview changes without saving.')

    def handle(self, *args, **options):
        dry_run = options['dry_run']

        self.stdout.write('--- Canonical slug renames ---')
        for product_id, new_slug in CANONICAL_SLUG_RENAMES.items():
            try:
                product = Product.objects.get(id=product_id)
            except Product.DoesNotExist:
                self.stderr.write(self.style.ERROR(f'  Product {product_id} not found — skipped.'))
                continue
            if product.slug == new_slug:
                self.stdout.write(f'  {product.name!r} already at {new_slug!r} — no change.')
                continue
            self.stdout.write(f'  {product.name!r}: {product.slug!r} -> {new_slug!r}')
            if not dry_run:
                product.slug = new_slug
                product.save(update_fields=['slug', 'updated_at'])

        self.stdout.write('\n--- Unpublishing loser rows ---')
        unpublished = 0
        for product_id in LOSER_IDS:
            try:
                product = Product.objects.get(id=product_id)
            except Product.DoesNotExist:
                self.stderr.write(self.style.ERROR(f'  Product {product_id} not found — skipped.'))
                continue
            if product.status == 'archived' and not product.is_active:
                self.stdout.write(f'  {product.slug!r} already unpublished — no change.')
                continue
            self.stdout.write(f'  {product.slug!r} ({product.name!r}) -> archived/inactive')
            unpublished += 1
            if not dry_run:
                product.status = 'archived'
                product.is_active = False
                product.save(update_fields=['status', 'is_active', 'updated_at'])

        verb = 'Would unpublish' if dry_run else 'Unpublished'
        self.stdout.write(self.style.SUCCESS(f'\n{verb} {unpublished} of {len(LOSER_IDS)} loser products.'))
