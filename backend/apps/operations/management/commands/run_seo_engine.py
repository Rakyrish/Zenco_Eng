"""
Management command: run_seo_engine
Audits site-wide SEO metadata (Products, Categories, Blog Posts) for missing titles or descriptions,
auto-generates missing metadata using OpenAI, audits and fixes external link attributes,
and records the performance snapshot stats in the database.
"""
import json
import logging
import urllib.parse
import urllib.request
from urllib.error import HTTPError, URLError

from django.core.management.base import BaseCommand
from django.conf import settings
from django.utils import timezone
from apps.products.models import Product, Category
from apps.blog.models import BlogPost
from apps.operations.models import PerformanceSnapshot
from apps.blog.ai_services import get_openai_client, external_authority_linking

logger = logging.getLogger(__name__)

PAGESPEED_ENDPOINT = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed'


def fetch_pagespeed_metrics(url, strategy='mobile'):
    """
    Calls the real Google PageSpeed Insights API for `url` and returns a dict
    of measured Lighthouse scores and Core Web Vitals, or None if a live
    measurement could not be obtained (no key, quota exhausted, network
    error, etc). Callers must never substitute fabricated numbers when this
    returns None.
    """
    if not url:
        return None

    params = {
        'url': url,
        'strategy': strategy,
        'category': ['performance', 'accessibility', 'best-practices', 'seo'],
    }
    if getattr(settings, 'PAGESPEED_API_KEY', ''):
        params['key'] = settings.PAGESPEED_API_KEY

    query = urllib.parse.urlencode(params, doseq=True)
    request_url = f"{PAGESPEED_ENDPOINT}?{query}"

    try:
        with urllib.request.urlopen(request_url, timeout=60) as response:
            data = json.loads(response.read().decode('utf-8'))
    except (HTTPError, URLError, TimeoutError) as e:
        logger.warning(f"PageSpeed Insights request failed for {url}: {e}")
        return None
    except Exception as e:
        logger.warning(f"Unexpected error calling PageSpeed Insights for {url}: {e}")
        return None

    try:
        categories = data['lighthouseResult']['categories']
        audits = data['lighthouseResult']['audits']

        def score_of(cat_key):
            cat = categories.get(cat_key)
            return round(cat['score'] * 100) if cat and cat.get('score') is not None else None

        def audit_seconds(audit_key):
            audit = audits.get(audit_key)
            value = audit.get('numericValue') if audit else None
            return round(value / 1000, 2) if value is not None else None

        def audit_ms(audit_key):
            audit = audits.get(audit_key)
            value = audit.get('numericValue') if audit else None
            return round(value, 1) if value is not None else None

        image_audit = audits.get('uses-optimized-images', {})
        caching_audit = audits.get('uses-long-cache-ttl', {})

        inp = audit_ms('interaction-to-next-paint')
        if inp is None:
            inp = audit_ms('total-blocking-time')

        return {
            'performance_score': score_of('performance'),
            'accessibility_score': score_of('accessibility'),
            'best_practices_score': score_of('best-practices'),
            'largest_contentful_paint': audit_seconds('largest-contentful-paint'),
            'first_contentful_paint': audit_seconds('first-contentful-paint'),
            'interaction_to_next_paint': inp,
            'cumulative_layout_shift': audits.get('cumulative-layout-shift', {}).get('numericValue'),
            'server_response_time': audit_seconds('server-response-time'),
            'image_optimization_status': 'optimized' if (image_audit.get('score') or 0) >= 0.9 else 'needs improvement',
            'caching_status': 'active' if (caching_audit.get('score') or 0) >= 0.9 else 'needs improvement',
        }
    except (KeyError, TypeError) as e:
        logger.warning(f"Could not parse PageSpeed Insights response for {url}: {e}")
        return None


def generate_seo_metadata(item_type, name, description, additional_context=""):
    """
    Queries OpenAI to generate seo_title and seo_description.
    """
    try:
        client = get_openai_client()
    except Exception as e:
        logger.error(f"Failed to initialize OpenAI client for SEO generator: {e}")
        return '', ''

    model = getattr(settings, 'OPENAI_MODEL', 'gpt-4o-mini')

    prompt = f"""
You are an expert B2B SEO strategist for Zenco Systems Ltd, a leading supplier of industrial thermal insulation, refractories, and high-temperature thermal management solutions in East Africa.
Generate a high-click-through-rate (CTR) and search-optimized SEO Title and Meta Description for the following {item_type}:

Name: {name}
Description: {description}
Additional Details: {additional_context}

REQUIREMENTS:
- SEO Title must be highly descriptive, professional, under 60 characters, and end with " | Zenco Systems".
- Meta Description must contain the primary product/category keyword, be compelling for industrial buyers, and be under 160 characters.
- Mention East Africa/Kenya/Uganda/Tanzania/Rwanda where natural and appropriate.

You MUST return a valid JSON object ONLY. Do not wrap in markdown or add text outside of JSON.
JSON structure:
{{
  "seo_title": "...",
  "seo_description": "..."
}}
"""
    try:
        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"},
            temperature=0.2
        )
        data = json.loads(response.choices[0].message.content)
        return data.get('seo_title', '').strip(), data.get('seo_description', '').strip()
    except Exception as e:
        logger.error(f"Error generating SEO metadata via OpenAI: {e}")
        return '', ''


