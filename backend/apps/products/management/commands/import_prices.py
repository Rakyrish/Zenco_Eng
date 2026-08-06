"""Bulk-load product selling prices from a CSV.

Nothing here invents a price. Google requires `price` inside every `Offer`, so
until a real figure exists the product page correctly omits `offers` entirely
and is not eligible for merchant listings. This command is the path from "we
have a price list" to "every product page is a valid merchant listing" — the
schema layer already emits price, currency, availability, return policy and
shipping the moment `price_per_unit` is populated.

Typical use:

    # 1. Emit a template pre-filled with every product, price left blank
    python manage.py import_prices --template > prices.csv

    # 2. Fill in the price column, then preview
    python manage.py import_prices --file prices.csv

    # 3. Write
    python manage.py import_prices --file prices.csv --apply

    # Undo everything this command set
    python manage.py import_prices --revert --apply

CSV columns: `slug` and `price` are required; `currency` and `unit` optional.
Rows with a blank price are skipped, so a partially filled template is fine.
"""
import csv
import sys
from decimal import Decimal, InvalidOperation

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.products.models import Product

DEFAULT_CURRENCY = "KES"


class Command(BaseCommand):
    help = "Import product selling prices from a CSV (dry-run by default)."

    def add_arguments(self, parser):
        parser.add_argument("--file", help="CSV file to import.")
        parser.add_argument("--template", action="store_true",
                            help="Write a CSV template of all products to stdout and exit.")
        parser.add_argument("--apply", action="store_true",
                            help="Write changes. Without it the command only previews.")
        parser.add_argument("--revert", action="store_true",
                            help="Clear price_per_unit on every product.")

    def handle(self, *args, **options):
        if options["template"]:
            return self._template()
        if options["revert"]:
            return self._revert(options["apply"])
        if not options["file"]:
            raise CommandError("Provide --file <csv>, or --template to generate one.")
        return self._import(options["file"], options["apply"])

    def _template(self):
        writer = csv.writer(self.stdout)
        writer.writerow(["slug", "price", "currency", "unit", "name"])
        for p in Product.objects.filter(is_deleted=False).order_by("slug"):
            writer.writerow([
                p.slug,
                p.price_per_unit if p.price_per_unit is not None else "",
                p.price_currency or DEFAULT_CURRENCY,
                p.unit or "",
                p.name,
            ])

    def _import(self, path, apply_changes):
        try:
            with open(path, newline="", encoding="utf-8-sig") as fh:
                rows = list(csv.DictReader(fh))
        except OSError as exc:
            raise CommandError(f"could not read {path}: {exc}")

        if not rows:
            raise CommandError("CSV contained no rows.")
        missing = {"slug", "price"} - {(k or "").strip().lower() for k in rows[0]}
        if missing:
            raise CommandError(f"CSV missing required column(s): {', '.join(sorted(missing))}")

        by_slug = {p.slug: p for p in Product.objects.filter(is_deleted=False)}
        planned, skipped, errors = [], 0, []

        for line, row in enumerate(rows, start=2):
            row = {(k or "").strip().lower(): (v or "").strip() for k, v in row.items()}
            slug, raw = row.get("slug", ""), row.get("price", "")
            if not slug:
                errors.append(f"line {line}: blank slug")
                continue
            if not raw:
                skipped += 1
                continue
            product = by_slug.get(slug)
            if not product:
                errors.append(f"line {line}: no product with slug '{slug}'")
                continue
            try:
                price = Decimal(raw.replace(",", "").replace("KSh", "").strip())
            except (InvalidOperation, AttributeError):
                errors.append(f"line {line}: '{raw}' is not a number")
                continue
            if price <= 0:
                # A zero price would publish "KSh 0" against a product that is
                # genuinely quote-only — worse than publishing no offer at all.
                errors.append(f"line {line}: price must be greater than zero (got {price})")
                continue
            planned.append((product, price.quantize(Decimal("0.01")),
                            row.get("currency") or product.price_currency or DEFAULT_CURRENCY,
                            row.get("unit") or product.unit))

        for e in errors:
            self.stderr.write(self.style.ERROR(f"  {e}"))
        for product, price, currency, _unit in planned:
            self.stdout.write(f"  {product.slug}: {currency} {price}")

        self.stdout.write(
            f"\nrows: {len(rows)} | to set: {len(planned)} | blank price, skipped: {skipped} "
            f"| errors: {len(errors)}"
        )
        if errors and not planned:
            raise CommandError("nothing importable — fix the errors above.")

        if not apply_changes:
            self.stdout.write(self.style.WARNING(
                "\nDRY RUN — nothing written. Re-run with --apply to write."))
            return

        with transaction.atomic():
            for product, price, currency, unit in planned:
                product.price_per_unit = price
                product.price_currency = currency
                if unit:
                    product.unit = unit
                product.save(update_fields=["price_per_unit", "price_currency", "unit"])

        self.stdout.write(self.style.SUCCESS(f"\nPriced {len(planned)} products."))
        self.stdout.write(
            "Product pages become valid merchant listings on next revalidation "
            "(or immediately after a frontend rebuild)."
        )

    def _revert(self, apply_changes):
        targets = list(Product.objects.filter(is_deleted=False).exclude(price_per_unit=None))
        for p in targets:
            self.stdout.write(f"  clearing {p.slug} ({p.price_per_unit})")
        if not apply_changes:
            self.stdout.write(self.style.WARNING(
                f"\nDRY RUN — {len(targets)} would be cleared. Re-run with --apply."))
            return
        with transaction.atomic():
            for p in targets:
                p.price_per_unit = None
                p.save(update_fields=["price_per_unit"])
        self.stdout.write(self.style.SUCCESS(f"\nCleared prices on {len(targets)} products."))
