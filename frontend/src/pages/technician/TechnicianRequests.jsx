
import { useCallback, useEffect, useState } from "react";
import {
  ClipboardList,
  MapPin,
  CalendarDays,
  Clock,
  Check,
  X,
  RefreshCw,
} from "lucide-react";

import api from "../../services/api";

function TechnicianRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const fetchRequests = useCallback(async ({ showLoading = true } = {}) => {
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

      setRequests(
        bookings.filter((booking) => booking.status === "REQUESTED")
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load service requests. Please try again."
      );
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleAction = async (bookingId, action) => {
    try {
      setProcessingId(bookingId);
      setError("");

      await api.post(`/bookings/${bookingId}/${action}/`);

      await fetchRequests({ showLoading: false });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          `Unable to ${action} this request. Please try again.`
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

  return (
    <div className="space-y-8">
      {/* Heading */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[2px] text-muted">
            Technician workspace
          </p>

          <h1 className="display-font mt-2 text-4xl font-semibold text-charcoal sm:text-5xl">
            Service requests
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
            Review incoming service requests and decide which jobs
            you want to take on.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchRequests()}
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

      {/* Request count */}
      <section className="rounded-xl border border-border bg-white p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand/20">
            <ClipboardList size={23} className="text-charcoal" />
          </div>

          <div>
            <p className="text-sm text-muted">Pending requests</p>
            <p className="display-font text-3xl font-semibold text-charcoal">
              {requests.length}
            </p>
          </div>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Request list */}
      <section>
        {loading ? (
          <div className="rounded-xl border border-border bg-white py-16 text-center">
            <RefreshCw
              size={25}
              className="mx-auto animate-spin text-muted"
            />

            <p className="mt-4 text-sm text-muted">
              Loading service requests...
            </p>
          </div>
        ) : error && requests.length === 0 ? (
          <div className="rounded-xl border border-border bg-white px-6 py-12 text-center">
            <ClipboardList size={38} className="mx-auto text-muted" />

            <h2 className="mt-5 font-semibold text-charcoal">
              Couldn't load requests
            </h2>

            <p className="mt-2 text-sm text-muted">
              Please check your connection and try again.
            </p>

            <button
              type="button"
              onClick={() => fetchRequests()}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-charcoal px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand hover:text-charcoal"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-xl border border-border bg-white px-6 py-16 text-center">
            <ClipboardList
              size={38}
              className="mx-auto text-muted"
            />

            <h2 className="mt-5 font-semibold text-charcoal">
              No pending requests
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
              When customers book your services, their requests will
              appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.length > 0 && (
              <p className="text-sm text-muted">
                {requests.length} pending request
                {requests.length !== 1 ? "s" : ""}
              </p>
            )}

            {requests.map((request) => {
              const isProcessing = processingId === request.id;
              const isAnyActionProcessing = processingId !== null;

              return (
                <article
                  key={request.id}
                  className="rounded-xl border border-border bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-col gap-5">
                    {/* Customer and status */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                          Customer
                        </p>

                        <h2 className="mt-1 text-lg font-semibold text-charcoal">
                          {request.customer_name || "Customer"}
                        </h2>
                      </div>

                      <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800">
                        Pending
                      </span>
                    </div>

                    {/* Description */}
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Service description
                      </p>

                      <p className="mt-2 text-sm leading-6 text-charcoal">
                        {request.description}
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
                          <p className="text-xs text-muted">
                            Scheduled date
                          </p>

                          <p className="mt-1 text-sm font-medium text-charcoal">
                            {formatDate(request.scheduled_at)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Clock
                          size={18}
                          className="mt-0.5 shrink-0 text-muted"
                        />

                        <div>
                          <p className="text-xs text-muted">
                            Scheduled time
                          </p>

                          <p className="mt-1 text-sm font-medium text-charcoal">
                            {formatTime(request.scheduled_at)}
                            {request.scheduled_end &&
                              ` – ${formatTime(request.scheduled_end)}`}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 sm:col-span-2">
                        <MapPin
                          size={18}
                          className="mt-0.5 shrink-0 text-muted"
                        />

                        <div>
                          <p className="text-xs text-muted">
                            Service address
                          </p>

                          <p className="mt-1 text-sm font-medium text-charcoal">
                            {request.address}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        onClick={() => handleAction(request.id, "reject")}
                        disabled={isAnyActionProcessing}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-5 py-3 text-sm font-semibold text-charcoal transition hover:border-red-500 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <X size={17} />
                        {isProcessing ? "Processing..." : "Reject"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAction(request.id, "accept")}
                        disabled={isAnyActionProcessing}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-charcoal transition hover:bg-charcoal hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Check size={17} />
                        {isProcessing ? "Processing..." : "Accept request"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default TechnicianRequests;
