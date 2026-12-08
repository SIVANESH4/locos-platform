
import { useEffect, useState } from "react";
import { CalendarDays, ClipboardList, MapPin } from "lucide-react";

import api from "../../services/api";

function CustomerBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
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
    };

    fetchBookings();
  }, []);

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
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="space-y-8">
      {/* Heading */}
      <section>
        <p className="text-xs font-semibold uppercase tracking-[2px] text-muted">
          Customer workspace
        </p>

        <h1 className="display-font mt-2 text-4xl font-semibold text-charcoal sm:text-5xl">
          My bookings<span className="text-brand">.</span>
        </h1>

        <p className="mt-3 text-sm text-muted">
          Track your service requests and scheduled jobs.
        </p>
      </section>

      {/* Booking list */}
      <section>
        {loading ? (
          <div className="rounded-xl border border-border bg-white p-12 text-center text-sm text-muted">
            Loading your bookings...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-white p-8 text-center text-sm text-red-600">
            {error}
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-xl border border-border bg-white px-6 py-16 text-center">
            <ClipboardList
              size={34}
              className="mx-auto text-muted"
            />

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

            {bookings.map((booking) => (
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
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default CustomerBookings;
