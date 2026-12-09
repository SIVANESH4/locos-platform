
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import PermissionDenied

from .models import Booking
from .serializers import BookingCreateSerializer, BookingListSerializer
from .services import BookingService

from notifications.services import NotificationService
from notifications.models import Notification


class BookingListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == "POST":
            return BookingCreateSerializer

        return BookingListSerializer

    def get_queryset(self):
        user = self.request.user

        if user.role == "CUSTOMER":
            return Booking.objects.filter(customer=user)

        if user.role == "TECHNICIAN":
            return Booking.objects.filter(technician__user=user)

        raise PermissionDenied(
            "You are not authorized to view bookings."
        )

    def perform_create(self, serializer):
        booking = serializer.save()

        NotificationService.create_notification(
            recipient=booking.technician.user,
            booking=booking,
            notification_type=Notification.NotificationType.BOOKING_CREATED,
            title="New booking request",
            message=(
                f"{booking.customer.get_full_name() or 'A customer'} "
                "has requested your service."
            ),
        )


class BookingAcceptView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        get_object_or_404(Booking, pk=pk)

        try:
            booking = BookingService.accept_booking(
                booking_id=pk,
                technician_user=request.user,
            )
        except ValueError as error:
            return Response(
                {"detail": str(error)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if booking.status == Booking.Status.ACCEPTED:
            NotificationService.create_notification(
                recipient=booking.customer,
                booking=booking,
                notification_type=Notification.NotificationType.BOOKING_ACCEPTED,
                title="Booking accepted",
                message=(
                    f"{booking.technician.user.get_full_name() or 'Your technician'} "
                    "has accepted your booking."
                ),
            )

        return Response({
            "id": booking.id,
            "status": booking.status,
        })


class BookingRejectView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        get_object_or_404(Booking, pk=pk)

        try:
            booking = BookingService.reject_booking(
                booking_id=pk,
                technician_user=request.user,
            )
        except ValueError as error:
            return Response(
                {"detail": str(error)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if booking.status == Booking.Status.REJECTED:
            NotificationService.create_notification(
                recipient=booking.customer,
                booking=booking,
                notification_type=Notification.NotificationType.BOOKING_REJECTED,
                title="Booking rejected",
                message=(
                    f"{booking.technician.user.get_full_name() or 'Your technician'} "
                    "has declined your booking request."
                ),
            )

        return Response({
            "id": booking.id,
            "status": booking.status,
        })


class BookingCancelView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        get_object_or_404(Booking, pk=pk)

        try:
            booking = BookingService.cancel_booking(
                booking_id=pk,
                customer_user=request.user,
            )
        except ValueError as error:
            return Response(
                {"detail": str(error)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response({
            "id": booking.id,
            "status": booking.status,
        })


class BookingStartView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        get_object_or_404(Booking, pk=pk)

        try:
            booking = BookingService.start_booking(
                booking_id=pk,
                technician_user=request.user,
            )
        except ValueError as error:
            return Response(
                {"detail": str(error)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        NotificationService.create_notification(
            recipient=booking.customer,
            booking=booking,
            notification_type=Notification.NotificationType.JOB_STARTED,
            title="Technician started the job",
            message=(
                f"{booking.technician.user.get_full_name() or 'Your technician'} "
                "has started working on your booking."
            ),
        )

        return Response({
            "id": booking.id,
            "status": booking.status,
        })


class BookingCompletionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        booking_before = get_object_or_404(Booking, pk=pk)

        was_customer_confirmed = (
            booking_before.customer_confirmed_completion
        )
        was_technician_confirmed = (
            booking_before.technician_confirmed_completion
        )

        try:
            booking = BookingService.confirm_completion(
                booking_id=pk,
                user=request.user,
            )
        except ValueError as error:
            return Response(
                {"detail": str(error)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Technician has newly confirmed completion.
        if (
            booking.technician_confirmed_completion
            and not was_technician_confirmed
        ):
            NotificationService.create_notification(
                recipient=booking.customer,
                booking=booking,
                notification_type=Notification.NotificationType.JOB_COMPLETED,
                title="Technician marked job as completed",
                message=(
                    f"{booking.technician.user.get_full_name() or 'Your technician'} "
                    "has marked your job as completed. Please confirm the service."
                ),
            )

        # Customer has newly confirmed completion.
        if (
            booking.customer_confirmed_completion
            and not was_customer_confirmed
        ):
            NotificationService.create_notification(
                recipient=booking.technician.user,
                booking=booking,
                notification_type=Notification.NotificationType.COMPLETION_CONFIRMED,
                title="Customer confirmed completion",
                message=(
                    f"{booking.customer.get_full_name() or 'The customer'} "
                    "has confirmed that the service is completed."
                ),
            )

        return Response({
            "id": booking.id,
            "status": booking.status,
            "customer_confirmed_completion": booking.customer_confirmed_completion,
            "technician_confirmed_completion": booking.technician_confirmed_completion,
        })


class BookingDisputeView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        get_object_or_404(Booking, pk=pk)

        reason = request.data.get("reason", "")

        try:
            booking = BookingService.raise_dispute(
                booking_id=pk,
                user=request.user,
                reason=reason,
            )
        except ValueError as error:
            return Response(
                {"detail": str(error)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response({
            "id": booking.id,
            "status": booking.status,
        })