class Command(BaseCommand):
    help = 'Audit site-wide SEO metadata, auto-generate missing tags, optimize external links, and save performance snapshots.'

    def handle(self, *args, **options):
        self.stdout.write("Starting AI SEO Engine audit...")

        total_audited = 0
        missing_meta_count = 0
        fixed_metadata_count = 0

        # 1. Audit Categories
        self.stdout.write("\nAuditing Categories...")
        categories = Category.objects.filter(is_active=True, is_deleted=False)
        for cat in categories:
            total_audited += 1
            if not cat.seo_title or not cat.seo_description:
                missing_meta_count += 1
                self.stdout.write(f"  → Category '{cat.name}' is missing SEO metadata. Generating...")
                title, desc = generate_seo_metadata("Category", cat.name, cat.description)
                if title or desc:
                    cat.seo_title = title or cat.name[:70]
                    cat.seo_description = desc or cat.description[:160]
                    cat.save()
                    fixed_metadata_count += 1
                    self.stdout.write(self.style.SUCCESS(f"    ✓ Fixed category: {cat.seo_title}"))

        # 2. Audit Products
        self.stdout.write("\nAuditing Products...")
        products = Product.objects.filter(is_active=True, is_deleted=False)
        for prod in products:
            total_audited += 1
            if not prod.seo_title or not prod.seo_description:
                missing_meta_count += 1
                self.stdout.write(f"  → Product '{prod.name}' is missing SEO metadata. Generating...")
                specs_summary = ", ".join([f"{k}: {v}" for k, v in list(prod.specifications.items())[:5]])
                title, desc = generate_seo_metadata(
                    "Product",
                    prod.name,
                    prod.short_description or prod.description,
                    additional_context=f"Specifications: {specs_summary}"
                )
                if title or desc:
                    prod.seo_title = title or prod.name[:70]
                    prod.seo_description = desc or prod.short_description[:160]
                    prod.save()
                    fixed_metadata_count += 1
                    self.stdout.write(self.style.SUCCESS(f"    ✓ Fixed product: {prod.seo_title}"))

        # 3. Audit Blog Posts
        self.stdout.write("\nAuditing Blog Posts...")
        blogs = BlogPost.objects.filter(is_deleted=False)
        for blog in blogs:
            total_audited += 1
            if not blog.seo_title or not blog.seo_description:
                missing_meta_count += 1
                self.stdout.write(f"  → Blog Post '{blog.title}' is missing SEO metadata. Generating...")
                title, desc = generate_seo_metadata("Blog Post", blog.title, blog.excerpt or blog.content[:300])
                if title or desc:
                    blog.seo_title = title or blog.title[:70]
                    blog.seo_description = desc or blog.excerpt[:160]
                    blog.save()
                    fixed_metadata_count += 1
                    self.stdout.write(self.style.SUCCESS(f"    ✓ Fixed blog post: {blog.seo_title}"))

        # 4. Audit External Links in Blog Posts
        self.stdout.write("\nAuditing external link safety on blog posts...")
        updated_blogs_count = 0
        for blog in blogs:
            original_content = blog.content
            fixed_content = external_authority_linking(original_content)
            if original_content != fixed_content:
                blog.content = fixed_content
                blog.save()
                updated_blogs_count += 1
                self.stdout.write(self.style.SUCCESS(f"  → Fixed external link tags in blog post: '{blog.title}'"))

        # 5. Calculate overall SEO score and save Snapshot
        self.stdout.write("\nCalculating overall SEO metrics and saving snapshot...")
        
        # Count populated SEO metadata
        populated_count = 0
        
        for cat in Category.objects.filter(is_active=True, is_deleted=False):
            if cat.seo_title and cat.seo_description:
                populated_count += 1
        for prod in Product.objects.filter(is_active=True, is_deleted=False):
            if prod.seo_title and prod.seo_description:
                populated_count += 1
        for blog in BlogPost.objects.filter(is_deleted=False):
            if blog.seo_title and blog.seo_description:
                populated_count += 1

        seo_score = int(100 * (populated_count / total_audited)) if total_audited > 0 else 100

        # Pull real Core Web Vitals / Lighthouse scores from Google PageSpeed
        # Insights. If a live measurement isn't available (no network, quota
        # exhausted, no API key), the metric fields are left null rather than
        # filled with invented numbers.
        site_url = getattr(settings, 'SITE_URL', '')
        self.stdout.write(f"\nFetching live PageSpeed Insights metrics for {site_url or '(no SITE_URL configured)'}...")
        live_metrics = fetch_pagespeed_metrics(site_url) if site_url else None

        recommendations = [
            f"Audited {total_audited} pages/items site-wide.",
            f"Identified {missing_meta_count} missing metadata sets.",
            f"Successfully auto-generated/fixed {fixed_metadata_count} metadata sets using OpenAI.",
            f"Optimized external links for {updated_blogs_count} blog articles."
        ]
        if live_metrics is None:
            recommendations.append(
                "Live Core Web Vitals could not be fetched from PageSpeed Insights this run "
                "(no SITE_URL configured, request failed, or quota exhausted) — "
                "performance/accessibility/best-practices metrics were left unmeasured rather than estimated."
            )
            self.stdout.write(self.style.WARNING("  ⚠ Could not fetch live PageSpeed Insights metrics — leaving performance fields unmeasured."))
        else:
            self.stdout.write(self.style.SUCCESS("  ✓ Live PageSpeed Insights metrics fetched."))

        # Save snapshot
        snapshot = PerformanceSnapshot.objects.create(
            page_path=site_url or "Site-wide SEO Audit",
            seo_score=seo_score,
            broken_links=[],
            recommendations=recommendations,
            **(live_metrics or {}),
        )

        self.stdout.write(self.style.SUCCESS(f"\nSEO Engine audit completed successfully!"))
        self.stdout.write(f"  - Total Pages Audited: {total_audited}")
        self.stdout.write(f"  - Metadata Sets Fixed: {fixed_metadata_count}")
        self.stdout.write(f"  - Safe External Links Fixed: {updated_blogs_count}")
        self.stdout.write(f"  - Calculated SEO Score: {seo_score}% (Saved in Snapshot UUID: {snapshot.id})")
