
from datetime import timedelta

from django.db import models, transaction
from django.utils import timezone

from .models import Booking


class BookingService:

    @staticmethod
    @transaction.atomic
    def create_booking(
        *,
        customer,
        technician,
        description,
        scheduled_at,
        scheduled_end,
        address,
    ):
        if scheduled_end <= scheduled_at:
            raise ValueError("End time must be later than start time.")

        technician = technician.__class__.objects.select_for_update().get(
            pk=technician.pk
        )

        if not technician.is_available:
            raise ValueError("This technician is currently unavailable.")

        if not technician.user.is_active or not technician.user.is_verified:
            raise ValueError("This technician is not eligible for bookings.")

        if technician.user.role != "TECHNICIAN" or technician.category_id is None:
            raise ValueError("This technician is not eligible for bookings.")

        now = timezone.now()

        return Booking.objects.create(
            customer=customer,
            technician=technician,
            description=description,
            scheduled_at=scheduled_at,
            scheduled_end=scheduled_end,
            address=address,
            status=Booking.Status.REQUESTED,
            expires_at=now + timedelta(minutes=60),
        )

    @staticmethod
    @transaction.atomic
    def accept_booking(*, booking_id, technician_user):
        initial_booking = Booking.objects.only("technician_id").get(
            pk=booking_id
        )

        technician = initial_booking.technician.__class__.objects.select_for_update().get(
            pk=initial_booking.technician_id
        )

        booking = Booking.objects.select_for_update().get(pk=booking_id)

        if technician.user_id != technician_user.id:
            raise ValueError("You are not authorized to accept this booking.")

        if booking.status != Booking.Status.REQUESTED:
            raise ValueError("This booking is no longer awaiting acceptance.")

        now = timezone.now()

        if booking.expires_at and booking.expires_at <= now:
            booking.status = Booking.Status.EXPIRED
            booking.save(update_fields=["status", "updated_at"])
            return booking

        overlapping_active = Booking.objects.filter(
            technician=technician,
            status__in=[
                Booking.Status.ACCEPTED,
                Booking.Status.IN_PROGRESS,
            ],
            scheduled_at__lt=booking.scheduled_end,
            scheduled_end__gt=booking.scheduled_at,
        ).exists()

        if overlapping_active:
            booking.status = Booking.Status.REJECTED
            booking.save(update_fields=["status", "updated_at"])
            return booking

        booking.status = Booking.Status.ACCEPTED
        booking.save(update_fields=["status", "updated_at"])

        competing_requests = (
            Booking.objects.filter(
                technician=technician,
                status=Booking.Status.REQUESTED,
                scheduled_at__lt=booking.scheduled_end,
                scheduled_end__gt=booking.scheduled_at,
            )
            .exclude(pk=booking.pk)
            .filter(
                models.Q(expires_at__gt=now)
                | models.Q(expires_at__isnull=True)
            )
        )

        competing_requests.update(
            status=Booking.Status.REJECTED,
            updated_at=now,
        )

        return booking

    @staticmethod
    @transaction.atomic
    def reject_booking(*, booking_id, technician_user):
        initial_booking = Booking.objects.only("technician_id").get(
            pk=booking_id
        )

        technician = initial_booking.technician.__class__.objects.select_for_update().get(
            pk=initial_booking.technician_id
        )

        booking = Booking.objects.select_for_update().get(pk=booking_id)

        if technician.user_id != technician_user.id:
            raise ValueError("You are not authorized to reject this booking.")

        if booking.status != Booking.Status.REQUESTED:
            raise ValueError("This booking is no longer awaiting a response.")

        now = timezone.now()

        if booking.expires_at and booking.expires_at <= now:
            booking.status = Booking.Status.EXPIRED
        else:
            booking.status = Booking.Status.REJECTED

        booking.save(update_fields=["status", "updated_at"])

        return booking

    @staticmethod
    @transaction.atomic
    def cancel_booking(*, booking_id, customer_user):
        booking = Booking.objects.select_for_update().get(pk=booking_id)

        if booking.customer_id != customer_user.id:
            raise ValueError("You are not authorized to cancel this booking.")

        if booking.status not in [
            Booking.Status.REQUESTED,
            Booking.Status.ACCEPTED,
        ]:
            raise ValueError("This booking cannot be cancelled.")

        booking.status = Booking.Status.CANCELLED
        booking.save(update_fields=["status", "updated_at"])

        return booking
    
    @staticmethod
    @transaction.atomic
    def start_booking(*, booking_id, technician_user):
        booking = Booking.objects.select_for_update().get(pk=booking_id)

        if booking.technician.user_id != technician_user.id:
            raise ValueError("You are not authorized to start this booking.")

        if booking.status != Booking.Status.ACCEPTED:
            raise ValueError("Only accepted bookings can be started.")

        booking.status = Booking.Status.IN_PROGRESS
        booking.save(update_fields=["status", "updated_at"])

        return booking
    
    @staticmethod
    @transaction.atomic
    def confirm_completion(*, booking_id, user):
        booking = Booking.objects.select_for_update().get(pk=booking_id)

        if booking.status not in [
            Booking.Status.IN_PROGRESS,
            Booking.Status.COMPLETED,
        ]:
            raise ValueError("This booking is not ready for completion confirmation.")

        if booking.customer_id == user.id:
            booking.customer_confirmed_completion = True

        elif booking.technician.user_id == user.id:
            booking.technician_confirmed_completion = True

        else:
            raise ValueError("You are not authorized to confirm this booking.")

        if (
            booking.customer_confirmed_completion
            and booking.technician_confirmed_completion
        ):
            booking.status = Booking.Status.COMPLETED

        booking.save(update_fields=[
            "customer_confirmed_completion",
            "technician_confirmed_completion",
            "status",
            "updated_at",
        ])

        return booking
    
    @staticmethod
    @transaction.atomic
    def raise_dispute(*, booking_id, user, reason):
        booking = Booking.objects.select_for_update().get(pk=booking_id)

        if (
            booking.customer_id != user.id
            and booking.technician.user_id != user.id
        ):
            raise ValueError(
                "You are not authorized to dispute this booking."
            )

        if booking.status not in [
            Booking.Status.IN_PROGRESS,
            Booking.Status.COMPLETED,
        ]:
            raise ValueError(
                "This booking cannot be disputed."
            )

        if not reason.strip():
            raise ValueError("A dispute reason is required.")

        booking.status = Booking.Status.DISPUTED
        booking.save(update_fields=["status", "updated_at"])

        return booking