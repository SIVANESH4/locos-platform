
import math

from django.db.models import (
    F,
    Value,
    FloatField,
    Avg,
    Count,
)
from django.db.models.functions import (
    ACos,
    Cos,
    Radians,
    Sin,
    Greatest,
    Least,
    Cast,
)
from django.shortcuts import get_object_or_404

from django_filters.rest_framework import DjangoFilterBackend
from django_filters import rest_framework as filters

from rest_framework import generics
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.permissions import IsAuthenticated, AllowAny

from .models import TechnicianProfile
from .serializers import (
    TechnicianProfileSerializer,
    TechnicianDiscoverySerializer,
)


class TechnicianProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = TechnicianProfileSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "patch", "head", "options"]

    def get_object(self):
        user = self.request.user

        if user.role != "TECHNICIAN":
            raise PermissionDenied(
                "Only technicians can access this profile."
            )

        return get_object_or_404(
            TechnicianProfile.objects.select_related(
                "user",
                "category",
            ),
            user=user,
        )


class TechnicianFilter(filters.FilterSet):
    location = filters.CharFilter(
        field_name="location",
        lookup_expr="icontains",
    )

    min_experience = filters.NumberFilter(
        field_name="experience_years",
        lookup_expr="gte",
    )

    class Meta:
        model = TechnicianProfile
        fields = [
            "category",
            "location",
            "min_experience",
        ]


def calculate_distance(latitude, longitude):
    lat = Radians(
        Value(latitude, output_field=FloatField())
    )

    lon = Radians(
        Value(longitude, output_field=FloatField())
    )

    technician_lat = Radians(
        Cast(F("latitude"), output_field=FloatField())
    )

    technician_lon = Radians(
        Cast(F("longitude"), output_field=FloatField())
    )

    distance_expression = ACos(
        Least(
            Value(1.0, output_field=FloatField()),
            Greatest(
                Value(-1.0, output_field=FloatField()),
                Cos(lat)
                * Cos(technician_lat)
                * Cos(technician_lon - lon)
                + Sin(lat) * Sin(technician_lat),
            ),
        )
    )

    return distance_expression * Value(
        6371.0,
        output_field=FloatField(),
    )


class TechnicianDiscoveryView(generics.ListAPIView):
    serializer_class = TechnicianDiscoverySerializer
    permission_classes = [AllowAny]

    queryset = (
        TechnicianProfile.objects.filter(
            user__role="TECHNICIAN",
            user__is_active=True,
            user__is_verified=True,
            category__isnull=False,
            is_available=True,
        )
        .select_related("user", "category")
        .annotate(
            average_rating=Avg("bookings__review__rating"),
            review_count=Count(
                "bookings__review",
                distinct=True,
            ),
        )
    )

    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]

    filterset_class = TechnicianFilter
    search_fields = [
        "user__first_name",
        "user__last_name",
    ]
    ordering_fields = [
        "experience_years",
    ]
    ordering = ["-experience_years"]

    def get_queryset(self):
        queryset = super().get_queryset()

        params = self.request.query_params

        latitude = params.get("latitude")
        longitude = params.get("longitude")
        radius = params.get("radius")

        gps_params = [
            "latitude",
            "longitude",
            "radius",
        ]

        gps_filter_requested = any(
            param in params for param in gps_params
        )

        if not gps_filter_requested:
            return queryset

        if not all([latitude, longitude, radius]):
            raise ValidationError({
                "gps": (
                    "Latitude, longitude, and radius "
                    "must all be provided together."
                )
            })

        try:
            latitude = float(latitude)
            longitude = float(longitude)
            radius = float(radius)

        except (TypeError, ValueError):
            raise ValidationError({
                "gps": "GPS parameters must contain valid numbers."
            })

        if not all(
            math.isfinite(value)
            for value in [latitude, longitude, radius]
        ):
            raise ValidationError({
                "gps": "GPS parameters must be finite numbers."
            })

        if not -90 <= latitude <= 90:
            raise ValidationError({
                "latitude": "Latitude must be between -90 and 90."
            })

        if not -180 <= longitude <= 180:
            raise ValidationError({
                "longitude": "Longitude must be between -180 and 180."
            })

        if not 0 < radius <= 500:
            raise ValidationError({
                "radius": "Radius must be greater than 0 and at most 500 km."
            })

        return (
            queryset
            .filter(
                latitude__isnull=False,
                longitude__isnull=False,
            )
            .annotate(
                distance=calculate_distance(
                    latitude,
                    longitude,
                )
            )
            .filter(distance__lte=radius)
            .order_by("distance")
        )


class TechnicianDetailView(generics.RetrieveAPIView):
    serializer_class = TechnicianDiscoverySerializer
    permission_classes = [AllowAny]

    queryset = (
        TechnicianProfile.objects.filter(
            user__role="TECHNICIAN",
            user__is_active=True,
            user__is_verified=True,
            category__isnull=False,
            is_available=True,
        )
        .select_related("user", "category")
        .annotate(
            average_rating=Avg("bookings__review__rating"),
            review_count=Count(
                "bookings__review",
                distinct=True,
            ),
        )
    )
