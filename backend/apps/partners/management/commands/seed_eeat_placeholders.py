"""
Management command: seed_eeat_placeholders

Creates placeholder credential and testimonial rows so the admin dashboard
credentials tab has structure to edit rather than an empty screen.

Everything created here is:
  * seeded with is_active=False, so it CANNOT render on the public site
  * named with an explicit [REPLACE] marker

That is deliberate. Plausible-looking invented ISO numbers, manufacturer
partnerships, or named client testimonials would function as real false claims
the moment somebody flipped is_active — a legal and trust problem, not just an
SEO one. Obvious placeholders cannot be mistaken for real credentials.

Fill these in with genuine details via the admin, then activate them.

Safe to re-run — uses update_or_create keyed on the placeholder name, and it
will never overwrite a record that has been edited away from its marker.
"""
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.partners.models import Partner
from apps.testimonials.models import Testimonial

MARKER = '[REPLACE]'

PLACEHOLDER_PARTNERS = [
    {
        'name': f'{MARKER} ISO Certification – e.g. ISO 9001:2015',
        'partner_type': 'certification',
        'description': 'Replace with the certification name, issuing body, certificate number, and expiry date.',
        'sort_order': 1,
    },
    {
        'name': f'{MARKER} Quality / Safety Certification',
        'partner_type': 'certification',
        'description': 'Replace with any additional certification held — quality, safety, or environmental.',
        'sort_order': 2,
    },
    {
        'name': f'{MARKER} Refractory Manufacturer Partnership',
        'partner_type': 'supplier',
        'description': 'Replace with the manufacturer you are an authorised supplier or distributor for.',
        'sort_order': 3,
    },
    {
        'name': f'{MARKER} Insulation Manufacturer Partnership',
        'partner_type': 'supplier',
        'description': 'Replace with the insulation manufacturer name and the nature of the relationship.',
        'sort_order': 4,
    },
    {
        'name': f'{MARKER} Industry Association Membership',
        'partner_type': 'association',
        'description': 'Replace with any trade or engineering association membership.',
        'sort_order': 5,
    },
    {
        'name': f'{MARKER} Client Reference – Cement or Steel',
        'partner_type': 'client',
        'description': 'Replace with a named client who has agreed to be listed publicly.',
        'sort_order': 6,
    },
    {
        'name': f'{MARKER} Client Reference – Power or Sugar',
        'partner_type': 'client',
        'description': 'Replace with a named client who has agreed to be listed publicly.',
        'sort_order': 7,
    },
]

PLACEHOLDER_TESTIMONIALS = [
    {
        'author_name': f'{MARKER} Client contact name',
        'author_role': 'Replace with their job title',
        'company': 'Replace with company name (with their permission)',
        'industry': 'Cement Manufacturing',
        'text': (
            'Replace this with a genuine quotation from the client. Do not publish an invented '
            'testimonial — it must be something the named person actually said and has agreed to '
            'have attributed to them.'
        ),
        'rating': 5,
        'sort_order': 1,
    },
    {
        'author_name': f'{MARKER} Client contact name',
        'author_role': 'Replace with their job title',
        'company': 'Replace with company name (with their permission)',
        'industry': 'Power Generation',
        'text': (
            'Replace this with a genuine quotation from the client. Do not publish an invented '
            'testimonial — it must be something the named person actually said and has agreed to '
            'have attributed to them.'
        ),
        'rating': 5,
        'sort_order': 2,
    },
    {
        'author_name': f'{MARKER} Client contact name',
        'author_role': 'Replace with their job title',
        'company': 'Replace with company name (with their permission)',
        'industry': 'Sugar Manufacturing',
        'text': (
            'Replace this with a genuine quotation from the client. Do not publish an invented '
            'testimonial — it must be something the named person actually said and has agreed to '
            'have attributed to them.'
        ),
        'rating': 5,
        'sort_order': 3,
    },
]


class Command(BaseCommand):
    help = 'Seeds inactive placeholder credentials and testimonials for the admin credentials tab.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Delete remaining placeholder rows (those still carrying the [REPLACE] marker).',
        )

    @transaction.atomic
    def handle(self, *args, **options):
        if options['clear']:
            partners = Partner.objects.filter(name__startswith=MARKER)
            testimonials = Testimonial.objects.filter(author_name__startswith=MARKER)
            p_count, t_count = partners.count(), testimonials.count()
            partners.delete()
            testimonials.delete()
            self.stdout.write(self.style.SUCCESS(
                f'Removed {p_count} placeholder credential(s) and {t_count} placeholder testimonial(s). '
                f'Edited records were left untouched.'
            ))
            return

        for data in PLACEHOLDER_PARTNERS:
            _, created = Partner.objects.update_or_create(
                name=data['name'],
                defaults={**data, 'is_active': False},
            )
            self.stdout.write(f"  {'created' if created else 'refreshed'}: {data['name']}")

        for data in PLACEHOLDER_TESTIMONIALS:
            _, created = Testimonial.objects.update_or_create(
                author_name=data['author_name'],
                industry=data['industry'],
                defaults={**data, 'is_active': False, 'is_featured': False},
            )
            self.stdout.write(f"  {'created' if created else 'refreshed'}: testimonial ({data['industry']})")

        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS(
            f'{len(PLACEHOLDER_PARTNERS)} credential and {len(PLACEHOLDER_TESTIMONIALS)} testimonial '
            f'placeholders seeded, all inactive.'
        ))
        self.stdout.write(self.style.WARNING(
            'These are INACTIVE and will not appear on the site. Replace the [REPLACE] text with real '
            'details in Admin → Credentials, then tick Active (and Featured, for testimonials) to publish.'
        ))
