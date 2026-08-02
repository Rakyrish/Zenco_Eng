"""
Management command: regenerate_product_content

Batch-regenerates rich AI product content (long-form description, comparison
paragraph, FAQ, technical data sheet, tags, keywords) for existing products,
using the same AI content engine as the admin "Generate with AI" button
(apps.operations.ai_content.call_product_content_ai).

Deliberately does NOT touch name, slug, seo_title, or seo_description —
those are already live/indexed, and changing slug in particular would break
existing indexed URLs and recreate the soft-404 problem the SEO audit fixed.
"""
import json
import time

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.operations.ai_content import call_product_content_ai, validate_internal_links
from apps.products.models import Product


def _build_context(product):
    specs_summary = ", ".join(
        f"{k}: {v}" for k, v in list((product.specifications or {}).items())[:8]
    )
    return (
        f"Product name: {product.name}. "
        f"Category: {product.category.name if product.category else 'Uncategorized'}. "
        f"Existing short description: {product.short_description}. "
        f"Existing specifications: {specs_summary or 'none recorded'}."
    )


class Command(BaseCommand):
    help = (
        "Batch-regenerate rich AI product content (long description, comparison "
        "paragraph, FAQ, TDS, tags) for existing products. Leaves name/slug/seo_title/"
        "seo_description untouched to avoid breaking indexed URLs."
    )

    def add_arguments(self, parser):
        parser.add_argument('--slug', help='Only regenerate a single product by slug (for testing).')
        parser.add_argument('--limit', type=int, help='Only process the first N products.')
        parser.add_argument('--dry-run', action='store_true', help='Call the AI and print a summary but do not save.')
        parser.add_argument('--sleep', type=float, default=1.0, help='Seconds to sleep between API calls (default 1.0).')

    def handle(self, *args, **options):
        qs = Product.objects.filter(is_deleted=False).order_by('id')
        if options['slug']:
            qs = qs.filter(slug=options['slug'])
        if options['limit']:
            qs = qs[:options['limit']]

        total = qs.count()
        self.stdout.write(f"Regenerating content for {total} product(s)...")

        succeeded = 0
        skipped_no_image = 0
        failed = 0

        for i, product in enumerate(qs, start=1):
            schema = product.schema_data if isinstance(product.schema_data, dict) else {}
            image_url = schema.get('cloudinary_image_url') or (product.image.url if product.image else None)

            if not image_url:
                self.stdout.write(self.style.WARNING(f"  [{i}/{total}] Skipping '{product.name}' — no image available."))
                skipped_no_image += 1
                continue

            self.stdout.write(f"  [{i}/{total}] Generating content for '{product.name}'...")
            try:
                raw = call_product_content_ai(_build_context(product), image_url=image_url)
                generated = json.loads(raw)
            except Exception as exc:
                self.stdout.write(self.style.ERROR(f"    ✗ Failed: {exc}"))
                failed += 1
                time.sleep(options['sleep'])
                continue

            attrs = generated.get('product_attributes') or {}
            synonyms = [str(s).strip() for s in (generated.get('common_names_synonyms') or []) if str(s).strip()]
            applications = attrs.get('applications') or generated.get('applications')
            industry_use = attrs.get('industry_use') or []
            packaging = str(attrs.get('packaging') or product.packaging or '')[:255]

            new_schema = {
                **schema,
                'benefits': generated.get('benefits') or [],
                'features': generated.get('features') or [],
                'properties': generated.get('properties') or [],
                'faq_section': generated.get('faq_section') or [],
                'industries_served': industry_use,
                # Validated, not trusted — the model proposes paths it has not
                # verified, and unvalidated suggestions previously produced 110
                # dead internal links across the catalogue.
                'internal_linking_suggestions': validate_internal_links(
                    generated.get('internal_linking_suggestions') or []
                ),
                'seo_keywords': generated.get('seo_keywords') or schema.get('seo_keywords'),
                'product_tags': generated.get('product_tags') or [],
                'common_names_synonyms': synonyms,
                'focus_keyword': generated.get('focus_keyword') or schema.get('focus_keyword'),
                'material_composition': attrs.get('material_composition', ''),
                'temperature_rating': attrs.get('temperature_rating', ''),
                'density': attrs.get('density', ''),
                'thermal_conductivity': attrs.get('thermal_conductivity', ''),
                'compressive_strength': attrs.get('compressive_strength', ''),
                'dimensions_thickness': attrs.get('dimensions_thickness', ''),
                'standards_compliance': attrs.get('standards_compliance', ''),
                'installation_guidelines': attrs.get('installation_guidelines', ''),
                'technical_data_sheet': generated.get('technical_data_sheet') or {},
                'comparison_paragraph': generated.get('comparison_paragraph', ''),
                'product_information_summary': generated.get('product_information_summary', ''),
                'what_it_is': generated.get('what_it_is', ''),
                'why_it_matters': generated.get('why_it_matters', ''),
                'main_application': generated.get('main_application', ''),
                'product_types': generated.get('product_types') or [],
                'why_buy_from_zenco': generated.get('why_buy_from_zenco', ''),
                'packaging_options': generated.get('packaging_options') or [],
                'safe_handling_storage': generated.get('safe_handling_storage', ''),
                'quality_assurance': generated.get('quality_assurance', ''),
                'ai_generated_at': timezone.now().isoformat(),
            }

            new_specs = {
                **({'Synonyms': ', '.join(synonyms)} if synonyms else {}),
                **({'Material Composition': attrs['material_composition']} if attrs.get('material_composition') else {}),
                **({'Temperature Rating': attrs['temperature_rating']} if attrs.get('temperature_rating') else {}),
                **({'Density': attrs['density']} if attrs.get('density') else {}),
                **({'Thermal Conductivity': attrs['thermal_conductivity']} if attrs.get('thermal_conductivity') else {}),
                **({'Compressive Strength': attrs['compressive_strength']} if attrs.get('compressive_strength') else {}),
                **({'Dimensions & Thickness': attrs['dimensions_thickness']} if attrs.get('dimensions_thickness') else {}),
                **({'Standards Compliance': attrs['standards_compliance']} if attrs.get('standards_compliance') else {}),
                **({'Installation Guidelines': attrs['installation_guidelines']} if attrs.get('installation_guidelines') else {}),
                **(product.specifications or {}),  # existing, human-verified specs win on key collisions
            }

            new_description = generated.get('product_description') or product.description
            new_short_description = str(generated.get('short_product_description') or product.short_description)[:700]
            word_count = len(new_description.split())
            comparison_present = bool(new_schema['comparison_paragraph'])

            if options['dry_run']:
                self.stdout.write(self.style.SUCCESS(
                    f"    (dry-run) would update: description={word_count} words, "
                    f"comparison_paragraph={'yes' if comparison_present else 'NO'}, "
                    f"faq={len(new_schema['faq_section'])} items"
                ))
                succeeded += 1
                time.sleep(options['sleep'])
                continue

            product.description = new_description
            product.short_description = new_short_description
            product.specifications = new_specs
            if isinstance(applications, list) and applications:
                product.applications = applications
            product.packaging = packaging
            product.schema_data = new_schema
            product.save(update_fields=[
                'description', 'short_description', 'specifications',
                'applications', 'packaging', 'schema_data', 'updated_at',
            ])

            self.stdout.write(self.style.SUCCESS(
                f"    ✓ Updated: description={word_count} words, comparison_paragraph="
                f"{'yes' if comparison_present else 'NO'}, faq={len(new_schema['faq_section'])} items"
            ))
            succeeded += 1
            time.sleep(options['sleep'])

        self.stdout.write(self.style.SUCCESS(
            f"\nDone. Updated: {succeeded}, skipped (no image): {skipped_no_image}, "
            f"failed: {failed}, total: {total}"
        ))
