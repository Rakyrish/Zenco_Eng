from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from .models import Subscriber
from .serializers import SubscriberSerializer


class NewsletterThrottle(AnonRateThrottle):
    rate = '10/hour'
    scope = 'newsletter'


class SubscribeView(generics.CreateAPIView):
    """POST /api/newsletter/subscribe/ — public newsletter signup."""
    queryset = Subscriber.objects.all()
    serializer_class = SubscriberSerializer
    permission_classes = [AllowAny]
    throttle_classes = [NewsletterThrottle]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']

        existing = Subscriber.objects.filter(email=email).first()
        if existing:
            if not existing.is_active:
                existing.is_active = True
                existing.save(update_fields=['is_active'])
            return Response(SubscriberSerializer(existing).data, status=status.HTTP_200_OK)

        self.perform_create(serializer)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class AdminSubscriberListView(generics.ListAPIView):
    """Admin-only list of newsletter subscribers."""
    queryset = Subscriber.objects.filter(is_active=True).order_by('-created_at')
    serializer_class = SubscriberSerializer
    permission_classes = [IsAdminUser]
