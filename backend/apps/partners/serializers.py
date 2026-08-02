from rest_framework import serializers
from .models import Partner

class PartnerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Partner
        fields = ['id', 'name', 'logo', 'url', 'partner_type', 'description', 'sort_order']


class PartnerAdminSerializer(serializers.ModelSerializer):
    """
    Admin-facing serializer. Unlike the public one this exposes is_active, which
    is the flag deciding whether a credential appears on the public site — the
    admin UI needs it editable, the public API must not.
    """
    partner_type_display = serializers.CharField(source='get_partner_type_display', read_only=True)

    class Meta:
        model = Partner
        fields = [
            'id', 'name', 'logo', 'url', 'partner_type', 'partner_type_display',
            'description', 'sort_order', 'is_active', 'created_at',
        ]
        read_only_fields = ['id', 'created_at', 'partner_type_display']
        # Partner.logo is declared without blank=True, so DRF infers it as
        # required and a credential cannot be created without first having a
        # logo file to hand. Relaxing it here keeps the admin usable and needs
        # no migration — the model stores '' for an absent image.
        extra_kwargs = {'logo': {'required': False}}

    def validate_name(self, value):
        if not value.strip():
            raise serializers.ValidationError('Name cannot be blank.')
        return value.strip()
