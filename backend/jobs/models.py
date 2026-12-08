
from django.conf import settings
from django.db import models
from django.utils import timezone

from technicians.models import TechnicianProfile


class Booking(models.Model):

    class Status(models.TextChoices):
        REQUESTED = "REQUESTED", "Requested"
        ACCEPTED = "ACCEPTED", "Accepted"
        REJECTED = "REJECTED", "Rejected"
        IN_PROGRESS = "IN_PROGRESS", "In Progress"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"
        EXPIRED = "EXPIRED", "Expired"
        DISPUTED = "DISPUTED", "Disputed"

    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="customer_bookings",
    )

    technician = models.ForeignKey(
        TechnicianProfile,
        on_delete=models.PROTECT,
        related_name="bookings",
    )

    description = models.TextField()

    scheduled_at = models.DateTimeField()

    address = models.TextField()

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.REQUESTED,
    )

    expires_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    customer_confirmed_completion = models.BooleanField(default=False)
    technician_confirmed_completion = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    scheduled_at = models.DateTimeField()
    scheduled_end = models.DateTimeField(null=True,
    blank=True,)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if self._state.adding and self.expires_at is None:
            self.expires_at = timezone.now() + timezone.timedelta(minutes=60)

        super().save(*args, **kwargs)

    def __str__(self):
        return f"Booking #{self.pk} - {self.status}"
