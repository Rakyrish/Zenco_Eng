from rest_framework import viewsets, filters, status
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page
from django.utils import timezone
from django.db.models import Sum, Avg, Count
import logging

from .models import BlogPost, BlogCategory, BlogImage
from .serializers import (
    BlogPostListSerializer, BlogPostDetailSerializer, BlogCategorySerializer,
    BlogPostAdminSerializer, BlogImageSerializer
)
from .ai_services import (
    generate_blog_article, evaluate_content_quality,
    internal_linking_engine, external_authority_linking
)

logger = logging.getLogger(__name__)


class BlogCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = BlogCategory.objects.all()
    serializer_class = BlogCategorySerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'


class BlogPostViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    lookup_field = 'slug'
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category__slug', 'is_featured']
    search_fields = ['title', 'excerpt', 'content', 'tags']
    ordering_fields = ['published_at', 'views_count']
    ordering = ['-published_at']

    def get_queryset(self):
        return BlogPost.objects.filter(
            is_published=True
        ).select_related('category', 'author').order_by('-published_at')

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return BlogPostDetailSerializer
        return BlogPostListSerializer

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        # Increment view count safely
        BlogPost.objects.filter(pk=instance.pk).update(views_count=instance.views_count + 1)
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    @method_decorator(cache_page(60 * 5))
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    @action(detail=False, methods=['get'], url_path='featured')
    def featured(self, request):
        qs = self.get_queryset().filter(is_featured=True)[:3]
        serializer = BlogPostListSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)


