
import { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  SlidersHorizontal,
  LocateFixed,
  ChevronDown,
  ArrowLeft,
  Navigation,
  Crosshair,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import api from "../../services/api";
import CustomerBookingModal from "../customer/CustomerBookingModal";

function TechnicianDiscovery() {
  const navigate = useNavigate();

  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [minExperience, setMinExperience] = useState("");
  const [ordering, setOrdering] = useState("-experience_years");

  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedLocation, setAppliedLocation] = useState("");

  const [page, setPage] = useState(1);
  const [coordinates, setCoordinates] = useState(null);
  const [radius, setRadius] = useState("10");
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");

  const [selectedTechnician, setSelectedTechnician] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null,
  });

  // Fetch categories.
  useEffect(() => {
    const controller = new AbortController();

    const fetchCategories = async () => {
      try {
        setCategoryError("");

        const response = await api.get("/categories/", {
          signal: controller.signal,
        });

        setCategories(response.data.results ?? response.data);
      } catch (err) {
        if (
          err.code !== "ERR_CANCELED" &&
          err.name !== "CanceledError"
        ) {
          console.error("Unable to load categories:", err);
          setCategoryError("Unable to load service categories.");
        }
      }
    };

    fetchCategories();

    return () => controller.abort();
  }, []);

  // Fetch technicians whenever filters or pagination change.
  useEffect(() => {
    const controller = new AbortController();

    const fetchTechnicians = async () => {
      try {
        setLoading(true);
        setError("");

        const params = { page };

        if (coordinates) {
          params.latitude = coordinates.latitude;
          params.longitude = coordinates.longitude;
          params.radius = radius;
        }

        if (appliedSearch) {
          params.search = appliedSearch;
        }

        if (category) {
          params.category = category;
        }

        if (appliedLocation) {
          params.location = appliedLocation;
        }

        if (minExperience) {
          params.min_experience = minExperience;
        }

        if (ordering) {
          params.ordering = ordering;
        }

        const response = await api.get("/technicians/", {
          params,
          signal: controller.signal,
        });

        setTechnicians(response.data.results ?? response.data);

        setPagination({
          count: response.data.count ?? 0,
          next: response.data.next ?? null,
          previous: response.data.previous ?? null,
        });
      } catch (err) {
        if (
          err.code === "ERR_CANCELED" ||
          err.name === "CanceledError"
        ) {
          return;
        }

        console.error("Unable to load technicians:", err);

        setTechnicians([]);

        setPagination({
          count: 0,
          next: null,
          previous: null,
        });

        setError(
          err.response?.data?.detail ||
            "Unable to load technicians. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchTechnicians();

    return () => controller.abort();
  }, [
    page,
    category,
    minExperience,
    ordering,
    appliedSearch,
    appliedLocation,
    coordinates,
    radius,
    retryCount,
  ]);

  // Search.
  const handleSearch = (event) => {
    event.preventDefault();

    const nextLocation = location.trim();

    setAppliedSearch(search.trim());
    setAppliedLocation(nextLocation);

    // Manual location search replaces GPS discovery.
    if (nextLocation) {
      setCoordinates(null);
      setRadius("10");
      setLocationMessage("");
    }

    setPage(1);
  };

  // Current location discovery.
  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationMessage(
        "Your browser does not support location access."
      );
      return;
    }

    setLocationLoading(true);
    setLocationMessage("");
    setError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });

        // GPS discovery replaces manual location filtering.
        setLocation("");
        setAppliedLocation("");

        setPage(1);
        setLocationMessage("Your current location is active.");
        setLocationLoading(false);
      },
      (geoError) => {
        const messages = {
          1: "Location permission denied. Allow location access in your browser.",
          2: "Your location is currently unavailable. Please try again.",
          3: "Location request timed out. Please try again.",
        };

        setLocationMessage(
          messages[geoError.code] ||
            "Unable to detect your location. Please try again."
        );

        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  };

  // Clear all filters.
  const clearFilters = () => {
    setSearch("");
    setAppliedSearch("");
    setCategory("");
    setLocation("");
    setAppliedLocation("");
    setMinExperience("");
    setOrdering("-experience_years");
    setCoordinates(null);
    setRadius("10");
    setLocationMessage("");
    setPage(1);
  };

  // Retry technician fetching.
  const handleRetry = () => {
    setRetryCount((previous) => previous + 1);
  };

  const inputClass =
    "h-12 w-full rounded-lg border border-border bg-input px-4 text-sm text-charcoal outline-none transition focus:border-charcoal focus-visible:ring-2 focus-visible:ring-charcoal/30";

  const selectClass =
    "h-12 w-full appearance-none rounded-lg border border-border bg-input px-4 pr-10 text-sm text-charcoal outline-none transition focus:border-charcoal focus-visible:ring-2 focus-visible:ring-charcoal/30";

  return (
    <main className="min-h-screen bg-input">
      {/* Page heading */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Find local professionals
              </p>

              <h1 className="display-font mt-2 text-4xl font-bold tracking-tight text-charcoal sm:text-5xl">
                Find the right technician.
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-muted sm:text-base">
                Discover skilled technicians in your area. Compare their
                experience and find the right professional for your needs.
              </p>
            </div>

            <Link
              to="/customer/dashboard"
              className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-border px-4 py-3 text-sm font-semibold text-charcoal transition hover:border-charcoal hover:bg-input focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal sm:self-center"
            >
              <ArrowLeft size={17} />
              Back to Dashboard
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-7 lg:px-8">
        {/* Search and filters */}
        <div className="rounded-xl border border-border bg-surface p-5 sm:p-6">
          <form onSubmit={handleSearch}>
            <label
              htmlFor="technician-search"
              className="mb-2 block text-sm font-semibold text-charcoal"
            >
              Search technicians
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={19}
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                />

                <input
                  id="technician-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by technician name..."
                  className={`${inputClass} pl-11`}
                />
              </div>

              <button
                type="submit"
                className="h-12 rounded-lg bg-charcoal px-8 text-sm font-semibold text-white transition hover:bg-charcoal/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal"
              >
                Search
              </button>
            </div>
          </form>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Category */}
            <div>
              <label
                htmlFor="category-filter"
                className="mb-2 block text-sm font-medium text-charcoal"
              >
                Service category
              </label>

              <div className="relative">
                <select
                  id="category-filter"
                  value={category}
                  onChange={(event) => {
                    setCategory(event.target.value);
                    setPage(1);
                  }}
                  className={selectClass}
                >
                  <option value="">All categories</option>

                  {categories.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={17}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"
                />
              </div>

              {categoryError && (
                <p className="mt-2 text-xs text-red-600">
                  {categoryError}
                </p>
              )}
            </div>

            {/* Location */}
            <div>
              <label
                htmlFor="location-filter"
                className="mb-2 block text-sm font-medium text-charcoal"
              >
                Location
              </label>

              <div className="relative">
                <MapPin
                  size={17}
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                />

                <input
                  id="location-filter"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="Enter area or city"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

            {/* Experience */}
            <div>
              <label
                htmlFor="experience-filter"
                className="mb-2 block text-sm font-medium text-charcoal"
              >
                Minimum experience
              </label>

              <div className="relative">
                <select
                  id="experience-filter"
                  value={minExperience}
                  onChange={(event) => {
                    setMinExperience(event.target.value);
                    setPage(1);
                  }}
                  className={selectClass}
                >
                  <option value="">Any experience</option>
                  <option value="1">1+ years</option>
                  <option value="2">2+ years</option>
                  <option value="3">3+ years</option>
                  <option value="5">5+ years</option>
                  <option value="10">10+ years</option>
                </select>

                <ChevronDown
                  size={17}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"
                />
              </div>
            </div>

            {/* Sorting */}
            <div>
              <label
                htmlFor="ordering-filter"
                className="mb-2 block text-sm font-medium text-charcoal"
              >
                Sort by
              </label>

              <div className="relative">
                <SlidersHorizontal
                  size={17}
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                />

                <select
                  id="ordering-filter"
                  value={ordering}
                  onChange={(event) => {
                    setOrdering(event.target.value);
                    setPage(1);
                  }}
                  className={`${selectClass} pl-11`}
                >
                  <option value="-experience_years">
                    Most experienced
                  </option>
                  <option value="experience_years">
                    Least experienced
                  </option>
                </select>

                <ChevronDown
                  size={17}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Current location discovery */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-charcoal">
          <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand text-charcoal">
                <LocateFixed size={27} />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                  Location-based discovery
                </p>

                <h3 className="display-font mt-1 text-2xl font-bold text-white sm:text-3xl">
                  Find technicians around you.
                </h3>

                <p className="mt-2 max-w-lg text-sm leading-6 text-white/65">
                  Discover available professionals near your current
                  location. Choose a search radius and find the right
                  person for your needs.
                </p>

                {coordinates && (
                  <p className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-brand">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-brand" />
                    Using your current location
                  </p>
                )}

                {locationMessage && (
                  <p
                    role="status"
                    className={`mt-3 text-xs ${
                      coordinates ? "text-brand" : "text-red-300"
                    }`}
                  >
                    {locationMessage}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <button
                type="button"
                onClick={useCurrentLocation}
                disabled={locationLoading}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-brand px-6 py-3 text-sm font-bold text-charcoal transition hover:bg-brand/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
              >
                {locationLoading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-charcoal/30 border-t-charcoal" />
                    Detecting location...
                  </>
                ) : coordinates ? (
                  <>
                    <Navigation size={18} />
                    Refresh my location
                  </>
                ) : (
                  <>
                    <Navigation size={18} />
                    Find technicians near me
                  </>
                )}
              </button>

              {coordinates && (
                <button
                  type="button"
                  onClick={() => {
                    setCoordinates(null);
                    setRadius("10");
                    setLocationMessage("");
                    setPage(1);
                  }}
                  className="rounded-lg border border-white/20 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Remove location
                </button>
              )}
            </div>
          </div>

          {/* Radius selection */}
          {coordinates && (
            <div className="border-t border-white/10 bg-white/[0.04] px-6 py-5 sm:px-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Search distance
                  </p>

                  <p className="mt-1 text-xs text-white/50">
                    How far should we look for technicians?
                  </p>
                </div>

                <div
                  className="flex flex-wrap gap-2"
                  aria-label="Search radius"
                >
                  {["5", "10", "25", "50"].map((distance) => (
                    <button
                      key={distance}
                      type="button"
                      aria-pressed={radius === distance}
                      onClick={() => {
                        setRadius(distance);
                        setPage(1);
                      }}
                      className={`rounded-lg px-5 py-2.5 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                        radius === distance
                          ? "bg-brand text-charcoal"
                          : "border border-white/15 text-white hover:bg-white/10"
                      }`}
                    >
                      {distance} km
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results heading */}
        <div className="mt-10 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm text-muted">
              {coordinates
                ? `Within ${radius} km of your location`
                : "Available professionals"}
            </p>

            <h2 className="display-font mt-1 text-3xl font-bold text-charcoal">
              Explore technicians
            </h2>
          </div>

          <p className="rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold text-charcoal">
            {pagination.count} professionals found
          </p>
        </div>

        {/* Results */}
        <div className="mt-6">
          {loading ? (
            <div
              className="rounded-xl border border-border bg-surface p-12 text-center text-muted"
              role="status"
            >
              Loading technicians...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-surface p-8 text-center">
              <p className="text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={handleRetry}
                className="mt-5 rounded-lg bg-charcoal px-6 py-3 text-sm font-semibold text-white transition hover:bg-charcoal/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal"
              >
                Try again
              </button>
            </div>
          ) : technicians.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-input text-muted">
                <Crosshair size={25} />
              </div>

              <h3 className="display-font mt-5 text-2xl font-bold text-charcoal">
                No technicians found
              </h3>

              <p className="mt-2 text-sm text-muted">
                {coordinates
                  ? `We couldn't find available technicians within ${radius} km of your location. Try increasing your search radius.`
                  : "Try changing your search or filters."}
              </p>

              {coordinates && Number(radius) < 50 && (
                <button
                  type="button"
                  onClick={() => {
                    setRadius("50");
                    setPage(1);
                  }}
                  className="mt-5 rounded-lg bg-brand px-6 py-3 text-sm font-bold text-charcoal transition hover:bg-brand/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal"
                >
                  Expand search to 50 km
                </button>
              )}

              <div>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 text-sm font-semibold text-muted underline underline-offset-4 hover:text-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal"
                >
                  Clear all filters
                </button>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {technicians.map((technician) => (
                <div
                  key={technician.id}
                  className="flex flex-col rounded-xl border border-border bg-surface p-5 transition hover:border-charcoal/40"
                >
                  <Link
                    to={`/technicians/${technician.id}`}
                    className="block flex-1 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand text-lg font-bold text-charcoal">
                        {technician.profile_photo ? (
                          <img
                            src={technician.profile_photo}
                            alt={`${technician.name} profile`}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          technician.name?.charAt(0)?.toUpperCase() || "T"
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-semibold text-charcoal">
                          {technician.name}
                        </h3>

                        <p className="mt-1 text-sm text-muted">
                          {technician.category?.name || "Professional"}
                        </p>

                        <div className="mt-2 flex items-center gap-2 text-sm">
                          <span className="font-semibold text-charcoal">
                            ★{" "}
                            {technician.average_rating != null
                              ? Number(technician.average_rating).toFixed(1)
                              : "New"}
                          </span>

                          <span className="text-muted">
                            ({technician.review_count || 0} reviews)
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="mt-5 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-muted">
                      {technician.bio ||
                        "Professional technician available for service requests."}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-sm">
                      <span className="text-muted">
                        {technician.experience_years} years experience
                      </span>

                      <span className="inline-flex items-center gap-1.5 font-medium text-charcoal">
                        <span className="h-2 w-2 rounded-full bg-green-500" />
                        Available
                      </span>
                    </div>

                    {technician.location && (
                      <p className="mt-3 flex items-center gap-2 text-xs text-muted">
                        <MapPin size={14} aria-hidden="true" />
                        {technician.location}
                      </p>
                    )}

                    {technician.distance != null && (
                      <p className="mt-2 text-xs font-semibold text-charcoal">
                        {Number(technician.distance).toFixed(1)} km away
                      </p>
                    )}

                    <p className="mt-4 text-xs font-semibold text-muted">
                      View technician profile →
                    </p>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setSelectedTechnician(technician)}
                    className="mt-5 w-full rounded-lg bg-charcoal px-5 py-3 text-sm font-semibold text-white transition hover:bg-charcoal/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal"
                  >
                    Book Now
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {!loading && !error && pagination.count > 0 && (
          <div className="mt-8 flex items-center justify-between">
            <button
              type="button"
              disabled={!pagination.previous}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="rounded-lg border border-border bg-surface px-5 py-3 text-sm font-semibold text-charcoal transition hover:border-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-muted" aria-live="polite">
              Page {page}
            </span>

            <button
              type="button"
              disabled={!pagination.next}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-border bg-surface px-5 py-3 text-sm font-semibold text-charcoal transition hover:border-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </section>

      {/* Booking modal */}
      {selectedTechnician && (
        <CustomerBookingModal
          technician={selectedTechnician}
          onClose={() => setSelectedTechnician(null)}
          onSuccess={() => {
            setSelectedTechnician(null);
            navigate("/customer/bookings");
          }}
        />
      )}
    </main>
  );
}

export default TechnicianDiscovery;
