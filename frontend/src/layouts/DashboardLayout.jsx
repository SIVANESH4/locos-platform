
import { useCallback, useEffect, useState } from "react";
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
  Bell,
  CheckCheck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [markingReadId, setMarkingReadId] = useState(null);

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

  const fetchNotifications = useCallback(async () => {
    try {
      setNotificationsLoading(true);

      const response = await api.get("/notifications/");

      setNotifications(response.data.results ?? response.data);
    } catch (error) {
      console.error("Unable to load notifications:", error);
    } finally {
      setNotificationsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length;

  const handleNotificationClick = async (notification) => {
    if (notification.is_read) {
      setNotificationsOpen(false);
    } else {
      try {
        setMarkingReadId(notification.id);

        await api.patch(
          `/notifications/${notification.id}/read/`
        );

        setNotifications((prev) =>
          prev.map((item) =>
            item.id === notification.id
              ? { ...item, is_read: true }
              : item
          )
        );
      } catch (error) {
        console.error("Unable to mark notification as read:", error);
      } finally {
        setMarkingReadId(null);
        setNotificationsOpen(false);
      }
    }

    const destination = isCustomer
      ? "/customer/bookings"
      : notification.notification_type === "BOOKING_CREATED"
        ? "/technician/requests"
        : "/technician/jobs";

    navigate(destination);
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const handleToggleNotifications = () => {
    const nextState = !notificationsOpen;

    setNotificationsOpen(nextState);

    if (nextState) {
      fetchNotifications();
    }
  };

  const formatNotificationDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="h-screen overflow-hidden bg-input text-charcoal">
      {/* Mobile header */}
      <header className="fixed inset-x-0 top-0 z-30 flex h-[65px] items-center justify-between border-b border-border bg-white px-5 lg:hidden">
        <span className="display-font text-2xl font-bold tracking-wide">
          LOCOS<span className="text-brand">.</span>
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleNotifications}
            aria-label="Notifications"
            className="relative rounded-lg p-2 transition hover:bg-input"
          >
            <Bell size={21} />

            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-charcoal">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle navigation"
            className="rounded-lg p-2 hover:bg-input"
          >
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-64 flex-col overflow-hidden border-r border-border bg-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Brand */}
        <div className="flex shrink-0 items-center justify-between border-b border-border px-7 py-7">
          <div>
            <span className="display-font text-3xl font-bold tracking-wide">
              LOCOS<span className="text-brand">.</span>
            </span>

            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[2px] text-muted">
              {isCustomer ? "Customer Portal" : "Technician Portal"}
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggleNotifications}
            aria-label="Notifications"
            className="relative hidden rounded-lg p-2 transition hover:bg-input lg:block"
          >
            <Bell size={21} />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-charcoal">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>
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

      {/* Notification dropdown */}
      {notificationsOpen && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            onClick={() => setNotificationsOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <section className="fixed right-4 top-[72px] z-50 flex max-h-[min(75vh,560px)] w-[calc(100%-2rem)] max-w-[390px] flex-col overflow-hidden rounded-xl border border-border bg-white shadow-xl lg:right-8 lg:top-20">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <h2 className="font-semibold text-charcoal">
                  Notifications
                </h2>
                <p className="mt-1 text-xs text-muted">
                  {unreadCount} unread notifications
                </p>
              </div>

              <button
                type="button"
                onClick={() => setNotificationsOpen(false)}
                aria-label="Close notifications"
                className="rounded-lg p-2 text-muted hover:bg-input"
              >
                <X size={18} />
              </button>
            </div>

            <div className="overflow-y-auto">
              {notificationsLoading && notifications.length === 0 ? (
                <p className="p-8 text-center text-sm text-muted">
                  Loading notifications...
                </p>
              ) : notifications.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <Bell size={28} className="mx-auto text-muted" />
                  <p className="mt-3 text-sm font-semibold text-charcoal">
                    You're all caught up!
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    New notifications will appear here.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() => handleNotificationClick(notification)}
                    disabled={markingReadId === notification.id}
                    className={`flex w-full gap-3 border-b border-border px-5 py-4 text-left transition hover:bg-input disabled:opacity-60 ${
                      notification.is_read ? "bg-white" : "bg-[#F7F8F4]"
                    }`}
                  >
                    <span
                      className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                        notification.is_read ? "bg-gray-300" : "bg-[#D9E83F]"
                      }`}
                    />

                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-charcoal">
                          {notification.title}
                        </span>

                        {!notification.is_read && (
                          <span className="shrink-0 text-[10px] font-semibold uppercase text-muted">
                            New
                          </span>
                        )}
                      </span>

                      <span className="mt-1 block text-xs leading-5 text-muted">
                        {notification.message}
                      </span>

                      <span className="mt-2 block text-[10px] text-muted">
                        {formatNotificationDate(notification.created_at)}
                      </span>
                    </span>
                  </button>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-border px-5 py-3">
              <button
                type="button"
                onClick={fetchNotifications}
                disabled={notificationsLoading}
                className="text-xs font-semibold text-muted hover:text-charcoal disabled:opacity-50"
              >
                Refresh
              </button>

              <span className="inline-flex items-center gap-1.5 text-[10px] text-muted">
                <CheckCheck size={14} />
                In-app notifications
              </span>
            </div>
          </section>
        </>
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
