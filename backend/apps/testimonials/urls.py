from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TestimonialViewSet, TestimonialAdminViewSet

router = DefaultRouter()
router.register(r'', TestimonialViewSet, basename='testimonial')

admin_router = DefaultRouter()
admin_router.register(r'', TestimonialAdminViewSet, basename='testimonial-admin')

# Admin routes get an explicit path prefix rather than being registered on the
# same router. The public router is registered at r'', so its detail pattern
# would otherwise match /admin/ as a pk lookup.
urlpatterns = [
    path('admin/', include(admin_router.urls)),
    path('', include(router.urls)),
]
