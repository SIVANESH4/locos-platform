
from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.exceptions import PermissionDenied

from jobs.models import Booking
from technicians.models import TechnicianProfile

from .models import Review
from .serializers import ReviewSerializer


class BookingReviewCreateView(generics.CreateAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticated]

    def get_booking(self):
        if not hasattr(self, "_booking"):
            booking = get_object_or_404(
                Booking.objects.select_for_update(),
                pk=self.kwargs["booking_id"],
            )

            if booking.customer_id != self.request.user.id:
                raise PermissionDenied(
                    "You can only review your own bookings."
                )

            self._booking = booking

        return self._booking

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context["booking"] = self.get_booking()
        return context

    def perform_create(self, serializer):
        serializer.save(booking=self.get_booking())

    @transaction.atomic
    def post(self, request, *args, **kwargs):
        return super().post(request, *args, **kwargs)


class TechnicianReviewListView(generics.ListAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        technician = get_object_or_404(
            TechnicianProfile,
            pk=self.kwargs["technician_id"],
        )

        return (
            Review.objects
            .filter(
                booking__technician=technician,
                booking__status=Booking.Status.COMPLETED,
            )
            .select_related(
                "booking",
                "booking__customer",
            )
        )
