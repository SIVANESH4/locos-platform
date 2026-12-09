
import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  MapPin,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

import api from "../../services/api";

function CustomerBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const fetchBookings = useCallback(async () => {
    try {
      setError("");

      const response = await api.get("/bookings/");
      setBookings(response.data.results ?? response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load your bookings. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleConfirmCompletion = async (bookingId) => {
    try {
      setProcessingId(bookingId);
      setError("");

      await api.post(`/bookings/${bookingId}/confirm-completion/`);

      await fetchBookings();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to confirm completion. Please try again."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const statusStyles = {
    REQUESTED: "bg-amber-50 text-amber-700",
    ACCEPTED: "bg-blue-50 text-blue-700",
    REJECTED: "bg-red-50 text-red-700",
    IN_PROGRESS: "bg-indigo-50 text-indigo-700",
    COMPLETED: "bg-green-50 text-green-700",
    CANCELLED: "bg-gray-100 text-gray-600",
    EXPIRED: "bg-gray-100 text-gray-600",
    DISPUTED: "bg-orange-50 text-orange-700",
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="space-y-8">
      {/* Heading */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[2px] text-muted">
            Customer workspace
          </p>

          <h1 className="display-font mt-2 text-4xl font-semibold text-charcoal sm:text-5xl">
            My bookings<span className="text-brand">.</span>
          </h1>

          <p className="mt-3 text-sm text-muted">
            Track your service requests and scheduled jobs.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchBookings}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:border-charcoal disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Booking list */}
      <section>
        {loading ? (
          <div className="rounded-xl border border-border bg-white p-12 text-center text-sm text-muted">
            Loading your bookings...
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-xl border border-border bg-white px-6 py-16 text-center">
            <ClipboardList size={34} className="mx-auto text-muted" />

            <h2 className="display-font mt-5 text-2xl font-semibold text-charcoal">
              No bookings yet
            </h2>

            <p className="mt-2 text-sm text-muted">
              Your service requests will appear here once you book a technician.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted">
              {bookings.length} booking{bookings.length !== 1 ? "s" : ""}
            </p>

            {bookings.map((booking) => {
              const waitingForCustomer =
                booking.status === "IN_PROGRESS" &&
                booking.technician_confirmed_completion &&
                !booking.customer_confirmed_completion;

              const customerConfirmed =
                booking.customer_confirmed_completion;

              const isProcessing = processingId === booking.id;

              return (
                <article
                  key={booking.id}
                  className="rounded-xl border border-border bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Booking #{booking.id}
                      </p>

                      <h2 className="mt-2 text-lg font-semibold text-charcoal">
                        {booking.technician_name || "Technician"}
                      </h2>
                    </div>

                    <span
                      className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
                        statusStyles[booking.status] ||
                        "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {booking.status?.replaceAll("_", " ")}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-muted">
                    {booking.description}
                  </p>

                  <div className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
                    <div className="flex items-start gap-3">
                      <CalendarDays
                        size={18}
                        className="mt-0.5 text-muted"
                      />

                      <div>
                        <p className="text-xs text-muted">
                          Scheduled start
                        </p>
                        <p className="mt-1 text-sm font-medium text-charcoal">
                          {formatDate(booking.scheduled_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <MapPin
                        size={18}
                        className="mt-0.5 text-muted"
                      />

                      <div>
                        <p className="text-xs text-muted">
                          Service address
                        </p>
                        <p className="mt-1 text-sm font-medium text-charcoal">
                          {booking.address}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Completion confirmation */}
                  {waitingForCustomer && (
                    <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-5">
                      <div className="flex items-start gap-3">
                        <CheckCircle2
                          size={21}
                          className="mt-0.5 shrink-0 text-amber-700"
                        />

                        <div>
                          <h3 className="text-sm font-semibold text-charcoal">
                            Technician marked this job as completed
                          </h3>

                          <p className="mt-1 text-sm leading-6 text-muted">
                            Please confirm that the service has been completed
                            to your satisfaction.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleConfirmCompletion(booking.id)
                        }
                        disabled={isProcessing}
                        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-charcoal transition hover:bg-charcoal hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                      >
                        <CheckCircle2 size={17} />
                        {isProcessing
                          ? "Confirming..."
                          : "Confirm completion"}
                      </button>
                    </div>
                  )}

                  {booking.status === "IN_PROGRESS" &&
                    customerConfirmed &&
                    !booking.technician_confirmed_completion && (
                      <div className="mt-5 rounded-lg bg-blue-50 p-4 text-sm text-blue-800">
                        Your completion confirmation has been recorded.
                        Waiting for technician confirmation.
                      </div>
                    )}

                  {booking.status === "COMPLETED" && (
                    <div className="mt-5 flex items-center gap-2 rounded-lg bg-green-50 p-4 text-sm font-medium text-green-800">
                      <CheckCircle2 size={19} />
                      Job completed and confirmed by both parties.
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default CustomerBookings;
