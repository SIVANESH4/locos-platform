
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CalendarDays, MapPin } from "lucide-react";
import toast from "react-hot-toast";

import api from "../../services/api";

function CustomerBookingCreate() {
  const navigate = useNavigate();

  const [technicians, setTechnicians] = useState([]);
  const [loadingTechnicians, setLoadingTechnicians] = useState(true);
  const [technicianError, setTechnicianError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const submittingRef = useRef(false);

  const [formData, setFormData] = useState({
    technician: "",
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

  const fetchTechnicians = useCallback(async (signal) => {
    setLoadingTechnicians(true);
    setTechnicianError("");

    try {
      const response = await api.get("/technicians/", { signal });

      const data = response.data.results ?? response.data;

      if (!Array.isArray(data)) {
        throw new Error("Invalid technician response.");
      }

      setTechnicians(
        data.filter((technician) => technician.is_available !== false)
      );
    } catch (err) {
      if (err.code === "ERR_CANCELED") return;

      setTechnicianError(
        err.response?.data?.detail ||
          "Unable to load available technicians. Please try again."
      );
    } finally {
      if (!signal?.aborted) {
        setLoadingTechnicians(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchTechnicians(controller.signal);

    return () => controller.abort();
  }, [fetchTechnicians]);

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

    const description = formData.description.trim();
    const address = formData.address.trim();

    const selectedTechnician = technicians.find(
      (technician) =>
        String(technician.id) === String(formData.technician)
    );

    if (!selectedTechnician) {
      setFieldErrors({
        technician: "Please select an available technician.",
      });
      return;
    }

    if (!description) {
      setFieldErrors({
        description: "Please describe the service you need.",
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

    if (!address) {
      setFieldErrors({
        address: "Please enter your service address.",
      });
      return;
    }

    try {
      submittingRef.current = true;
      setSubmitting(true);

      await api.post("/bookings/", {
        technician: Number(formData.technician),
        description,
        scheduled_at: startDate.toISOString(),
        scheduled_end: endDate.toISOString(),
        address,
      });

      toast.success("Booking request submitted!");

      navigate("/customer/bookings");
    } catch (err) {
      const responseData = err.response?.data;

      if (responseData && typeof responseData === "object") {
        const parsedErrors = getBackendErrors(responseData);

        const knownFields = [
          "technician",
          "description",
          "scheduled_at",
          "scheduled_end",
          "address",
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

        if (Object.keys(nextFieldErrors).length === 0) {
          setError(
            generalErrors.join(" ") ||
              "Unable to submit booking. Please try again."
          );
        } else if (generalErrors.length > 0) {
          setError(generalErrors.join(" "));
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
    <div className="mx-auto max-w-3xl space-y-8">
      <section>
        <button
          type="button"
          onClick={() => navigate("/customer/bookings")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal"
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
        noValidate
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

          {technicianError ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-4"
            >
              <p className="text-sm text-red-700">
                {technicianError}
              </p>

              <button
                type="button"
                onClick={() => fetchTechnicians()}
                className="mt-2 text-sm font-semibold text-charcoal underline"
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              <select
                id="technician"
                name="technician"
                required
                value={formData.technician}
                onChange={handleChange}
                disabled={loadingTechnicians || technicians.length === 0}
                aria-invalid={Boolean(fieldErrors.technician)}
                aria-describedby={
                  fieldErrors.technician
                    ? "technician-error"
                    : undefined
                }
                className={getFieldClass("technician")}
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
                    {technician.name} —{" "}
                    {technician.category?.name || "Professional"}
                  </option>
                ))}
              </select>

              {fieldErrors.technician && (
                <p
                  id="technician-error"
                  className="mt-1.5 text-xs text-red-600"
                >
                  {fieldErrors.technician}
                </p>
              )}

              {!loadingTechnicians && technicians.length === 0 && (
                <p className="mt-2 text-xs text-muted">
                  No available technicians found.
                </p>
              )}
            </>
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
            maxLength={2000}
            value={formData.description}
            onChange={handleChange}
            placeholder="Explain the issue or service required..."
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={
              fieldErrors.description
                ? "description-error"
                : undefined
            }
            className={`w-full rounded-lg border bg-input p-3 text-sm outline-none focus:border-charcoal ${
              fieldErrors.description
                ? "border-red-500"
                : "border-border"
            }`}
          />

          {fieldErrors.description && (
            <p
              id="description-error"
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
              aria-invalid={Boolean(fieldErrors.scheduled_at)}
              aria-describedby={
                fieldErrors.scheduled_at
                  ? "scheduled-start-error"
                  : undefined
              }
              className={getFieldClass("scheduled_at")}
            />

            {fieldErrors.scheduled_at && (
              <p
                id="scheduled-start-error"
                className="mt-1.5 text-xs text-red-600"
              >
                {fieldErrors.scheduled_at}
              </p>
            )}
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
              aria-invalid={Boolean(fieldErrors.scheduled_end)}
              aria-describedby={
                fieldErrors.scheduled_end
                  ? "scheduled-end-error"
                  : undefined
              }
              className={getFieldClass("scheduled_end")}
            />

            {fieldErrors.scheduled_end && (
              <p
                id="scheduled-end-error"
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
            maxLength={500}
            value={formData.address}
            onChange={handleChange}
            placeholder="Enter the complete service address..."
            aria-invalid={Boolean(fieldErrors.address)}
            aria-describedby={
              fieldErrors.address
                ? "address-error"
                : undefined
            }
            className={`w-full rounded-lg border bg-input p-3 text-sm outline-none focus:border-charcoal ${
              fieldErrors.address
                ? "border-red-500"
                : "border-border"
            }`}
          />

          {fieldErrors.address && (
            <p
              id="address-error"
              className="mt-1.5 text-xs text-red-600"
            >
              {fieldErrors.address}
            </p>
          )}
        </div>

        {/* General Error */}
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
            Boolean(technicianError) ||
            technicians.length === 0
          }
          className="w-full rounded-lg bg-charcoal px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-charcoal/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting
            ? "Submitting request..."
            : "Submit booking request"}
        </button>
      </form>
    </div>
  );
}

export default CustomerBookingCreate;
