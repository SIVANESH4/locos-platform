
import { Link } from "react-router-dom";
import {
  ClipboardList,
  BriefcaseBusiness,
  UserRound,
  ArrowUpRight,
  Wrench,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function TechnicianDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <section>
        <p className="text-xs font-semibold uppercase tracking-[2px] text-muted">
          Technician workspace
        </p>

        <h1 className="display-font mt-2 text-4xl font-semibold text-charcoal sm:text-5xl">
          Welcome back, {user?.first_name || "there"}.
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
          Manage incoming service requests, organize your jobs,
          and keep your professional profile up to date.
        </p>
      </section>

      {/* Main banner */}
      <section className="relative overflow-hidden rounded-2xl bg-charcoal p-6 text-white sm:p-9">
        <div className="relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-brand">
            <Wrench size={13} />
            Professional workspace
          </span>

          <h2 className="display-font mt-5 text-4xl font-semibold leading-tight sm:text-5xl">
            Your next opportunity starts here.
          </h2>

          <p className="mt-3 text-sm leading-6 text-white/65">
            Stay on top of customer requests and deliver reliable
            services to your local community.
          </p>

          <Link
            to="/technician/requests"
            className="mt-7 inline-flex items-center gap-3 rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-charcoal transition-colors hover:bg-white"
          >
            View service requests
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
            Quick access to your professional activities.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            to="/technician/requests"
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
              Service requests
            </h3>

            <p className="mt-2 text-sm leading-6 text-muted">
              Review incoming customer requests and manage decisions.
            </p>
          </Link>

          <Link
            to="/technician/jobs"
            className="group rounded-xl border border-border bg-white p-6 transition-all hover:border-charcoal"
          >
            <div className="flex items-center justify-between">
              <BriefcaseBusiness size={22} className="text-charcoal" />

              <ArrowUpRight
                size={19}
                className="text-muted transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </div>

            <h3 className="mt-6 font-semibold text-charcoal">
              My jobs
            </h3>

            <p className="mt-2 text-sm leading-6 text-muted">
              Track accepted jobs and manage ongoing work.
            </p>
          </Link>
        </div>
      </section>

      {/* Activity section */}
      <section className="rounded-xl border border-border bg-white p-6 sm:p-8">
        <h2 className="display-font text-2xl font-semibold text-charcoal">
          Recent activity
        </h2>

        <p className="mt-1 text-sm text-muted">
          Your latest requests and job updates will appear here.
        </p>

        <div className="mt-7 border-t border-border py-10 text-center">
          <UserRound size={30} className="mx-auto text-muted" />

          <p className="mt-4 text-sm font-semibold text-charcoal">
            No recent activity yet
          </p>

          <p className="mt-2 text-xs text-muted">
            Customer requests and job updates will appear here.
          </p>
        </div>
      </section>
    </div>
  );
}

export default TechnicianDashboard;
