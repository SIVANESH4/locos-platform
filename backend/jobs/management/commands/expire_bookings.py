from django.core.management.base import BaseCommand
from django.utils import timezone

from jobs.models import Booking


class Command(BaseCommand):
    help = "Expire pending bookings that have passed their deadline."

    def handle(self, *args, **options):
        now = timezone.now()

        expired_count = Booking.objects.filter(
            status=Booking.Status.REQUESTED,
            expires_at__lte=now,
        ).update(
            status=Booking.Status.EXPIRED,
            updated_at=now,
        )

        self.stdout.write(
            self.style.SUCCESS(
                f"Successfully expired {expired_count} booking(s)."
            )
        )