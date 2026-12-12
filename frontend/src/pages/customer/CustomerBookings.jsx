
import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  MapPin,
  CheckCircle2,
  RefreshCw,
  Star,
  Send,
} from "lucide-react";

import api from "../../services/api";

function CustomerBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  // Review state
  const [reviewRatings, setReviewRatings] = useState({});
  const [reviewComments, setReviewComments] = useState({});
  const [reviewSubmittingId, setReviewSubmittingId] = useState(null);
  const [reviewedBookingIds, setReviewedBookingIds] = useState([]);
  const [reviewError, setReviewError] = useState({});

  const fetchBookings = useCallback(async ({ showLoading = true } = {}) => {
    try {
      if (showLoading) {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/bookings/");
      setBookings(response.data.results ?? response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load your bookings. Please try again."
      );
    } finally {
      if (showLoading) {
        setLoading(false);
      }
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

      await fetchBookings({ showLoading: false });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to confirm completion. Please try again."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Submit review
  const handleSubmitReview = async (bookingId) => {
    const rating = reviewRatings[bookingId];
    const comment = reviewComments[bookingId] || "";

    if (!rating) {
      setReviewError((prev) => ({
        ...prev,
        [bookingId]: "Please select a rating.",
      }));
      return;
    }

    try {
      setReviewSubmittingId(bookingId);

      setReviewError((prev) => ({
        ...prev,
        [bookingId]: "",
      }));

      await api.post(`/reviews/bookings/${bookingId}/`, {
        rating,
        comment: comment.trim(),
      });

      setReviewedBookingIds((prev) => [...prev, bookingId]);
    } catch (err) {
      const data = err.response?.data;

      let message = "Unable to submit your review. Please try again.";

      if (data && typeof data === "object") {
        const firstError = Object.values(data).flat()[0];

        if (typeof firstError === "string") {
          message = firstError;
        }
      }

      setReviewError((prev) => ({
        ...prev,
        [bookingId]: message,
      }));
    } finally {
      setReviewSubmittingId(null);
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
          onClick={() => fetchBookings()}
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
        ) : error && bookings.length === 0 ? (
          <div className="rounded-xl border border-border bg-white px-6 py-12 text-center">
            <ClipboardList size={34} className="mx-auto text-muted" />

            <h2 className="display-font mt-5 text-2xl font-semibold text-charcoal">
              Couldn't load bookings
            </h2>

            <p className="mt-2 text-sm text-muted">
              Please check your connection and try again.
            </p>

            <button
              type="button"
              onClick={() => fetchBookings()}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-charcoal px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand hover:text-charcoal"
            >
              <RefreshCw size={16} />
              Try again
            </button>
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

              const reviewSubmitted =
                booking.has_review || reviewedBookingIds.includes(booking.id);

              const isReviewSubmitting =
                reviewSubmittingId === booking.id;

              const selectedRating = reviewRatings[booking.id] || 0;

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
                        onClick={() => handleConfirmCompletion(booking.id)}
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
                    <div className="mt-5 space-y-5">
                      <div className="flex items-center gap-2 rounded-lg bg-green-50 p-4 text-sm font-medium text-green-800">
                        <CheckCircle2 size={19} />
                        Job completed and confirmed by both parties.
                      </div>

                      {/* Review form */}
                      {reviewSubmitted ? (
                        <div className="rounded-xl border border-green-200 bg-green-50 p-5">
                          <div className="flex items-center gap-2 text-sm font-semibold text-green-800">
                            <CheckCircle2 size={19} />
                            Thank you for your review!
                          </div>

                          <p className="mt-1 text-sm text-green-700">
                            Your feedback has been submitted successfully.
                          </p>
                        </div>
                      ) : (
                        <div className="rounded-xl border border-border bg-[#F7F8F4] p-5">
                          <h3 className="text-lg font-semibold text-charcoal">
                            Rate your experience
                          </h3>

                          <p className="mt-1 text-sm text-muted">
                            How was your experience with{" "}
                            {booking.technician_name || "this technician"}?
                          </p>

                          {/* Star rating */}
                          <div className="mt-4 flex items-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() =>
                                  setReviewRatings((prev) => ({
                                    ...prev,
                                    [booking.id]: star,
                                  }))
                                }
                                aria-label={`Rate ${star} out of 5 stars`}
                                aria-pressed={selectedRating === star}
                                className="rounded-md p-1 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-brand"
                              >
                                <Star
                                  size={28}
                                  className={
                                    star <= selectedRating
                                      ? "fill-[#D9E83F] text-[#B3C126]"
                                      : "text-gray-300"
                                  }
                                />
                              </button>
                            ))}

                            <span className="ml-2 text-sm font-medium text-muted">
                              {selectedRating
                                ? `${selectedRating}/5`
                                : "Select rating"}
                            </span>
                          </div>

                          {/* Optional comment */}
                          <div className="mt-5">
                            <label
                              htmlFor={`review-${booking.id}`}
                              className="mb-2 block text-sm font-medium text-charcoal"
                            >
                              Your feedback (optional)
                            </label>

                            <textarea
                              id={`review-${booking.id}`}
                              rows={3}
                              maxLength={1000}
                              value={reviewComments[booking.id] || ""}
                              onChange={(e) =>
                                setReviewComments((prev) => ({
                                  ...prev,
                                  [booking.id]: e.target.value,
                                }))
                              }
                              placeholder="Tell us about your experience..."
                              className="w-full resize-y rounded-lg border border-border bg-white px-4 py-3 text-sm text-charcoal outline-none transition placeholder:text-gray-400 focus:border-charcoal"
                            />
                          </div>

                          {reviewError[booking.id] && (
                            <p className="mt-3 text-sm text-red-600">
                              {reviewError[booking.id]}
                            </p>
                          )}

                          <button
                            type="button"
                            onClick={() => handleSubmitReview(booking.id)}
                            disabled={isReviewSubmitting}
                            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-charcoal px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand hover:text-charcoal disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                          >
                            <Send size={16} />
                            {isReviewSubmitting
                              ? "Submitting..."
                              : "Submit review"}
                          </button>
                        </div>
                      )}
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
