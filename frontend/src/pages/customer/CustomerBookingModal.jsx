
import { useEffect, useRef, useState } from "react";
import { X, CalendarDays, MapPin, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

function CustomerBookingModal({ technician, onClose, onSuccess }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);
  const submittingRef = useRef(false);

  const [formData, setFormData] = useState({
    description: "",
    scheduled_at: "",
    scheduled_end: "",
    address: "",
  });

  const isAvailable = technician.is_available !== false;

  const getLocalDateTime = () => {
    const now = new Date();

    return new Date(
      now.getTime() - now.getTimezoneOffset() * 60000
    )
      .toISOString()
      .slice(0, 16);
  };

  const localNow = getLocalDateTime();

  // Modal focus management and keyboard accessibility.
  useEffect(() => {
    const previousActiveElement = document.activeElement;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        if (!submittingRef.current) {
          onClose();
        }
      }

      if (event.key === "Tab") {
        const focusableElements =
          modalRef.current?.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          );

        if (!focusableElements?.length) return;

        const firstElement = focusableElements[0];
        const lastElement =
          focusableElements[focusableElements.length - 1];

        if (
          event.shiftKey &&
          document.activeElement === firstElement
        ) {
          event.preventDefault();
          lastElement.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === lastElement
        ) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousActiveElement?.focus?.();
    };
  }, [onClose]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFieldErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setError("");
  };

  const getBackendErrors = (data) => {
    if (!data || typeof data !== "object") {
      return {};
    }

    const parsedErrors = {};

    Object.entries(data).forEach(([field, messages]) => {
      parsedErrors[field] = Array.isArray(messages)
        ? messages.join(" ")
        : typeof messages === "string"
          ? messages
          : JSON.stringify(messages);
    });

    return parsedErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submittingRef.current) return;

    setError("");
    setFieldErrors({});

    if (!isAvailable) {
      setError("This technician is currently unavailable.");
      return;
    }

    const description = formData.description.trim();
    const address = formData.address.trim();

    if (!description) {
      setFieldErrors({
        description: "Please describe the service you need.",
      });
      return;
    }

    if (!address) {
      setFieldErrors({
        address: "Please enter your service address.",
      });
      return;
    }

    if (!formData.scheduled_at || !formData.scheduled_end) {
      setError("Please select both start and end date and time.");
      return;
    }

    const startDate = new Date(formData.scheduled_at);
    const endDate = new Date(formData.scheduled_end);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime())
    ) {
      setError("Please select valid dates and times.");
      return;
    }

    if (startDate <= new Date()) {
      setFieldErrors({
        scheduled_at: "Please select a future start date and time.",
      });
      return;
    }

    if (endDate <= startDate) {
      setFieldErrors({
        scheduled_end: "End time must be later than start time.",
      });
      return;
    }

    try {
      submittingRef.current = true;
      setSubmitting(true);

      await api.post("/bookings/", {
        technician: technician.id,
        description,
        scheduled_at: startDate.toISOString(),
        scheduled_end: endDate.toISOString(),
        address,
      });

      toast.success("Booking request submitted successfully!");

      onSuccess();
    } catch (err) {
      const responseData = err.response?.data;

      if (responseData && typeof responseData === "object") {
        const parsedErrors = getBackendErrors(responseData);

        const knownFields = [
          "description",
          "scheduled_at",
          "scheduled_end",
          "address",
          "technician",
        ];

        const nextFieldErrors = {};

        knownFields.forEach((field) => {
          if (parsedErrors[field]) {
            nextFieldErrors[field] = parsedErrors[field];
          }
        });

        setFieldErrors(nextFieldErrors);

        const generalErrors = Object.entries(parsedErrors)
          .filter(([field]) => !knownFields.includes(field))
          .map(([, message]) => message);

        const hasFieldErrors =
          Object.keys(nextFieldErrors).length > 0;

        if (hasFieldErrors) {
          setError(
            generalErrors.length > 0
              ? generalErrors.join(" ")
              : ""
          );
        } else {
          setError(
            generalErrors.join(" ") ||
              parsedErrors.detail ||
              "Unable to submit booking. Please try again."
          );
        }
      } else {
        setError("Unable to submit booking. Please try again.");
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const inputClass =
    "h-12 w-full rounded-lg border border-border bg-input px-3 text-sm outline-none transition focus:border-charcoal focus:ring-1 focus:ring-charcoal";

  const getFieldClass = (field) =>
    `${inputClass} ${
      fieldErrors[field] ? "border-red-500 focus:border-red-500" : ""
    }`;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !submittingRef.current
        ) {
          onClose();
        }
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        aria-describedby="booking-modal-description"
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

            <p
              id="booking-modal-description"
              className="mt-1 text-sm text-muted"
            >
              Provide the details of the service you need.
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close booking form"
            className="rounded-lg p-2 text-muted transition hover:bg-input hover:text-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal disabled:opacity-50"
          >
            <X size={21} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-6 p-6 sm:p-8"
        >
          {/* Selected technician */}
          <div className="flex items-center gap-4 rounded-xl border border-border bg-input p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand font-bold text-charcoal">
              {technician.profile_photo ? (
                <img
                  src={technician.profile_photo}
                  alt={`${technician.name} profile`}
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

          {!isAvailable && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              This technician is currently unavailable for new bookings.
            </div>
          )}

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
              maxLength={2000}
              value={formData.description}
              onChange={handleChange}
              placeholder="Explain the issue or service required..."
              aria-invalid={Boolean(fieldErrors.description)}
              aria-describedby={
                fieldErrors.description
                  ? "booking-description-error"
                  : undefined
              }
              className={`w-full rounded-lg border bg-input p-3 text-sm outline-none transition focus:border-charcoal ${
                fieldErrors.description
                  ? "border-red-500"
                  : "border-border"
              }`}
            />

            {fieldErrors.description && (
              <p
                id="booking-description-error"
                className="mt-1.5 text-xs text-red-600"
              >
                {fieldErrors.description}
              </p>
            )}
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
                aria-invalid={Boolean(fieldErrors.scheduled_at)}
                aria-describedby={
                  fieldErrors.scheduled_at
                    ? "booking-start-error"
                    : undefined
                }
                className={getFieldClass("scheduled_at")}
              />

              {fieldErrors.scheduled_at && (
                <p
                  id="booking-start-error"
                  className="mt-1.5 text-xs text-red-600"
                >
                  {fieldErrors.scheduled_at}
                </p>
              )}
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
                aria-invalid={Boolean(fieldErrors.scheduled_end)}
                aria-describedby={
                  fieldErrors.scheduled_end
                    ? "booking-end-error"
                    : undefined
                }
                className={getFieldClass("scheduled_end")}
              />

              {fieldErrors.scheduled_end && (
                <p
                  id="booking-end-error"
                  className="mt-1.5 text-xs text-red-600"
                >
                  {fieldErrors.scheduled_end}
                </p>
              )}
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
              maxLength={500}
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter the complete service address..."
              aria-invalid={Boolean(fieldErrors.address)}
              aria-describedby={
                fieldErrors.address
                  ? "booking-address-error"
                  : undefined
              }
              className={`w-full rounded-lg border bg-input p-3 text-sm outline-none transition focus:border-charcoal ${
                fieldErrors.address
                  ? "border-red-500"
                  : "border-border"
              }`}
            />

            {fieldErrors.address && (
              <p
                id="booking-address-error"
                className="mt-1.5 text-xs text-red-600"
              >
                {fieldErrors.address}
              </p>
            )}
          </div>

          {/* General error */}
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
              className="rounded-lg border border-border px-6 py-3 text-sm font-semibold text-charcoal transition hover:bg-input focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || !isAvailable}
              className="rounded-lg bg-charcoal px-6 py-3 text-sm font-semibold text-white transition hover:bg-charcoal/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Submitting..."
                : "Confirm booking request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CustomerBookingModal;
