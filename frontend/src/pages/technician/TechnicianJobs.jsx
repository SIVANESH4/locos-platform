
import { useCallback, useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  Clock,
  MapPin,
  Play,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

import api from "../../services/api";

function TechnicianJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const fetchJobs = useCallback(async ({ showLoading = true } = {}) => {
    try {
      if (showLoading) {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/bookings/");
      const data = response.data;

      const bookings = Array.isArray(data)
        ? data
        : data.results || [];

      setJobs(
        bookings.filter((booking) =>
          ["ACCEPTED", "IN_PROGRESS", "COMPLETED"].includes(
            booking.status
          )
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load your jobs. Please try again."
      );
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleAction = async (jobId, action) => {
    try {
      setProcessingId(jobId);
      setError("");

      await api.post(`/bookings/${jobId}/${action}/`);

      await fetchJobs({ showLoading: false });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to update this job. Please try again."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const formatDate = (value) => {
    if (!value) return "Not specified";

    return new Date(value).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (value) => {
    if (!value) return "Not specified";

    return new Date(value).toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const activeJobs = jobs.filter(
    (job) =>
      job.status === "ACCEPTED" ||
      (job.status === "IN_PROGRESS" &&
        !job.technician_confirmed_completion)
  );

  const awaitingConfirmation = jobs.filter(
    (job) =>
      job.status === "IN_PROGRESS" &&
      job.technician_confirmed_completion
  );

  const completedJobs = jobs.filter(
    (job) => job.status === "COMPLETED"
  );

  const renderJobCard = (job) => {
    const isProcessing = processingId === job.id;
    const isAnyActionProcessing = processingId !== null;

    const statusLabel = {
      ACCEPTED: "Accepted",
      IN_PROGRESS: "In progress",
      COMPLETED: "Completed",
    };

    const statusStyle = {
      ACCEPTED: "bg-blue-100 text-blue-800",
      IN_PROGRESS: "bg-amber-100 text-amber-800",
      COMPLETED: "bg-green-100 text-green-800",
    };

    return (
      <article
        key={job.id}
        className="rounded-xl border border-border bg-white p-5 sm:p-6"
      >
        <div className="space-y-5">
          {/* Customer and status */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Customer · Booking #{job.id}
              </p>

              <h2 className="mt-1 text-lg font-semibold text-charcoal">
                {job.customer_name || "Customer"}
              </h2>
            </div>

            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                statusStyle[job.status] || "bg-gray-100 text-gray-600"
              }`}
            >
              {statusLabel[job.status] || job.status}
            </span>
          </div>

          {/* Description */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Service description
            </p>

            <p className="mt-2 text-sm leading-6 text-charcoal">
              {job.description}
            </p>
          </div>

          {/* Schedule and address */}
          <div className="grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <CalendarDays
                size={18}
                className="mt-0.5 shrink-0 text-muted"
              />

              <div>
                <p className="text-xs text-muted">Scheduled date</p>
                <p className="mt-1 text-sm font-medium text-charcoal">
                  {formatDate(job.scheduled_at)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock
                size={18}
                className="mt-0.5 shrink-0 text-muted"
              />

              <div>
                <p className="text-xs text-muted">Scheduled time</p>
                <p className="mt-1 text-sm font-medium text-charcoal">
                  {formatTime(job.scheduled_at)}
                  {job.scheduled_end &&
                    ` – ${formatTime(job.scheduled_end)}`}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 sm:col-span-2">
              <MapPin
                size={18}
                className="mt-0.5 shrink-0 text-muted"
              />

              <div>
                <p className="text-xs text-muted">Service address</p>
                <p className="mt-1 text-sm font-medium text-charcoal">
                  {job.address}
                </p>
              </div>
            </div>
          </div>

          {/* Job actions */}
          {job.status !== "COMPLETED" && (
            <div className="border-t border-border pt-5">
              {job.technician_confirmed_completion ? (
                <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-3 text-sm font-medium text-blue-800">
                  <CheckCircle2 size={18} />
                  Completion confirmed. Waiting for customer confirmation.
                </div>
              ) : job.status === "ACCEPTED" ? (
                <button
                  type="button"
                  onClick={() => handleAction(job.id, "start")}
                  disabled={isAnyActionProcessing}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-charcoal transition hover:bg-charcoal hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  <Play size={17} />
                  {isProcessing ? "Processing..." : "Start job"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    handleAction(job.id, "confirm-completion")
                  }
                  disabled={isAnyActionProcessing}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-charcoal transition hover:bg-charcoal hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  <CheckCircle2 size={17} />
                  {isProcessing
                    ? "Processing..."
                    : "Confirm completion"}
                </button>
              )}
            </div>
          )}

          {job.status === "COMPLETED" && (
            <div className="flex items-center gap-2 border-t border-border pt-5 text-sm font-medium text-green-700">
              <CheckCircle2 size={19} />
              Completed and confirmed by both parties.
            </div>
          )}
        </div>
      </article>
    );
  };

  const renderSection = (title, description, items, emptyMessage) => (
    <section className="space-y-4">
      <div>
        <div className="flex items-center gap-3">
          <h2 className="display-font text-2xl font-semibold text-charcoal">
            {title}
          </h2>

          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-charcoal">
            {items.length}
          </span>
        </div>

        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>

      {items.length > 0 ? (
        <div className="space-y-4">
          {items.map(renderJobCard)}
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-white px-6 py-10 text-center">
          <p className="text-sm text-muted">{emptyMessage}</p>
        </div>
      )}
    </section>
  );

  return (
    <div className="space-y-8">
      {/* Heading */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[2px] text-muted">
            Technician workspace
          </p>

          <h1 className="display-font mt-2 text-4xl font-semibold text-charcoal sm:text-5xl">
            My jobs
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
            Manage active work, track completion and review your job history.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchJobs()}
          disabled={loading || processingId !== null}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:border-charcoal disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </section>

      {/* Summary */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Active jobs",
            count: activeJobs.length,
          },
          {
            label: "Awaiting confirmation",
            count: awaitingConfirmation.length,
          },
          {
            label: "Completed jobs",
            count: completedJobs.length,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-border bg-white p-5"
          >
            <p className="text-sm text-muted">{item.label}</p>
            <p className="display-font mt-2 text-3xl font-semibold text-charcoal">
              {item.count}
            </p>
          </div>
        ))}
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="rounded-xl border border-border bg-white py-16 text-center">
          <RefreshCw
            size={25}
            className="mx-auto animate-spin text-muted"
          />

          <p className="mt-4 text-sm text-muted">
            Loading your jobs...
          </p>
        </div>
      ) : error && jobs.length === 0 ? (
        <div className="rounded-xl border border-border bg-white px-6 py-12 text-center">
          <BriefcaseBusiness size={38} className="mx-auto text-muted" />

          <h2 className="mt-5 font-semibold text-charcoal">
            Couldn't load your jobs
          </h2>

          <p className="mt-2 text-sm text-muted">
            Please check your connection and try again.
          </p>

          <button
            type="button"
            onClick={() => fetchJobs()}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-charcoal px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand hover:text-charcoal"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      ) : (
        <>
          {renderSection(
            "Active jobs",
            "Accepted bookings and work currently in progress.",
            activeJobs,
            "You don't have any active jobs right now."
          )}

          {renderSection(
            "Awaiting customer confirmation",
            "Jobs you've marked as completed, awaiting customer approval.",
            awaitingConfirmation,
            "No jobs are waiting for customer confirmation."
          )}

          {renderSection(
            "Completed jobs",
            "Your history of successfully completed services.",
            completedJobs,
            "Your completed jobs will appear here."
          )}
        </>
      )}
    </div>
  );
}

export default TechnicianJobs;
