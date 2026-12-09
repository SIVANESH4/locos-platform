
from django.contrib.auth import get_user_model
from categories.models import ServiceCategory
from technicians.models import TechnicianProfile
from django.db import transaction

User = get_user_model()

BASE_LAT = 9.9252
BASE_LON = 78.1198
PASSWORD = "LocosTest@123"

test_technicians = [
    ("Arun", 1, 2, True, 0.005, 0.005, "Anna Nagar"),
    ("Bala", 2, 5, True, 0.020, -0.015, "KK Nagar"),
    ("Charan", 3, 8, True, 0.050, 0.020, "Tallakulam"),
    ("Deepak", 4, 3, True, -0.100, 0.050, "Goripalayam"),
    ("Ezhil", 5, 10, True, 0.200, -0.100, "Othakadai"),
    ("Fahad", 6, 1, False, -0.050, -0.030, "Villapuram"),
    ("Gokul", 7, 15, True, -0.350, 0.100, "Thirumangalam"),
    ("Hari", 8, 6, True, 0.500, 0.200, "Melur"),
    ("Karthik", 1, 12, False, 0.750, -0.200, "Usilampatti"),
    ("Lokesh", 2, 4, True, 1.000, 0.300, "Nearby Madurai"),
]

with transaction.atomic():
    for index, data in enumerate(test_technicians, start=1):
        name, category_id, experience, available, lat_offset, lon_offset, location = data
        email = f"tech{index:02d}@example.test"

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                "first_name": name,
                "last_name": "Test",
                "role": "TECHNICIAN",
                "is_verified": True,
                "is_active": True,
            },
        )

        user.first_name = name
        user.last_name = "Test"
        user.role = "TECHNICIAN"
        user.is_verified = True
        user.is_active = True
        user.set_password(PASSWORD)
        user.save()

        profile, _ = TechnicianProfile.objects.get_or_create(user=user)
        category = ServiceCategory.objects.get(id=category_id)

        profile.category = category
        profile.experience_years = experience
        profile.is_available = available
        profile.location = location
        profile.bio = f"Experienced {category.name} technician."
        profile.phone_number = f"90000000{index:02d}"
        profile.latitude = BASE_LAT + lat_offset
        profile.longitude = BASE_LON + lon_offset
        profile.save()

        print(f"{'Created' if created else 'Updated'}: {email}")

print("\n10 test technicians are ready!")
print("Shared password:", PASSWORD)
