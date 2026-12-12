
from django.urls import path

from .views import (
    BookingListCreateView,
    BookingAcceptView,
    BookingRejectView,
    BookingCancelView,
    BookingStartView,
    BookingCompletionView,
    BookingDisputeView,
)


urlpatterns = [
    path(
        "",
        BookingListCreateView.as_view(),
        name="booking-list-create",
    ),
    path(
        "<int:pk>/accept/",
        BookingAcceptView.as_view(),
        name="booking-accept",
    ),
    path(
        "<int:pk>/reject/",
        BookingRejectView.as_view(),
        name="booking-reject",
    ),
    path(
        "<int:pk>/cancel/",
        BookingCancelView.as_view(),
        name="booking-cancel",
    ),
    path(
        "<int:pk>/start/",
        BookingStartView.as_view(),
        name="booking-start",
    ),
    path(
        "<int:pk>/confirm-completion/",
        BookingCompletionView.as_view(),
        name="booking-confirm-completion",
    ),
    path(
        "<int:pk>/dispute/",
        BookingDisputeView.as_view(),
        name="booking-dispute",
    ),
]
