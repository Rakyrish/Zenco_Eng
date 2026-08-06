from rest_framework import serializers
from .models import Subscriber


class SubscriberSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subscriber
        fields = ['id', 'email', 'source_page', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate_email(self, value):
        return value.lower().strip()
