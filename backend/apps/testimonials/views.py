from rest_framework import viewsets
from rest_framework.permissions import AllowAny, IsAdminUser
from .models import Testimonial
from .serializers import TestimonialSerializer, TestimonialAdminSerializer

class TestimonialViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Testimonial.objects.filter(is_active=True, is_featured=True).order_by('sort_order')
    serializer_class = TestimonialSerializer
    permission_classes = [AllowAny]


class TestimonialAdminViewSet(viewsets.ModelViewSet):
    """
    Full CRUD for the admin dashboard credentials tab. Returns inactive and
    non-featured records so the admin can manage entries that are not yet
    published — the public viewset above requires both flags.
    """
    queryset = Testimonial.objects.all().order_by('sort_order', '-created_at')
    serializer_class = TestimonialAdminSerializer
    permission_classes = [IsAdminUser]
    filterset_fields = ['is_active', 'is_featured']
    pagination_class = None
