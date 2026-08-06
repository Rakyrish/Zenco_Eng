"""
Management command: backfill_display_names

Populates display_name and seo_title for existing products using the same
derivation rules Product.save() applies to new products (apps/products/naming.py) —
strips the doorway "Supplier/Supply in <location>" clause into display_name
(optionally appending a real temperature rating already stored in schema_data),
and rewrites seo_title to the clean geo-phrased variant without the brand
suffix (added by the frontend at render time).

Safe to re-run: recomputes deterministically from name/schema_data each time.
Use --dry-run to preview changes without writing them.
"""
from django.core.management.base import BaseCommand

from apps.products.models import Product
from apps.products.naming import derive_display_name, derive_seo_title


class Command(BaseCommand):
    help = 'Backfill display_name and seo_title for existing products from name + schema_data.'

    def add_arguments(self, parser):
        parser.add_argument('--dry-run', action='store_true', help='Preview changes without saving.')

    def handle(self, *args, **options):
        dry_run = options['dry_run']
        products = Product.objects.filter(is_deleted=False).order_by('name')
        changed = 0

        for product in products:
            new_display_name = derive_display_name(product.name, product.schema_data)
            new_seo_title = derive_seo_title(product.name)

            if new_display_name == product.display_name and new_seo_title == product.seo_title:
                continue

            changed += 1
            self.stdout.write(
                f"{product.name!r}\n"
                f"  display_name: {product.display_name!r} -> {new_display_name!r}\n"
                f"  seo_title:    {product.seo_title!r} -> {new_seo_title!r}"
            )

            if not dry_run:
                product.display_name = new_display_name
                product.seo_title = new_seo_title
                product.save(update_fields=['display_name', 'seo_title', 'updated_at'])

        verb = 'Would update' if dry_run else 'Updated'
        self.stdout.write(self.style.SUCCESS(f"\n{verb} {changed} of {products.count()} products."))
