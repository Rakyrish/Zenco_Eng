from django.urls import path
from .views import SubscribeView, AdminSubscriberListView

urlpatterns = [
    path('subscribe/', SubscribeView.as_view(), name='newsletter-subscribe'),
    path('admin/subscribers/', AdminSubscriberListView.as_view(), name='newsletter-admin-subscribers'),
]
