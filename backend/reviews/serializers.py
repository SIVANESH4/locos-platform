
from rest_framework import serializers

from .models import Review
from jobs.models import Booking


class ReviewSerializer(serializers.ModelSerializer):
    customer_name = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = [
            "id",
            "booking",
            "customer_name",
            "rating",
            "comment",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "booking",
            "customer_name",
            "created_at",
        ]

    def get_customer_name(self, obj):
        full_name = obj.booking.customer.get_full_name().strip()
        return full_name or "Customer"

    def validate_rating(self, value):
        if not 1 <= value <= 5:
            raise serializers.ValidationError(
                "Rating must be between 1 and 5."
            )
        return value

    def validate(self, attrs):
        request = self.context.get("request")
        booking = self.context.get("booking")

        if not request or not booking:
            raise serializers.ValidationError(
                "Invalid review submission."
            )

        if booking.customer_id != request.user.id:
            raise serializers.ValidationError(
                "You can only review your own bookings."
            )

        if booking.status != Booking.Status.COMPLETED:
            raise serializers.ValidationError(
                "You can only review completed bookings."
            )

        if Review.objects.filter(booking=booking).exists():
            raise serializers.ValidationError(
                "You have already reviewed this booking."
            )

        return attrs
