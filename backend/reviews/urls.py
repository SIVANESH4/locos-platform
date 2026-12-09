
from django.urls import path

from .views import (
    BookingReviewCreateView,
    TechnicianReviewListView,
)

urlpatterns = [
    path(
        "bookings/<int:booking_id>/",
        BookingReviewCreateView.as_view(),
        name="booking-review-create",
    ),
    path(
        "technicians/<int:technician_id>/",
        TechnicianReviewListView.as_view(),
        name="technician-review-list",
    ),
]
