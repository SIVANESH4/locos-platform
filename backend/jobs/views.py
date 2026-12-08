from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Booking
from .serializers import BookingCreateSerializer, BookingListSerializer
from .services import BookingService
from rest_framework.exceptions import PermissionDenied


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

        return Response(
            {
                "id": booking.id,
                "status": booking.status,
            }
        )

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

        return Response({
            "id": booking.id,
            "status": booking.status,
        })
        
class BookingCompletionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        get_object_or_404(Booking, pk=pk)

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