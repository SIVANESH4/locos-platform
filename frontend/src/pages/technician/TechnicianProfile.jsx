
import { useEffect, useState } from "react";
import { Camera, Save, UserRound } from "lucide-react";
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
  });

  const [categories, setCategories] = useState([]);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [personalInfo, setPersonalInfo] = useState({
    first_name: "",
    last_name: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const [profileResponse, categoryResponse] = await Promise.all([
          api.get("/technicians/profile/"),
          api.get("/categories/"),
        ]);

        const data = profileResponse.data;

        setProfile({
          bio: data.bio || "",
          experience_years: data.experience_years ?? 0,
          location: data.location || "",
          phone_number: data.phone_number || "",
          category: data.category ? String(data.category) : "",
          is_available: data.is_available,
        });

        setPhotoPreview(data.profile_photo || "");

        setCategories(
          categoryResponse.data.results ?? categoryResponse.data
        );

        setPersonalInfo({
          first_name: user?.first_name || "",
          last_name: user?.last_name || "",
        });
      } catch (error) {
        toast.error("Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user?.first_name, user?.last_name]);

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePersonalChange = (event) => {
    const { name, value } = event.target;

    setPersonalInfo((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePhotoChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      return;
    }

    setPhoto(selectedFile);
    setPhotoPreview(URL.createObjectURL(selectedFile));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);

      // Update account information.
      const userResponse = await api.patch("/auth/me/", personalInfo);
      setUser(userResponse.data);

      // Update technician profile.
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

      if (photo) {
        formData.append("profile_photo", photo);
      }

      await api.patch("/technicians/profile/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Profile updated successfully.");
      setPhoto(null);
    } catch (error) {
      const responseData = error.response?.data;

      const message = responseData
        ? Object.entries(responseData)
            .map(([field, messages]) =>
              `${field}: ${
                Array.isArray(messages)
                  ? messages.join(" ")
                  : messages
              }`
            )
            .join(" ")
        : "Unable to update your profile.";

      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center text-sm text-muted">
        Loading your profile...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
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
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound size={36} className="text-charcoal" />
              )}
            </div>

            <div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-input">
                <Camera size={17} />
                Change photo

                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>

              <p className="mt-2 text-xs text-muted">
                Choose an image for your professional profile.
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
              <label className="mb-2 block text-sm font-medium text-charcoal">
                First name
              </label>
              <input
                name="first_name"
                value={personalInfo.first_name}
                onChange={handlePersonalChange}
                required
                className="h-12 w-full rounded-lg border border-border bg-input px-4 text-sm outline-none focus:border-charcoal"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">
                Last name
              </label>
              <input
                name="last_name"
                value={personalInfo.last_name}
                onChange={handlePersonalChange}
                required
                className="h-12 w-full rounded-lg border border-border bg-input px-4 text-sm outline-none focus:border-charcoal"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-charcoal">
              Email address
            </label>
            <input
              value={user?.email || ""}
              disabled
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
            <label className="mb-2 block text-sm font-medium text-charcoal">
              Service category
            </label>

            <select
              name="category"
              value={profile.category}
              onChange={handleProfileChange}
              required
              className="h-12 w-full rounded-lg border border-border bg-input px-4 text-sm outline-none focus:border-charcoal"
            >
              <option value="">Select your category</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-charcoal">
              Professional bio
            </label>

            <textarea
              name="bio"
              rows={5}
              value={profile.bio}
              onChange={handleProfileChange}
              placeholder="Describe your skills and professional experience..."
              className="w-full rounded-lg border border-border bg-input p-4 text-sm outline-none focus:border-charcoal"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">
                Years of experience
              </label>

              <input
                type="number"
                name="experience_years"
                min="0"
                value={profile.experience_years}
                onChange={handleProfileChange}
                required
                className="h-12 w-full rounded-lg border border-border bg-input px-4 text-sm outline-none focus:border-charcoal"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">
                Phone number
              </label>

              <input
                type="tel"
                name="phone_number"
                value={profile.phone_number}
                onChange={handleProfileChange}
                className="h-12 w-full rounded-lg border border-border bg-input px-4 text-sm outline-none focus:border-charcoal"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-charcoal">
              Location
            </label>

            <input
              name="location"
              value={profile.location}
              onChange={handleProfileChange}
              placeholder="Enter your service area"
              className="h-12 w-full rounded-lg border border-border bg-input px-4 text-sm outline-none focus:border-charcoal"
            />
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
