
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  MapPin,
  BriefcaseBusiness,
  ArrowLeft,
  Star,
  MessageSquare,
} from "lucide-react";

import api from "../../services/api";

function TechnicianDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [technician, setTechnician] = useState(null);
  const [reviews, setReviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const [error, setError] = useState("");
  const [reviewsError, setReviewsError] = useState("");

  const [reviewsPage, setReviewsPage] = useState(1);
  const [reviewsPagination, setReviewsPagination] = useState({
    count: 0,
    next: null,
    previous: null,
  });

  const [reviewsRetry, setReviewsRetry] = useState(0);

  // Fetch technician profile.
  useEffect(() => {
    const controller = new AbortController();

    const fetchTechnician = async () => {
      try {
        setLoading(true);
        setError("");
        setTechnician(null);

        const response = await api.get(`/technicians/${id}/`, {
          signal: controller.signal,
        });

        setTechnician(response.data);
      } catch (err) {
        if (
          err.code === "ERR_CANCELED" ||
          err.name === "CanceledError"
        ) {
          return;
        }

        console.error("Unable to load technician:", err);

        setError(
          err.response?.data?.detail ||
            "Unable to load technician profile."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchTechnician();

    return () => controller.abort();
  }, [id]);

  // Fetch technician reviews.
  useEffect(() => {
    const controller = new AbortController();

    const fetchReviews = async () => {
      try {
        setReviewsLoading(true);
        setReviewsError("");

        const response = await api.get(
          `/reviews/technicians/${id}/`,
          {
            params: {
              page: reviewsPage,
            },
            signal: controller.signal,
          }
        );

        const data = response.data;

        setReviews(data.results ?? data);

        setReviewsPagination({
          count: data.count ?? (Array.isArray(data) ? data.length : 0),
          next: data.next ?? null,
          previous: data.previous ?? null,
        });
      } catch (err) {
        if (
          err.code === "ERR_CANCELED" ||
          err.name === "CanceledError"
        ) {
          return;
        }

        console.error("Unable to load reviews:", err);

        setReviews([]);
        setReviewsError(
          "Unable to load customer reviews. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setReviewsLoading(false);
        }
      }
    };

    fetchReviews();

    return () => controller.abort();
  }, [id, reviewsPage, reviewsRetry]);

  // Use backend aggregate rating when available.
  // Only calculate locally when the response contains all reviews.
  const calculatedAverage =
    reviews.length > 0
      ? reviews.reduce(
          (total, review) => total + Number(review.rating || 0),
          0
        ) / reviews.length
      : null;

  const hasAllReviews =
    reviewsPagination.count === reviews.length;

  const averageRating =
    technician?.average_rating != null
      ? Number(technician.average_rating)
      : hasAllReviews
        ? calculatedAverage
        : null;

  const reviewCount =
    technician?.review_count ?? reviewsPagination.count;

  const renderStars = (rating, size = 18) => (
    <div
      className="flex items-center gap-1"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          aria-hidden="true"
          className={
            star <= rating
              ? "fill-[#D9E83F] text-[#B3C126]"
              : "text-gray-300"
          }
        />
      ))}
    </div>
  );

  const formatReviewDate = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleReviewRetry = () => {
    setReviewsRetry((previous) => previous + 1);
  };

  // Loading state.
  if (loading) {
    return (
      <main className="min-h-screen bg-input p-8">
        <div
          className="mx-auto max-w-7xl text-center text-muted"
          role="status"
        >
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
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-charcoal transition hover:text-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-charcoal"
          >
            <ArrowLeft size={17} />
            Back to technicians
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-input">
      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        {/* Back navigation */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-charcoal focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-charcoal"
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
                  alt={`${technician.name} profile`}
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
                  <BriefcaseBusiness size={17} aria-hidden="true" />
                  {technician.experience_years} years experience
                </span>

                {technician.location && (
                  <span className="inline-flex items-center gap-2">
                    <MapPin size={17} aria-hidden="true" />
                    {technician.location}
                  </span>
                )}
              </div>

              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-charcoal">
                <span
                  aria-hidden="true"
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

            <p className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-7 text-muted">
              {technician.bio ||
                "No biography has been provided yet."}
            </p>
          </div>

          {/* Reviews section */}
          <div className="mt-10 border-t border-border pt-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                  Customer feedback
                </p>

                <h2 className="display-font mt-2 text-3xl font-bold text-charcoal">
                  Reviews<span className="text-brand">.</span>
                </h2>
              </div>

              {!reviewsLoading &&
                !reviewsError &&
                averageRating !== null &&
                reviewCount > 0 && (
                  <div className="flex items-center gap-3">
                    <span className="display-font text-4xl font-bold text-charcoal">
                      {averageRating.toFixed(1)}
                    </span>

                    <div>
                      {renderStars(Math.round(averageRating), 17)}

                      <p className="mt-1 text-xs text-muted">
                        {reviewCount} review
                        {reviewCount !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                )}
            </div>

            {/* Reviews loading */}
            {reviewsLoading ? (
              <div
                className="mt-8 rounded-xl border border-border p-8 text-center text-sm text-muted"
                role="status"
              >
                Loading reviews...
              </div>
            ) : reviewsError ? (
              <div className="mt-8 rounded-xl border border-red-200 bg-surface p-8 text-center">
                <p className="text-sm text-red-600">
                  {reviewsError}
                </p>

                <button
                  type="button"
                  onClick={handleReviewRetry}
                  className="mt-5 rounded-lg bg-charcoal px-5 py-3 text-sm font-semibold text-white transition hover:bg-charcoal/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal"
                >
                  Retry loading reviews
                </button>
              </div>
            ) : reviews.length === 0 ? (
              <div className="mt-8 rounded-xl border border-dashed border-border px-6 py-12 text-center">
                <MessageSquare
                  size={30}
                  aria-hidden="true"
                  className="mx-auto text-muted"
                />

                <h3 className="display-font mt-4 text-xl font-semibold text-charcoal">
                  No reviews yet
                </h3>

                <p className="mt-2 text-sm text-muted">
                  This technician hasn't received any customer reviews yet.
                </p>
              </div>
            ) : (
              <>
                <div className="mt-8 space-y-4">
                  {reviews.map((review) => (
                    <article
                      key={review.id}
                      className="rounded-xl border border-border p-5 sm:p-6"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                          <h3 className="text-sm font-semibold text-charcoal">
                            {review.customer_name || "Customer"}
                          </h3>

                          <p className="mt-1 text-xs text-muted">
                            {formatReviewDate(review.created_at)}
                          </p>
                        </div>

                        {renderStars(review.rating)}
                      </div>

                      {review.comment && (
                        <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted">
                          {review.comment}
                        </p>
                      )}
                    </article>
                  ))}
                </div>

                {/* Review pagination */}
                {(reviewsPagination.previous ||
                  reviewsPagination.next) && (
                  <div className="mt-8 flex items-center justify-between">
                    <button
                      type="button"
                      disabled={!reviewsPagination.previous}
                      onClick={() =>
                        setReviewsPage((current) =>
                          Math.max(1, current - 1)
                        )
                      }
                      className="rounded-lg border border-border px-5 py-3 text-sm font-semibold text-charcoal transition hover:border-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Previous
                    </button>

                    <span
                      className="text-sm text-muted"
                      aria-live="polite"
                    >
                      Page {reviewsPage}
                    </span>

                    <button
                      type="button"
                      disabled={!reviewsPagination.next}
                      onClick={() =>
                        setReviewsPage((current) => current + 1)
                      }
                      className="rounded-lg border border-border px-5 py-3 text-sm font-semibold text-charcoal transition hover:border-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default TechnicianDetails;