class BlogPostAdminViewSet(viewsets.ModelViewSet):
    queryset = BlogPost.objects.select_related('category', 'author').prefetch_related('related_products', 'related_services', 'content_images').order_by('-updated_at')
    serializer_class = BlogPostAdminSerializer
    permission_classes = [IsAdminUser]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category__slug', 'is_featured', 'status']
    search_fields = ['title', 'excerpt', 'content', 'tags']
    ordering_fields = ['published_at', 'views_count', 'updated_at', 'quality_score']

    def get_queryset(self):
        qs = super().get_queryset()
        status_value = self.request.query_params.get('status')
        if status_value in ['published', 'draft', 'scheduled', 'archived']:
            return qs.filter(status=status_value)
        return qs

    @action(detail=True, methods=['post'], url_path='upload-image')
    def upload_image(self, request, pk=None):
        """Allows uploading multiple content images to a blog post."""
        post = self.get_object()
        image_file = request.FILES.get('image')
        caption = request.data.get('caption', '')
        if not image_file:
            return Response({"detail": "No image file provided."}, status=status.HTTP_400_BAD_REQUEST)
        
        blog_image = BlogImage.objects.create(post=post, image=image_file, caption=caption)
        serializer = BlogImageSerializer(blog_image)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'], url_path='generate-ai')
    def generate_ai(self, request):
        """
        Action to automatically generate a rich engineering blog post via OpenAI.
        Expects: 'topic' or 'keywords' in POST body, and optional 'image' file.
        """
        topic = request.data.get('topic') or request.data.get('keywords')
        image_file = request.FILES.get('image')

        if not topic:
            return Response(
                {"detail": "A topic or keywords must be provided for AI generation."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            # 1. Generate core article structure via OpenAI
            payload = generate_blog_article(topic, image_file=image_file)

            # 2. Match category suggestion
            cat_name = payload.get('category_suggestion', 'Automation & Control')
            category, _ = BlogCategory.objects.get_or_create(
                name=cat_name,
                defaults={'color': '#0C094D'}
            )

            # 3. Apply Internal and External Linking Engines
            raw_content = payload.get('content_html', '')
            linked_content = internal_linking_engine(raw_content)
            final_content = external_authority_linking(linked_content)

            # 4. Perform initial editorial quality audit
            audit = evaluate_content_quality(
                title=payload.get('title', ''),
                content=final_content,
                excerpt=payload.get('excerpt', ''),
                faq_data=payload.get('faq_data', []),
                seo_title=payload.get('seo_title', ''),
                seo_description=payload.get('seo_description', '')
            )

            # 5. Save the generated blog post as a draft (or auto-publish if configured)
            post = BlogPost.objects.create(
                title=payload.get('title', ''),
                excerpt=payload.get('excerpt', ''),
                content=final_content,
                category=category,
                tags=payload.get('tags', []),
                status='draft',  # Saved as draft initially for review
                seo_title=payload.get('seo_title', ''),
                seo_description=payload.get('seo_description', ''),
                faq_data=payload.get('faq_data', []),
                quality_score=audit.get('overall_score', 75.0),
                quality_report=audit,
                author=request.user
            )

            serializer = self.get_serializer(post)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        except Exception as e:
            logger.error(f"Error during manual AI blog generation: {e}", exc_info=True)
            return Response(
                {"detail": f"AI generation failed: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=True, methods=['post'], url_path='audit-quality')
    def audit_quality(self, request, pk=None):
        """Manually triggers a content quality audit on an existing blog post."""
        post = self.get_object()
        try:
            audit = evaluate_content_quality(
                title=post.title,
                content=post.content,
                excerpt=post.excerpt,
                faq_data=post.faq_data,
                seo_title=post.seo_title,
                seo_description=post.seo_description
            )
            post.quality_score = audit.get('overall_score', 75.0)
            post.quality_report = audit
            post.save(update_fields=['quality_score', 'quality_report', 'updated_at'])
            
            serializer = self.get_serializer(post)
            return Response(serializer.data)
        except Exception as e:
            return Response(
                {"detail": f"Quality audit failed: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['get'], url_path='analytics')
    def analytics(self, request):
        """Returns deep analytics metrics specific to blog performance."""
        posts = BlogPost.objects.filter(is_published=True)
        total_posts = posts.count()
        total_views = posts.aggregate(Sum('views_count'))['views_count__sum'] or 0

        # Calculated metrics
        avg_read_time = 0
        if total_posts > 0:
            word_counts = [len(p.content.split()) for p in posts]
            avg_words = sum(word_counts) / len(word_counts)
            avg_read_time = max(1, round(avg_words / 200))

        # Top Performing Blogs
        top_blogs = BlogPostListSerializer(
            posts.order_by('-views_count')[:5],
            many=True,
            context={'request': request}
        ).data

        # AI Generated post count
        ai_generated_count = BlogPost.objects.filter(quality_score__isnull=False).count()

        # Derive the automation schedule from the actual Celery beat config
        # rather than a hardcoded string, so this can never silently go stale.
        # Celery's crontab keeps the original (pre-parsed) input on private
        # `_orig_*` attributes purely for human-readable display purposes.
        from django.conf import settings
        blog_schedule_entries = [
            entry for entry in settings.CELERY_BEAT_SCHEDULE.values()
            if entry.get('task', '').startswith('apps.blog.tasks')
        ]
        schedule_days = sorted({
            str(getattr(entry['schedule'], '_orig_day_of_week', entry['schedule'].day_of_week))
            for entry in blog_schedule_entries if hasattr(entry.get('schedule'), 'day_of_week')
        })
        publish_times = sorted({
            f"{getattr(entry['schedule'], '_orig_hour', entry['schedule'].hour)}:"
            f"{str(getattr(entry['schedule'], '_orig_minute', entry['schedule'].minute)).zfill(2)}"
            for entry in blog_schedule_entries if hasattr(entry.get('schedule'), 'hour')
        })

        data = {
            "total_views": total_views,
            # Organic/paid traffic split, click-through rate, bounce rate, and
            # inquiry-conversion-from-blog rate all require a real analytics
            # integration (e.g. GA4) segmented by traffic source and landing
            # page, which isn't wired up yet — reported as unavailable rather
            # than estimated.
            "organic_visits": None,
            "click_through_rate": None,
            "bounce_rate": None,
            "conversion_rate": None,
            "average_read_time": avg_read_time,
            "total_blog_count": total_posts,
            "ai_generated_count": ai_generated_count,
            "top_performing_blogs": top_blogs,
            "visitor_trends": [],
            "automation_schedule": {
                "runs_per_week": len(blog_schedule_entries),
                "days": schedule_days,
                "times_eat": publish_times,
            },
            "message": "Traffic-source, CTR, bounce and conversion metrics require a Google Analytics (GA4) integration segmented by page — not yet connected for blog content.",
        }
        return Response(data)
