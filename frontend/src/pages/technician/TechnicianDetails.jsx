
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  MapPin,
  BriefcaseBusiness,
  ArrowLeft,
} from "lucide-react";

import api from "../../services/api";

function TechnicianDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [technician, setTechnician] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch technician profile.
  useEffect(() => {
    const fetchTechnician = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/technicians/${id}/`);
        setTechnician(response.data);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Unable to load technician profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTechnician();
  }, [id]);

  // Loading state.
  if (loading) {
    return (
      <main className="min-h-screen bg-input p-8">
        <div className="mx-auto max-w-7xl text-center text-muted">
          Loading technician profile...
        </div>
      </main>
    );
  }

  // Error state.
  if (error || !technician) {
    return (
      <main className="min-h-screen bg-input p-8">
        <div className="mx-auto max-w-7xl text-center">
          <h2 className="display-font text-3xl font-bold text-charcoal">
            Technician not found
          </h2>

          <p className="mt-2 text-sm text-muted">
            {error || "This technician profile is unavailable."}
          </p>

          <button
            type="button"
            onClick={() => navigate("/technicians")}
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-charcoal hover:text-muted"
          >
            <ArrowLeft size={17} />
            Back to technicians
          </button>
        </div>
      </main>
    );
  }

  // Technician profile.
  return (
    <main className="min-h-screen bg-input">
      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        {/* Back navigation */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-charcoal"
        >
          <ArrowLeft size={17} />
          Back
        </button>

        <div className="rounded-xl border border-border bg-surface p-6 sm:p-10">

          {/* Profile header */}
          <div className="flex flex-col gap-8 sm:flex-row">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand text-4xl font-bold text-charcoal">
              {technician.profile_photo ? (
                <img
                  src={technician.profile_photo}
                  alt={technician.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                technician.name?.charAt(0)?.toUpperCase() || "T"
              )}
            </div>

            <div className="flex-1">
              <p className="text-sm font-semibold uppercase tracking-widest text-muted">
                {technician.category?.name || "Professional"}
              </p>

              <h1 className="display-font mt-2 text-4xl font-bold text-charcoal sm:text-5xl">
                {technician.name}
              </h1>

              <div className="mt-4 flex flex-wrap gap-5 text-sm text-muted">
                <span className="inline-flex items-center gap-2">
                  <BriefcaseBusiness size={17} />
                  {technician.experience_years} years experience
                </span>

                {technician.location && (
                  <span className="inline-flex items-center gap-2">
                    <MapPin size={17} />
                    {technician.location}
                  </span>
                )}
              </div>

              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-charcoal">
                <span
                  className={`h-2 w-2 rounded-full ${
                    technician.is_available
                      ? "bg-green-500"
                      : "bg-red-500"
                  }`}
                />

                {technician.is_available
                  ? "Available"
                  : "Unavailable"}
              </span>
            </div>
          </div>

          {/* About section */}
          <div className="mt-10 border-t border-border pt-8">
            <h2 className="display-font text-2xl font-bold text-charcoal">
              About
            </h2>

            <p className="mt-4 max-w-3xl text-sm leading-7 text-muted">
              {technician.bio ||
                "No biography has been provided yet."}
            </p>
          </div>

        </div>
      </section>
    </main>
  );
}

export default TechnicianDetails;
