
from django.urls import path
from .views import (
    TechnicianProfileView,
    TechnicianDiscoveryView,
    TechnicianDetailView,
)

urlpatterns = [
    path(
        "profile/",
        TechnicianProfileView.as_view(),
        name="technician-profile",
    ),
    path("", TechnicianDiscoveryView.as_view(), name="technician-discovery"),
    path("<int:pk>/", TechnicianDetailView.as_view(), name="technician-detail"),
]
