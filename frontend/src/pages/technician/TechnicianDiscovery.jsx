
import { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  SlidersHorizontal,
  LocateFixed,
  ChevronDown,
  ArrowLeft,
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

  const [selectedTechnician, setSelectedTechnician] = useState(null);

  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null,
  });

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories/");
        setCategories(response.data.results ?? response.data);
      } catch (err) {
        console.error("Unable to load categories:", err);
      }
    };

    fetchCategories();
  }, []);

  // Fetch technicians
  useEffect(() => {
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

        if (appliedSearch) params.search = appliedSearch;
        if (category) params.category = category;
        if (appliedLocation) params.location = appliedLocation;
        if (minExperience) params.min_experience = minExperience;
        if (ordering) params.ordering = ordering;

        const response = await api.get("/technicians/", { params });

        setTechnicians(response.data.results ?? response.data);

        setPagination({
          count: response.data.count ?? 0,
          next: response.data.next ?? null,
          previous: response.data.previous ?? null,
        });
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Unable to load technicians. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTechnicians();
  }, [
    page,
    category,
    minExperience,
    ordering,
    appliedSearch,
    appliedLocation,
    coordinates,
    radius,
  ]);

  // Search
  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setAppliedSearch(search.trim());
    setAppliedLocation(location.trim());
  };

  // Current location
  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Your browser does not support location access.");
      return;
    }

    setLocationLoading(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });

        setPage(1);
        setLocationLoading(false);
      },
      () => {
        setError(
          "Unable to access your location. Check browser permissions."
        );
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  // Clear filters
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
    setPage(1);
  };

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
              className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-border px-4 py-3 text-sm font-semibold text-charcoal transition hover:border-charcoal hover:bg-input sm:self-center"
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
            <label className="mb-2 block text-sm font-semibold text-charcoal">
              Search technicians
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by technician name..."
                  className="h-12 w-full rounded-lg border border-border bg-input pl-11 pr-4 text-sm outline-none transition focus:border-charcoal"
                />
              </div>

              <button
                type="submit"
                className="h-12 rounded-lg bg-charcoal px-8 text-sm font-semibold text-white transition hover:bg-charcoal/90"
              >
                Search
              </button>
            </div>
          </form>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Category */}
            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">
                Service category
              </label>

              <div className="relative">
                <select
                  value={category}
                  onChange={(event) => {
                    setCategory(event.target.value);
                    setPage(1);
                  }}
                  className="h-12 w-full appearance-none rounded-lg border border-border bg-input px-4 pr-10 text-sm text-charcoal outline-none focus:border-charcoal"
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
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"
                />
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">
                Location
              </label>

              <div className="relative">
                <MapPin
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                />

                <input
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="Enter area or city"
                  className="h-12 w-full rounded-lg border border-border bg-input pl-11 pr-4 text-sm outline-none focus:border-charcoal"
                />
              </div>
            </div>

            {/* Experience */}
            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">
                Minimum experience
              </label>

              <div className="relative">
                <select
                  value={minExperience}
                  onChange={(event) => {
                    setMinExperience(event.target.value);
                    setPage(1);
                  }}
                  className="h-12 w-full appearance-none rounded-lg border border-border bg-input px-4 pr-10 text-sm text-charcoal outline-none focus:border-charcoal"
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
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"
                />
              </div>
            </div>

            {/* Sorting */}
            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">
                Sort by
              </label>

              <div className="relative">
                <SlidersHorizontal
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                />

                <select
                  value={ordering}
                  onChange={(event) => {
                    setOrdering(event.target.value);
                    setPage(1);
                  }}
                  className="h-12 w-full appearance-none rounded-lg border border-border bg-input pl-11 pr-10 text-sm text-charcoal outline-none focus:border-charcoal"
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
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"
                />
              </div>
            </div>
          </div>

          {/* Location and clear filters */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            <button
              type="button"
              onClick={useCurrentLocation}
              disabled={locationLoading}
              className="inline-flex items-center gap-2 text-sm font-semibold text-charcoal transition hover:text-muted disabled:opacity-50"
            >
              <LocateFixed size={17} />
              {locationLoading
                ? "Getting location..."
                : "Use my current location"}
            </button>

            {coordinates && (
              <div className="flex items-center gap-3">
                <label
                  htmlFor="radius"
                  className="text-sm font-medium text-charcoal"
                >
                  Search radius
                </label>

                <select
                  id="radius"
                  value={radius}
                  onChange={(event) => {
                    setRadius(event.target.value);
                    setPage(1);
                  }}
                  className="h-10 rounded-lg border border-border bg-input px-3 text-sm text-charcoal outline-none focus:border-charcoal"
                >
                  <option value="5">5 km</option>
                  <option value="10">10 km</option>
                  <option value="25">25 km</option>
                  <option value="50">50 km</option>
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-medium text-muted underline underline-offset-4 hover:text-charcoal"
            >
              Clear filters
            </button>
          </div>
        </div>

        {/* Results heading */}
        <div className="mt-10 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm text-muted">Available professionals</p>

            <h2 className="display-font mt-1 text-3xl font-bold text-charcoal">
              Explore technicians
            </h2>
          </div>

          <p className="text-sm text-muted">
            {pagination.count} professionals found
          </p>
        </div>

        {/* Results */}
        <div className="mt-6">
          {loading ? (
            <div className="rounded-xl border border-border bg-surface p-12 text-center text-muted">
              Loading technicians...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-surface p-8 text-center text-red-600">
              {error}
            </div>
          ) : technicians.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface px-6 py-16 text-center">
              <h3 className="display-font text-2xl font-bold text-charcoal">
                No technicians found
              </h3>

              <p className="mt-2 text-sm text-muted">
                Try changing your search or filters.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 rounded-lg bg-charcoal px-6 py-3 text-sm font-semibold text-white transition hover:bg-charcoal/90"
              >
                Clear all filters
              </button>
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
                    className="block flex-1"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand text-lg font-bold text-charcoal">
                        {technician.profile_photo ? (
                          <img
                            src={technician.profile_photo}
                            alt={technician.name}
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
                        <MapPin size={14} />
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
                    className="mt-5 w-full rounded-lg bg-charcoal px-5 py-3 text-sm font-semibold text-white transition hover:bg-charcoal/90"
                  >
                    Book Now
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {!loading && pagination.count > 0 && (
          <div className="mt-8 flex items-center justify-between">
            <button
              type="button"
              disabled={!pagination.previous}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-border bg-surface px-5 py-3 text-sm font-semibold text-charcoal disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-muted">Page {page}</span>

            <button
              type="button"
              disabled={!pagination.next}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-border bg-surface px-5 py-3 text-sm font-semibold text-charcoal disabled:cursor-not-allowed disabled:opacity-40"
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
