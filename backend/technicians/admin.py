from django.contrib import admin
from .models import TechnicianProfile


@admin.register(TechnicianProfile)
class TechnicianProfileAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "category",
        "experience_years",
        "is_available",
    )
    search_fields = (
        "user__email",
        "user__first_name",
        "user__last_name",
    )
    list_filter = ("category", "is_available")