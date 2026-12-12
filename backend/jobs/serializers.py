
from django.utils import timezone
from rest_framework import serializers

from .services import BookingService
from technicians.models import TechnicianProfile
from .models import Booking


class BookingCreateSerializer(serializers.ModelSerializer):
    customer = serializers.HiddenField(
        default=serializers.CurrentUserDefault()
    )

    technician = serializers.PrimaryKeyRelatedField(
        queryset=TechnicianProfile.objects.filter(
            user__role="TECHNICIAN",
            user__is_active=True,
            user__is_verified=True,
            category__isnull=False,
            is_available=True,
        )
    )

    scheduled_end = serializers.DateTimeField(required=True)

    class Meta:
        model = Booking
        fields = [
            "id",
            "customer",
            "technician",
            "description",
            "scheduled_at",
            "scheduled_end",
            "address",
            "status",
            "expires_at",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "status",
            "expires_at",
            "created_at",
        ]

    def validate_customer(self, value):
        if value.role != "CUSTOMER":
            raise serializers.ValidationError(
                "Only customers can create bookings."
            )
        return value

    def validate_scheduled_at(self, value):
        if value <= timezone.now():
            raise serializers.ValidationError(
                "Scheduled date and time must be in the future."
            )
        return value

    def validate(self, attrs):
        if attrs["scheduled_end"] <= attrs["scheduled_at"]:
            raise serializers.ValidationError({
                "scheduled_end": "End time must be later than start time."
            })
        return attrs

    def create(self, validated_data):
        try:
            return BookingService.create_booking(
                customer=validated_data["customer"],
                technician=validated_data["technician"],
                description=validated_data["description"],
                scheduled_at=validated_data["scheduled_at"],
                scheduled_end=validated_data["scheduled_end"],
                address=validated_data["address"],
            )
        except ValueError as error:
            raise serializers.ValidationError(str(error))


class BookingListSerializer(serializers.ModelSerializer):
    technician_name = serializers.CharField(
        source="technician.user.get_full_name",
        read_only=True,
    )

    customer_name = serializers.CharField(
        source="customer.get_full_name",
        read_only=True,
    )

    has_review = serializers.SerializerMethodField()

    def get_has_review(self, obj):
        return hasattr(obj, "review")

    class Meta:
        model = Booking
        fields = [
            "id",
            "customer",
            "customer_name",
            "technician",
            "technician_name",
            "description",
            "scheduled_at",
            "scheduled_end",
            "address",
            "status",
            "expires_at",
            "customer_confirmed_completion",
            "technician_confirmed_completion",
            "dispute_reason",
            "has_review",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields
