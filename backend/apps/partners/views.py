from rest_framework import viewsets
from rest_framework.permissions import AllowAny, IsAdminUser
from .models import Partner
from .serializers import PartnerSerializer, PartnerAdminSerializer

class PartnerViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Partner.objects.filter(is_active=True).order_by('sort_order')
    serializer_class = PartnerSerializer
    permission_classes = [AllowAny]
    filterset_fields = ['partner_type']


class PartnerAdminViewSet(viewsets.ModelViewSet):
    """
    Full CRUD for the admin dashboard credentials tab. Unlike the public
    viewset this returns inactive records as well — being able to see and edit
    an unpublished credential is the entire point of the is_active flag.
    """
    queryset = Partner.objects.all().order_by('sort_order', 'name')
    serializer_class = PartnerAdminSerializer
    permission_classes = [IsAdminUser]
    filterset_fields = ['partner_type', 'is_active']
    pagination_class = None
