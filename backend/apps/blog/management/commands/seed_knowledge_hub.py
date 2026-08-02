"""
Management command: seed_knowledge_hub

Seeds the educational content cluster (categories + long-form articles) into
the BlogPost model. Safe to re-run — uses update_or_create on slug.

Article bodies live in apps/blog/knowledge_hub_content.py so the content is
reviewable separately from this command's logic.

By default posts are created as drafts so they can be reviewed before going
live; pass --publish to set them published.
"""
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from apps.blog.models import BlogCategory, BlogPost
from apps.blog.knowledge_hub_content import ARTICLES, CATEGORIES
from apps.products.models import Product


class Command(BaseCommand):
    help = 'Seeds the educational knowledge-hub blog cluster (categories and long-form articles).'

    def add_arguments(self, parser):
        parser.add_argument(
            '--publish',
            action='store_true',
            help='Publish the articles immediately instead of creating them as drafts.',
        )
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Report what would be created or updated without writing to the database.',
        )

    @transaction.atomic
    def handle(self, *args, **options):
        publish = options['publish']
        dry_run = options['dry_run']
        status = 'published' if publish else 'draft'

        if dry_run:
            self.stdout.write(self.style.WARNING('DRY RUN — no changes will be written.\n'))

        # Validate up front. Without this an over-length field surfaces as a raw
        # psycopg DataError with no indication of which article caused it.
        limits = {'seo_title': 70, 'seo_description': 160, 'excerpt': 300, 'title': 255, 'slug': 280}
        violations = []
        for article in ARTICLES:
            for field, limit in limits.items():
                value = article.get(field, '')
                if len(value) > limit:
                    violations.append(f"  {article['slug']}: {field} is {len(value)} chars (max {limit})")
        if violations:
            self.stdout.write(self.style.ERROR('Content exceeds model field limits:'))
            for line in violations:
                self.stdout.write(self.style.ERROR(line))
            raise CommandError(f'{len(violations)} field(s) over length — fix the content and re-run.')

        categories = {}
        for data in CATEGORIES:
            if dry_run:
                exists = BlogCategory.objects.filter(slug=data['slug']).exists()
                self.stdout.write(f"  category {'update' if exists else 'create'}: {data['name']}")
                continue
            category, created = BlogCategory.objects.update_or_create(
                slug=data['slug'],
                defaults={
                    'name': data['name'],
                    'description': data['description'],
                    'color': data['color'],
                },
            )
            categories[data['slug']] = category
            self.stdout.write(
                self.style.SUCCESS(f"  {'created' if created else 'updated'} category: {category.name}")
            )

        created_count = 0
        updated_count = 0
        missing_products = []

        for article in ARTICLES:
            word_count = len(article['content'].split())

            if dry_run:
                exists = BlogPost.objects.filter(slug=article['slug']).exists()
                self.stdout.write(
                    f"  article {'update' if exists else 'create'}: {article['slug']} (~{word_count} words)"
                )
                continue

            post, created = BlogPost.objects.update_or_create(
                slug=article['slug'],
                defaults={
                    'title': article['title'],
                    'category': categories.get(article['category_slug']),
                    'excerpt': article['excerpt'],
                    'content': article['content'].strip(),
                    'tags': article['tags'],
                    'faq_data': article['faq_data'],
                    'seo_title': article['seo_title'],
                    'seo_description': article['seo_description'],
                    'status': status,
                    'is_featured': article.get('is_featured', False),
                    'is_deleted': False,
                    # published_at is set by BlogPost.save() when status flips to
                    # published, but only if it is not already set — so seeding as
                    # draft first and publishing later still records a sane date.
                    'published_at': timezone.now() if publish else None,
                },
            )

            # Resolve related products by slug. A slug that no longer exists is
            # reported rather than silently dropped, since it means the article
            # body may also reference a page that has gone.
            related = []
            for slug in article.get('related_product_slugs', []):
                product = Product.objects.filter(slug=slug, is_deleted=False).first()
                if product:
                    related.append(product)
                else:
                    missing_products.append((article['slug'], slug))
            post.related_products.set(related)

            if created:
                created_count += 1
            else:
                updated_count += 1
            self.stdout.write(
                self.style.SUCCESS(
                    f"  {'created' if created else 'updated'} [{status}] {post.slug} "
                    f"(~{word_count} words, {len(article['faq_data'])} FAQs, {len(related)} products)"
                )
            )

        if dry_run:
            self.stdout.write(self.style.WARNING('\nDry run complete — nothing written.'))
            return

        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS(
            f"Knowledge hub seeded: {created_count} created, {updated_count} updated, status={status}."
        ))

        if missing_products:
            self.stdout.write('')
            self.stdout.write(self.style.ERROR('Unresolved related product slugs:'))
            for article_slug, product_slug in missing_products:
                self.stdout.write(self.style.ERROR(f"  {article_slug} → {product_slug}"))

        if not publish:
            self.stdout.write('')
            self.stdout.write(
                'Articles created as drafts. Review them in the admin, then run with '
                '--publish to make them live.'
            )
