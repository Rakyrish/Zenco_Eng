from django.conf import settings
from rest_framework import serializers
from .models import BlogCategory, BlogPost, BlogImage

# House byline used when a post has no attributable individual author.
TEAM_BYLINE = "Zenco Engineering Team"
from apps.products.models import Product
from apps.services.models import Service


class BlogCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogCategory
        fields = ['id', 'name', 'slug', 'description', 'color']


class BlogImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogImage
        fields = ['id', 'image', 'caption', 'created_at']


class MinimalProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ['id', 'name', 'slug', 'image']


class MinimalServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ['id', 'name', 'slug', 'image']


class BlogPostListSerializer(serializers.ModelSerializer):
    category = BlogCategorySerializer(read_only=True)
    reading_time = serializers.ReadOnlyField()

    class Meta:
        model = BlogPost
        fields = [
            'id', 'title', 'slug', 'excerpt', 'category',
            'featured_image', 'tags', 'reading_time',
            'is_featured', 'published_at', 'updated_at', 'author_name',
            'status', 'quality_score',
        ]


class BlogPostDetailSerializer(serializers.ModelSerializer):
    category = BlogCategorySerializer(read_only=True)
    reading_time = serializers.ReadOnlyField()
    content_images = BlogImageSerializer(many=True, read_only=True)
    related_products = MinimalProductSerializer(many=True, read_only=True)
    related_services = MinimalServiceSerializer(many=True, read_only=True)
    schema_markup = serializers.SerializerMethodField()

    class Meta:
        model = BlogPost
        fields = [
            'id', 'title', 'slug', 'excerpt', 'content',
            'category', 'author_name', 'featured_image', 'og_image',
            'tags', 'seo_title', 'seo_description', 'canonical_url',
            'reading_time', 'views_count', 'is_featured',
            'published_at', 'updated_at', 'status', 'quality_score',
            'faq_data', 'content_images', 'related_products', 'related_services',
            'schema_markup',
        ]

    def get_schema_markup(self, obj):
        """Generates Google SEO compliant schema.org JSON-LD structures."""
        request = self.context.get('request')

        # Every URL here was previously hardcoded to http://zencoengineering.com.
        # The site is HTTPS-only and http:// 301-redirects, so each breadcrumb
        # entry pointed at a redirect rather than the canonical URL. Drive them
        # from SITE_URL instead.
        site_url = (settings.SITE_URL or "https://zencoengineering.com").rstrip('/')
        post_url = f"{site_url}/blog/{obj.slug}"

        featured_image_url = ""
        if obj.featured_image:
            if request:
                featured_image_url = request.build_absolute_uri(obj.featured_image.url)
            else:
                featured_image_url = f"{site_url}{obj.featured_image.url}"
        elif obj.og_image:
            featured_image_url = obj.og_image

        # `image` is required for Article rich results. No published post
        # currently has a featured image, which produced `"image": []` — an empty
        # array is not a usable value, so fall back to the site's OG image.
        if not featured_image_url:
            featured_image_url = f"{site_url}/og-image.png"

        # The old expression was
        #   obj.author_name or (obj.author.get_full_name() if obj.author else "…")
        # which returns "" whenever a linked user has no first/last name — the
        # source of the empty `author.name` in production. Resolve each candidate
        # and take the first non-blank one. The account username is deliberately
        # not a candidate: publishing a bare login handle as the byline is worse
        # for authorship signals than the team attribution.
        author_name = next(
            (name for name in (
                (obj.author_name or "").strip(),
                (obj.author.get_full_name() if obj.author else "").strip(),
            ) if name),
            TEAM_BYLINE,
        )

        # 1. Article Schema
        article_schema = {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "@id": f"{post_url}#article",
            "mainEntityOfPage": {"@type": "WebPage", "@id": post_url},
            "url": post_url,
            "headline": obj.title[:110],
            "image": [featured_image_url],
            "datePublished": obj.published_at.isoformat() if obj.published_at else obj.created_at.isoformat(),
            "dateModified": obj.updated_at.isoformat(),
            "inLanguage": "en",
            # A named individual is a Person; the house byline is not, so it is
            # typed as the Organization it actually refers to.
            "author": {
                "@type": "Person" if author_name != TEAM_BYLINE else "Organization",
                "name": author_name,
                "url": f"{site_url}/about",
            },
            "publisher": {"@id": f"{site_url}/#organization"},
            "description": obj.excerpt or obj.seo_description,
        }
        if obj.category:
            article_schema["articleSection"] = obj.category.name
        if obj.tags:
            article_schema["keywords"] = obj.tags if isinstance(obj.tags, str) else ", ".join(obj.tags)

        # 2. Breadcrumb Schema
        breadcrumb_schema = {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {
                    "@type": "ListItem",
                    "position": 1,
                    "name": "Home",
                    "item": site_url,
                },
                {
                    "@type": "ListItem",
                    "position": 2,
                    "name": "Blog",
                    "item": f"{site_url}/blog",
                },
                {
                    "@type": "ListItem",
                    "position": 3,
                    "name": obj.title,
                    "item": post_url,
                },
            ],
        }

        schemas = [article_schema, breadcrumb_schema]

        # 3. FAQ Schema if FAQs are present
        if obj.faq_data and isinstance(obj.faq_data, list):
            faq_entities = []
            for item in obj.faq_data:
                if isinstance(item, dict) and "question" in item and "answer" in item:
                    faq_entities.append({
                        "@type": "Question",
                        "name": item["question"],
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": item["answer"]
                        }
                    })
            if faq_entities:
                schemas.append({
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    "mainEntity": faq_entities
                })

        return schemas


class BlogPostAdminSerializer(serializers.ModelSerializer):
    category = serializers.PrimaryKeyRelatedField(
        queryset=BlogCategory.objects.all(), required=False, allow_null=True
    )
    related_products = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(), many=True, required=False
    )
    related_services = serializers.PrimaryKeyRelatedField(
        queryset=Service.objects.all(), many=True, required=False
    )
    content_images = BlogImageSerializer(many=True, read_only=True)
    reading_time = serializers.ReadOnlyField()
    author_id = serializers.CharField(source='author.id', read_only=True)

    class Meta:
        model = BlogPost
        fields = [
            'id', 'title', 'slug', 'excerpt', 'content', 'category',
            'featured_image', 'og_image', 'tags', 'reading_time', 'is_featured',
            'status', 'scheduled_publish_time', 'quality_score', 'quality_report',
            'faq_data', 'related_products', 'related_services', 'content_images',
            'author_name', 'author_id', 'published_at', 'seo_title',
            'seo_description', 'canonical_url', 'views_count', 'created_at',
            'updated_at',
        ]
        read_only_fields = ['views_count', 'created_at', 'updated_at', 'quality_score', 'quality_report']

    def to_representation(self, instance):
        data = super().to_representation(instance)
        # Expand fields on read
        data['category'] = BlogCategorySerializer(instance.category).data if instance.category else None
        data['related_products'] = MinimalProductSerializer(instance.related_products.all(), many=True).data
        data['related_services'] = MinimalServiceSerializer(instance.related_services.all(), many=True).data
        return data

    def create(self, validated_data):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            validated_data.setdefault('author', request.user)
        return super().create(validated_data)
