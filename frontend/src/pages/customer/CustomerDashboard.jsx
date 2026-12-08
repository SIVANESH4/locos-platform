
import { Link } from "react-router-dom";
import {
  Search,
  ClipboardList,
  ArrowUpRight,
  MapPin,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function CustomerDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <section>
        <p className="text-xs font-semibold uppercase tracking-[2px] text-muted">
          Customer workspace
        </p>

        <h1 className="display-font mt-2 text-4xl font-semibold text-charcoal sm:text-5xl">
          Welcome back, {user?.first_name || "there"}.
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
          Find reliable local professionals and manage your service
          requests from one place.
        </p>
      </section>

      {/* Find technicians banner */}
      <section className="relative overflow-hidden rounded-2xl bg-charcoal p-6 text-white sm:p-9">
        <div className="relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-brand">
            <MapPin size={13} />
            Local services, made simple
          </span>

          <h2 className="display-font mt-5 text-4xl font-semibold leading-tight sm:text-5xl">
            What needs fixing today?
          </h2>

          <p className="mt-3 text-sm leading-6 text-white/65">
            Explore professionals in your area and find the right
            person for your next job.
          </p>

          <Link
            to="/technicians"
            className="mt-7 inline-flex items-center gap-3 rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-charcoal transition-colors hover:bg-white"
          >
            Find a technician
            <ArrowUpRight size={18} />
          </Link>
        </div>

        <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full border-[45px] border-white/[0.04]" />
      </section>

      {/* Quick actions */}
      <section>
        <div className="mb-5">
          <h2 className="display-font text-3xl font-semibold text-charcoal">
            Your workspace
          </h2>
          <p className="mt-1 text-sm text-muted">
            Quick access to your services and activity.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            to="/technicians"
            className="group rounded-xl border border-border bg-white p-6 transition-all hover:border-charcoal"
          >
            <div className="flex items-center justify-between">
              <Search size={22} className="text-charcoal" />
              <ArrowUpRight
                size={19}
                className="text-muted transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </div>

            <h3 className="mt-6 font-semibold text-charcoal">
              Explore technicians
            </h3>

            <p className="mt-2 text-sm leading-6 text-muted">
              Browse professionals by service category and location.
            </p>
          </Link>

          <Link
            to="/customer/bookings"
            className="group rounded-xl border border-border bg-white p-6 transition-all hover:border-charcoal"
          >
            <div className="flex items-center justify-between">
              <ClipboardList size={22} className="text-charcoal" />
              <ArrowUpRight
                size={19}
                className="text-muted transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </div>

            <h3 className="mt-6 font-semibold text-charcoal">
              My bookings
            </h3>

            <p className="mt-2 text-sm leading-6 text-muted">
              Keep track of your service requests and scheduled jobs.
            </p>
          </Link>
        </div>
      </section>

      {/* Recent activity */}
      <section className="rounded-xl border border-border bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="display-font text-2xl font-semibold text-charcoal">
              Recent activity
            </h2>
            <p className="mt-1 text-sm text-muted">
              Your latest service activity will appear here.
            </p>
          </div>
        </div>

        <div className="mt-7 border-t border-border py-10 text-center">
          <ClipboardList
            size={30}
            className="mx-auto text-muted"
          />

          <p className="mt-4 text-sm font-semibold text-charcoal">
            No recent activity yet
          </p>

          <p className="mt-2 text-xs text-muted">
            Your booking activity will appear here once you get started.
          </p>
        </div>
      </section>
    </div>
  );
}

export default CustomerDashboard;
