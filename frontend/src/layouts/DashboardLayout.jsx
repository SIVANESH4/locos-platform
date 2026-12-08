
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  ClipboardList,
  BriefcaseBusiness,
  UserRound,
  Menu,
  X,
  LogOut,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isCustomer = user?.role === "CUSTOMER";

  const navigation = isCustomer
    ? [
        { label: "Overview", path: "/customer/dashboard", icon: LayoutDashboard },
        { label: "Find Technicians", path: "/technicians", icon: Search },
        { label: "My Bookings", path: "/customer/bookings", icon: ClipboardList },
        { label: "My Profile", path: "/customer/profile", icon: UserRound },
      ]
    : [
        { label: "Overview", path: "/technician/dashboard", icon: LayoutDashboard },
        { label: "Service Requests", path: "/technician/requests", icon: ClipboardList },
        { label: "My Jobs", path: "/technician/jobs", icon: BriefcaseBusiness },
        { label: "My Profile", path: "/technician/profile", icon: UserRound },
      ];

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="h-screen overflow-hidden bg-input text-charcoal">
      {/* Mobile header */}
      <header className="fixed inset-x-0 top-0 z-30 flex h-[65px] items-center justify-between border-b border-border bg-white px-5 lg:hidden">
        <span className="display-font text-2xl font-bold tracking-wide">
          LOCOS<span className="text-brand">.</span>
        </span>

        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle navigation"
          className="rounded-lg p-2 hover:bg-input"
        >
          {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-64 flex-col overflow-hidden border-r border-border bg-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Brand */}
        <div className="shrink-0 border-b border-border px-7 py-7">
          <span className="display-font text-3xl font-bold tracking-wide">
            LOCOS<span className="text-brand">.</span>
          </span>

          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[2px] text-muted">
            {isCustomer ? "Customer Portal" : "Technician Portal"}
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-hidden px-4 py-6">
          <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[1.5px] text-muted">
            Workspace
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-brand text-charcoal"
                      : "text-muted hover:bg-input hover:text-charcoal"
                  }`
                }
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* User and logout */}
        <div className="shrink-0 border-t border-border p-4">
          <div className="mb-4 px-2">
            <p className="truncate text-sm font-semibold">
              {user?.first_name || "Welcome"}
            </p>
            <p className="mt-1 truncate text-xs text-muted">
              {user?.email}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-muted transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
        />
      )}

      {/* Main content */}
      <main className="h-screen overflow-y-auto overflow-x-hidden pt-[65px] lg:ml-64 lg:pt-0">
        <div className="mx-auto min-h-full w-full max-w-[1600px] p-5 sm:p-8 lg:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default DashboardLayout;
