
import { useState } from "react";
import { X, CalendarDays, MapPin, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

function CustomerBookingModal({ technician, onClose, onSuccess }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    description: "",
    scheduled_at: "",
    scheduled_end: "",
    address: "",
  });

  const localNow = new Date(
    Date.now() - new Date().getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 16);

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

    if (new Date(formData.scheduled_at) <= new Date()) {
      setError("Please select a future start date and time.");
      return;
    }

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
        technician: technician.id,
        description: formData.description,
        scheduled_at: new Date(formData.scheduled_at).toISOString(),
        scheduled_end: new Date(formData.scheduled_end).toISOString(),
        address: formData.address,
      });

      toast.success("Booking request submitted successfully!");
      onSuccess();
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

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-surface shadow-2xl"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-border bg-surface px-6 py-5 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[2px] text-muted">
              Service request
            </p>

            <h2
              id="booking-modal-title"
              className="display-font mt-1 text-3xl font-bold text-charcoal"
            >
              Book a technician<span className="text-brand">.</span>
            </h2>

            <p className="mt-1 text-sm text-muted">
              Provide the details of the service you need.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close booking form"
            className="rounded-lg p-2 text-muted transition hover:bg-input hover:text-charcoal disabled:opacity-50"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
          {/* Selected technician */}
          <div className="flex items-center gap-4 rounded-xl border border-border bg-input p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand font-bold text-charcoal">
              {technician.profile_photo ? (
                <img
                  src={technician.profile_photo}
                  alt={technician.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                technician.name?.charAt(0)?.toUpperCase() || (
                  <UserRound size={22} />
                )
              )}
            </div>

            <div className="min-w-0">
              <p className="text-xs text-muted">Booking with</p>
              <h3 className="truncate font-semibold text-charcoal">
                {technician.name}
              </h3>
              <p className="text-sm text-muted">
                {technician.category?.name || "Professional"}
              </p>
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="booking-description"
              className="mb-2 block text-sm font-semibold text-charcoal"
            >
              Describe the service you need
            </label>

            <textarea
              id="booking-description"
              name="description"
              required
              rows={3}
              value={formData.description}
              onChange={handleChange}
              placeholder="Explain the issue or service required..."
              className="w-full rounded-lg border border-border bg-input p-3 text-sm outline-none transition focus:border-charcoal"
            />
          </div>

          {/* Schedule */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="booking-start"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-charcoal"
              >
                <CalendarDays size={16} />
                Start date and time
              </label>

              <input
                id="booking-start"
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
                htmlFor="booking-end"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-charcoal"
              >
                <CalendarDays size={16} />
                End date and time
              </label>

              <input
                id="booking-end"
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
              htmlFor="booking-address"
              className="mb-2 flex items-center gap-2 text-sm font-semibold text-charcoal"
            >
              <MapPin size={16} />
              Service address
            </label>

            <textarea
              id="booking-address"
              name="address"
              required
              rows={2}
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

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-border px-6 py-3 text-sm font-semibold text-charcoal transition hover:bg-input disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-charcoal px-6 py-3 text-sm font-semibold text-white transition hover:bg-charcoal/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Confirm booking request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CustomerBookingModal;
