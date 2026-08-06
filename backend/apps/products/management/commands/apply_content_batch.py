"""
Management command: apply_content_batch

Writes reviewed Phase 5 content drafts (intro/short_description + overview)
to the DB from a JSON file shaped as:
  {"<product-id>": {"name": "...", "short_description": "...", "overview": "..."}, ...}

"name" is informational only (for readable command output) and is not written.
Idempotent — re-running with the same file re-applies the same values.
Use --dry-run to preview without saving.
"""
import json

from django.core.management.base import BaseCommand, CommandError

from apps.products.models import Product


class Command(BaseCommand):
    help = 'Write a reviewed batch of intro/overview content drafts to Product rows.'

    def add_arguments(self, parser):
        parser.add_argument('json_file', type=str, help='Path to the batch JSON file.')
        parser.add_argument('--dry-run', action='store_true', help='Preview changes without saving.')

    def handle(self, *args, **options):
        dry_run = options['dry_run']
        path = options['json_file']

        try:
            with open(path) as f:
                batch = json.load(f)
        except FileNotFoundError:
            raise CommandError(f'File not found: {path}')
        except json.JSONDecodeError as e:
            raise CommandError(f'Invalid JSON in {path}: {e}')

        applied = 0
        for product_id, draft in batch.items():
            try:
                product = Product.objects.get(id=product_id)
            except Product.DoesNotExist:
                self.stderr.write(self.style.ERROR(f'  Product {product_id} not found — skipped.'))
                continue

            new_short = draft.get('short_description', '').strip()
            new_overview = draft.get('overview', '').strip()

            self.stdout.write(f"\n{draft.get('name', product.name)!r} ({product.slug})")
            if new_short and new_short != product.short_description:
                self.stdout.write(f'  short_description: updated ({len(new_short)} chars)')
            if new_overview and new_overview != product.overview:
                self.stdout.write(f'  overview: updated ({len(new_overview.split())} words)')

            applied += 1
            if not dry_run:
                if new_short:
                    product.short_description = new_short
                if new_overview:
                    product.overview = new_overview
                product.save(update_fields=['short_description', 'overview', 'updated_at'])

        verb = 'Would apply' if dry_run else 'Applied'
        self.stdout.write(self.style.SUCCESS(f'\n{verb} content for {applied} of {len(batch)} products.'))
