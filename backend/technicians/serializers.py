from rest_framework import serializers

from .models import TechnicianProfile

from categories.models import ServiceCategory
from categories.serializers import ServiceCategorySerializer

class TechnicianProfileSerializer(serializers.ModelSerializer):
    category = serializers.PrimaryKeyRelatedField(
        queryset=ServiceCategory.objects.filter(is_active=True),
        required=False,
        allow_null=True
    )

    class Meta:
        model = TechnicianProfile
        fields = [
            "id",
            "profile_photo",
            "bio",
            "experience_years",
            "location",
            "phone_number",
            "is_available",
            "category",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
        
class TechnicianDiscoverySerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    category = ServiceCategorySerializer(read_only=True)
    distance = serializers.SerializerMethodField()

    def get_distance(self, obj):
        return getattr(obj, "distance", None)
    
    class Meta:
        model = TechnicianProfile
        fields = [
            "id",
            "name",
            "profile_photo",
            "bio",
            "experience_years",
            "location",
            "latitude",
            "longitude",
            "category",
            "is_available",
            "distance",
        ]

    def get_name(self, obj):
        full_name = obj.user.get_full_name().strip()
        return full_name or "Technician"