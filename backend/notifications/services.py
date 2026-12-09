
from .models import Notification


class NotificationService:

    @staticmethod
    def create_notification(
        recipient,
        booking,
        notification_type,
        title,
        message,
    ):
        return Notification.objects.create(
            recipient=recipient,
            booking=booking,
            notification_type=notification_type,
            title=title,
            message=message,
        )
