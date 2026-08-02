from rest_framework import serializers
from .models import Testimonial

class TestimonialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Testimonial
        fields = [
            'id', 'author_name', 'author_role', 'company',
            'company_logo', 'text', 'rating', 'industry', 'is_featured',
        ]


class TestimonialAdminSerializer(serializers.ModelSerializer):
    """
    Admin-facing serializer exposing is_active and sort_order. Note that the
    public endpoint filters on is_active AND is_featured, so a testimonial that
    is active but not featured stays hidden — the admin UI states this so the
    behaviour is not a surprise.
    """
    class Meta:
        model = Testimonial
        fields = [
            'id', 'author_name', 'author_role', 'company', 'company_logo',
            'text', 'rating', 'industry', 'is_featured', 'is_active',
            'sort_order', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def validate_rating(self, value):
        if not 1 <= value <= 5:
            raise serializers.ValidationError('Rating must be between 1 and 5.')
        return value

    def validate_author_name(self, value):
        if not value.strip():
            raise serializers.ValidationError('Author name cannot be blank.')
        return value.strip()
