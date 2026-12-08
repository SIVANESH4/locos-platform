
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CalendarDays, MapPin } from "lucide-react";
import toast from "react-hot-toast";

import api from "../../services/api";

function CustomerBookingCreate() {
  const navigate = useNavigate();

  const [technicians, setTechnicians] = useState([]);
  const [loadingTechnicians, setLoadingTechnicians] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    technician: "",
    description: "",
    scheduled_at: "",
    scheduled_end: "",
    address: "",
  });

  useEffect(() => {
    const fetchTechnicians = async () => {
      try {
        const response = await api.get("/technicians/");
        setTechnicians(response.data.results ?? response.data);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Unable to load available technicians."
        );
      } finally {
        setLoadingTechnicians(false);
      }
    };

    fetchTechnicians();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (
      new Date(formData.scheduled_end) <=
      new Date(formData.scheduled_at)
    ) {
      setError("End time must be later than start time.");
      return;
    }

    try {
      setSubmitting(true);

      await api.post("/bookings/", {
        ...formData,
        technician: Number(formData.technician),
        scheduled_at: new Date(
          formData.scheduled_at
        ).toISOString(),
        scheduled_end: new Date(
          formData.scheduled_end
        ).toISOString(),
      });

      toast.success("Booking request submitted!");

      navigate("/customer/bookings");
    } catch (err) {
      const responseData = err.response?.data;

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
        : "Unable to submit booking. Please try again.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const localNow = new Date(
    Date.now() - new Date().getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 16);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <section>
        <button
          type="button"
          onClick={() => navigate("/customer/bookings")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-charcoal"
        >
          <ArrowLeft size={17} />
          Back to bookings
        </button>

        <p className="text-xs font-semibold uppercase tracking-[2px] text-muted">
          Customer workspace
        </p>

        <h1 className="display-font mt-2 text-4xl font-semibold text-charcoal sm:text-5xl">
          Request a service<span className="text-brand">.</span>
        </h1>

        <p className="mt-3 text-sm leading-6 text-muted">
          Choose a professional and provide the details of the
          service you need.
        </p>
      </section>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-border bg-white p-5 sm:p-8"
      >
        {/* Technician */}
        <div>
          <label
            htmlFor="technician"
            className="mb-2 block text-sm font-semibold text-charcoal"
          >
            Select technician
          </label>

          <select
            id="technician"
            name="technician"
            required
            value={formData.technician}
            onChange={handleChange}
            disabled={loadingTechnicians}
            className="h-12 w-full rounded-lg border border-border bg-input px-4 text-sm outline-none focus:border-charcoal disabled:opacity-60"
          >
            <option value="">
              {loadingTechnicians
                ? "Loading technicians..."
                : "Choose a technician"}
            </option>

            {technicians.map((technician) => (
              <option
                key={technician.id}
                value={technician.id}
              >
                {technician.name} — {technician.category?.name || "Professional"}
              </option>
            ))}
          </select>

          {!loadingTechnicians && technicians.length === 0 && (
            <p className="mt-2 text-xs text-muted">
              No available technicians found.
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="description"
            className="mb-2 block text-sm font-semibold text-charcoal"
          >
            Describe the service you need
          </label>

          <textarea
            id="description"
            name="description"
            required
            rows={4}
            value={formData.description}
            onChange={handleChange}
            placeholder="Explain the issue or service required..."
            className="w-full rounded-lg border border-border bg-input p-3 text-sm outline-none focus:border-charcoal"
          />
        </div>

        {/* Schedule */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="scheduled_at"
              className="mb-2 flex items-center gap-2 text-sm font-semibold text-charcoal"
            >
              <CalendarDays size={16} />
              Start date and time
            </label>

            <input
              id="scheduled_at"
              name="scheduled_at"
              type="datetime-local"
              required
              min={localNow}
              value={formData.scheduled_at}
              onChange={handleChange}
              className="h-12 w-full rounded-lg border border-border bg-input px-3 text-sm outline-none focus:border-charcoal"
            />
          </div>

          <div>
            <label
              htmlFor="scheduled_end"
              className="mb-2 flex items-center gap-2 text-sm font-semibold text-charcoal"
            >
              <CalendarDays size={16} />
              End date and time
            </label>

            <input
              id="scheduled_end"
              name="scheduled_end"
              type="datetime-local"
              required
              min={formData.scheduled_at || localNow}
              value={formData.scheduled_end}
              onChange={handleChange}
              className="h-12 w-full rounded-lg border border-border bg-input px-3 text-sm outline-none focus:border-charcoal"
            />
          </div>
        </div>

        {/* Address */}
        <div>
          <label
            htmlFor="address"
            className="mb-2 flex items-center gap-2 text-sm font-semibold text-charcoal"
          >
            <MapPin size={16} />
            Service address
          </label>

          <textarea
            id="address"
            name="address"
            required
            rows={3}
            value={formData.address}
            onChange={handleChange}
            placeholder="Enter the complete service address..."
            className="w-full rounded-lg border border-border bg-input p-3 text-sm outline-none focus:border-charcoal"
          />
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={
            submitting ||
            loadingTechnicians ||
            technicians.length === 0
          }
          className="w-full rounded-lg bg-charcoal px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-charcoal/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Submitting request..." : "Submit booking request"}
        </button>
      </form>
    </div>
  );
}

export default CustomerBookingCreate;
