
from django.contrib import admin

from .models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "customer",
        "technician",
        "scheduled_at",
        "status",
        "expires_at",
        "created_at",
    )

    list_filter = (
        "status",
        "created_at",
        "scheduled_at",
    )

    search_fields = (
        "customer__email",
        "technician__user__email",
        "description",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    ordering = ("-created_at",)
