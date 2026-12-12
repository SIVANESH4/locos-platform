
import { useEffect, useState } from "react";
import {
  Camera,
  Save,
  UserRound,
  LocateFixed,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function TechnicianProfile() {
  const { user, setUser } = useAuth();

  const [profile, setProfile] = useState({
    bio: "",
    experience_years: 0,
    location: "",
    phone_number: "",
    category: "",
    is_available: true,
    latitude: "",
    longitude: "",
  });

  const [categories, setCategories] = useState([]);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  const [personalInfo, setPersonalInfo] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
  });

  const [errors, setErrors] = useState({});

  // Fetch profile and categories once.
  useEffect(() => {
    let isMounted = true;

    const fetchProfile = async () => {
      try {
        const [profileResponse, categoryResponse] = await Promise.all([
          api.get("/technicians/profile/"),
          api.get("/categories/"),
        ]);

        if (!isMounted) return;

        const data = profileResponse.data;

        setProfile({
          bio: data.bio || "",
          experience_years: data.experience_years ?? 0,
          location: data.location || "",
          phone_number: data.phone_number || "",
          category: data.category ? String(data.category) : "",
          is_available: data.is_available ?? true,
          latitude: data.latitude ?? "",
          longitude: data.longitude ?? "",
        });

        setPhotoPreview(data.profile_photo || "");

        setCategories(
          categoryResponse.data.results ?? categoryResponse.data
        );
      } catch (error) {
        if (isMounted) {
          toast.error("Unable to load your profile.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  // Clean up temporary image preview URLs.
  useEffect(() => {
    return () => {
      if (photoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  const handlePersonalChange = (event) => {
    const { name, value } = event.target;

    setPersonalInfo((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  const handlePhotoChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    const MAX_FILE_SIZE = 5 * 1024 * 1024;

    if (selectedFile.size > MAX_FILE_SIZE) {
      toast.error("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setPhoto(selectedFile);
    setPhotoPreview(URL.createObjectURL(selectedFile));
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setProfile((previous) => ({
          ...previous,
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6),
        }));

        setLocationLoading(false);

        toast.success(
          "Service location captured. Save your profile to update it."
        );
      },
      (error) => {
        setLocationLoading(false);

        if (error.code === error.PERMISSION_DENIED) {
          toast.error(
            "Location permission denied. Please allow location access."
          );
        } else if (error.code === error.TIMEOUT) {
          toast.error(
            "Location request timed out. Please try again."
          );
        } else {
          toast.error("Unable to get your current location.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  };

  const hasCoordinates =
    profile.latitude !== "" &&
    profile.longitude !== "" &&
    profile.latitude !== null &&
    profile.longitude !== null;

  const getErrorMessage = (data) => {
    if (!data || typeof data !== "object") {
      return "Unable to update your profile. Please try again.";
    }

    return Object.entries(data)
      .map(([field, messages]) => {
        const message = Array.isArray(messages)
          ? messages.join(" ")
          : String(messages);

        return `${field}: ${message}`;
      })
      .join(" ");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setErrors({});

      // Prepare technician profile data.
      const formData = new FormData();

      formData.append("bio", profile.bio);
      formData.append(
        "experience_years",
        profile.experience_years
      );
      formData.append("location", profile.location);
      formData.append("phone_number", profile.phone_number);
      formData.append("category", profile.category);
      formData.append("is_available", profile.is_available);

      if (hasCoordinates) {
        formData.append("latitude", profile.latitude);
        formData.append("longitude", profile.longitude);
      }

      if (photo) {
        formData.append("profile_photo", photo);
      }

      // Update technician profile first.
      const profileResponse = await api.patch(
        "/technicians/profile/",
        formData
      );

      // Update account information separately.
      try {
        const userResponse = await api.patch(
          "/auth/me/",
          personalInfo
        );

        setUser(userResponse.data);

        // Update preview with the saved server image.
        if (profileResponse.data.profile_photo) {
          setPhotoPreview(profileResponse.data.profile_photo);
        }

        setPhoto(null);

        toast.success("Profile updated successfully.");
      } catch (userError) {
        // Technician profile was saved, but account update failed.
        if (profileResponse.data.profile_photo) {
          setPhotoPreview(profileResponse.data.profile_photo);
        }

        setPhoto(null);

        toast.error(
          "Professional profile saved, but personal information could not be updated. Please try saving again."
        );

        setErrors({
          ...userError.response?.data,
        });
      }
    } catch (error) {
      const responseData = error.response?.data;

      if (responseData && typeof responseData === "object") {
        const fieldErrors = {};

        Object.entries(responseData).forEach(([field, messages]) => {
          fieldErrors[field] = Array.isArray(messages)
            ? messages[0]
            : messages;
        });

        setErrors(fieldErrors);
      }

      toast.error(getErrorMessage(responseData));
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "h-12 w-full rounded-lg border border-border bg-input px-4 text-sm text-charcoal outline-none transition focus:border-charcoal";

  if (loading) {
    return (
      <div className="py-16 text-center text-sm text-muted">
        Loading your profile...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Page heading */}
      <section>
        <p className="text-xs font-semibold uppercase tracking-[2px] text-muted">
          Technician workspace
        </p>

        <h1 className="display-font mt-2 text-4xl font-semibold text-charcoal sm:text-5xl">
          My Profile<span className="text-brand">.</span>
        </h1>

        <p className="mt-3 text-sm text-muted">
          Manage your personal information and professional details.
        </p>
      </section>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile photo */}
        <section className="rounded-xl border border-border bg-white p-6 sm:p-8">
          <h2 className="font-semibold text-charcoal">
            Profile photo
          </h2>

          <div className="mt-6 flex flex-wrap items-center gap-5">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-brand">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Technician profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound size={36} className="text-charcoal" />
              )}
            </div>

            <div>
              <label
                htmlFor="profile_photo"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-input"
              >
                <Camera size={17} />
                Change photo

                <input
                  id="profile_photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>

              <p className="mt-2 text-xs text-muted">
                Choose an image for your professional profile. Maximum size: 5 MB.
              </p>
            </div>
          </div>
        </section>

        {/* Personal information */}
        <section className="space-y-5 rounded-xl border border-border bg-white p-6 sm:p-8">
          <div>
            <h2 className="font-semibold text-charcoal">
              Personal information
            </h2>

            <p className="mt-1 text-xs text-muted">
              Your account details.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="first_name"
                className="mb-2 block text-sm font-medium text-charcoal"
              >
                First name
              </label>

              <input
                id="first_name"
                name="first_name"
                value={personalInfo.first_name}
                onChange={handlePersonalChange}
                required
                autoComplete="given-name"
                aria-invalid={Boolean(errors.first_name)}
                className={inputClass}
              />

              {errors.first_name && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.first_name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="last_name"
                className="mb-2 block text-sm font-medium text-charcoal"
              >
                Last name
              </label>

              <input
                id="last_name"
                name="last_name"
                value={personalInfo.last_name}
                onChange={handlePersonalChange}
                required
                autoComplete="family-name"
                aria-invalid={Boolean(errors.last_name)}
                className={inputClass}
              />

              {errors.last_name && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.last_name}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-charcoal"
            >
              Email address
            </label>

            <input
              id="email"
              type="email"
              value={user?.email || ""}
              readOnly
              className="h-12 w-full cursor-not-allowed rounded-lg border border-border bg-gray-100 px-4 text-sm text-muted"
            />

            <p className="mt-1 text-xs text-muted">
              Email address cannot be changed here.
            </p>
          </div>
        </section>

        {/* Professional information */}
        <section className="space-y-5 rounded-xl border border-border bg-white p-6 sm:p-8">
          <div>
            <h2 className="font-semibold text-charcoal">
              Professional information
            </h2>

            <p className="mt-1 text-xs text-muted">
              Information customers see on your technician profile.
            </p>
          </div>

          <div>
            <label
              htmlFor="category"
              className="mb-2 block text-sm font-medium text-charcoal"
            >
              Service category
            </label>

            <select
              id="category"
              name="category"
              value={profile.category}
              onChange={handleProfileChange}
              required
              aria-invalid={Boolean(errors.category)}
              className={inputClass}
            >
              <option value="">Select your category</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            {errors.category && (
              <p className="mt-1 text-xs text-red-600">
                {errors.category}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="bio"
              className="mb-2 block text-sm font-medium text-charcoal"
            >
              Professional bio
            </label>

            <textarea
              id="bio"
              name="bio"
              rows={5}
              maxLength={1000}
              value={profile.bio}
              onChange={handleProfileChange}
              placeholder="Describe your skills and professional experience..."
              aria-invalid={Boolean(errors.bio)}
              className="w-full rounded-lg border border-border bg-input p-4 text-sm outline-none focus:border-charcoal"
            />

            <p className="mt-1 text-right text-xs text-muted">
              {profile.bio.length}/1000
            </p>

            {errors.bio && (
              <p className="mt-1 text-xs text-red-600">
                {errors.bio}
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="experience_years"
                className="mb-2 block text-sm font-medium text-charcoal"
              >
                Years of experience
              </label>

              <input
                id="experience_years"
                type="number"
                name="experience_years"
                min="0"
                step="1"
                value={profile.experience_years}
                onChange={handleProfileChange}
                required
                aria-invalid={Boolean(errors.experience_years)}
                className={inputClass}
              />

              {errors.experience_years && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.experience_years}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="phone_number"
                className="mb-2 block text-sm font-medium text-charcoal"
              >
                Phone number
              </label>

              <input
                id="phone_number"
                type="tel"
                name="phone_number"
                maxLength={20}
                value={profile.phone_number}
                onChange={handleProfileChange}
                aria-invalid={Boolean(errors.phone_number)}
                className={inputClass}
              />

              {errors.phone_number && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.phone_number}
                </p>
              )}
            </div>
          </div>

          {/* Service area */}
          <div>
            <label
              htmlFor="location"
              className="mb-2 block text-sm font-medium text-charcoal"
            >
              Service area
            </label>

            <input
              id="location"
              name="location"
              value={profile.location}
              onChange={handleProfileChange}
              placeholder="Enter your service area (e.g. Anna Nagar, Madurai)"
              className={inputClass}
            />

            <p className="mt-2 text-xs text-muted">
              Enter the area or locality where you provide services.
            </p>
          </div>

          {/* GPS service location */}
          <div className="rounded-xl border border-border bg-[#F7F8F4] p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand">
                <MapPin size={20} className="text-charcoal" />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-charcoal">
                  Service location coordinates
                </h3>

                <p className="mt-1 text-xs leading-5 text-muted">
                  Set your service base location so nearby customers can
                  discover you using distance filters. This does not need
                  to be your home address.
                </p>
              </div>
            </div>

            <div className="mt-5">
              {hasCoordinates ? (
                <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3">
                  <CheckCircle2
                    size={18}
                    className="shrink-0 text-green-700"
                  />

                  <div>
                    <p className="text-sm font-semibold text-green-800">
                      Service coordinates set
                    </p>

                    <p className="mt-0.5 text-xs text-green-700">
                      Your GPS location is ready to be saved.
                    </p>
                  </div>
                </div>
              ) : (
                <p className="rounded-lg border border-border bg-white px-4 py-3 text-xs text-muted">
                  No GPS service location has been set yet.
                </p>
              )}

              <button
                type="button"
                onClick={handleGetLocation}
                disabled={locationLoading}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-charcoal px-5 py-3 text-sm font-semibold text-white transition hover:bg-charcoal/90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <LocateFixed size={17} />

                {locationLoading
                  ? "Getting your location..."
                  : hasCoordinates
                    ? "Update service location"
                    : "Use my current location"}
              </button>

              <p className="mt-3 text-xs text-muted">
                Allow location permission in your browser when prompted.
                Remember to save your profile after updating the location.
              </p>
            </div>
          </div>
        </section>

        {/* Availability */}
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-white p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="font-semibold text-charcoal">
              Service availability
            </h2>

            <p className="mt-1 text-xs text-muted">
              Control whether customers can find you as an available technician.
            </p>
          </div>

          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={profile.is_available}
              onChange={(event) =>
                setProfile((previous) => ({
                  ...previous,
                  is_available: event.target.checked,
                }))
              }
              className="h-5 w-5 accent-[#D9E83F]"
            />

            <span className="text-sm font-semibold text-charcoal">
              Available for jobs
            </span>
          </label>
        </section>

        {/* Save */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-charcoal px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-charcoal/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={17} />
            {saving ? "Saving changes..." : "Save profile"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default TechnicianProfile;
