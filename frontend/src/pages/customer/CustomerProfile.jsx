
import { useState } from "react";
import { Save, UserRound, Mail, ShieldCheck } from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function CustomerProfile() {
  const { user, setUser } = useAuth();

  const [form, setForm] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
  });

  const [saving, setSaving] = useState(false);

  const initials = `${user?.first_name?.[0] || ""}${user?.last_name?.[0] || ""}`.toUpperCase();

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      const response = await api.patch("/auth/me/", form);
      setUser(response.data);
      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
        "Unable to update your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "h-12 w-full rounded-lg border border-border bg-white px-4 text-sm text-charcoal outline-none transition focus:border-charcoal";

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Page heading */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          Account settings
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-charcoal sm:text-4xl">
          My Profile<span className="text-brand">.</span>
        </h1>
        <p className="mt-2 text-sm text-muted">
          Manage your personal information and account details.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile overview */}
        <section className="rounded-xl border border-border bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-brand text-2xl font-bold text-charcoal">
              {initials || <UserRound size={32} />}
            </div>

            <div className="min-w-0">
              <h2 className="text-xl font-bold text-charcoal">
                {[user?.first_name, user?.last_name].filter(Boolean).join(" ") || "Your profile"}
              </h2>
              <p className="mt-1 break-all text-sm text-muted">
                {user?.email}
              </p>
              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#F7F8F4] px-3 py-1.5 text-xs font-semibold text-charcoal">
                <UserRound size={14} />
                Customer account
              </div>
            </div>
          </div>
        </section>

        {/* Personal information */}
        <section className="rounded-xl border border-border bg-white p-6 sm:p-8">
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand">
              <UserRound size={19} className="text-charcoal" />
            </div>
            <div>
              <h2 className="font-semibold text-charcoal">
                Personal Information
              </h2>
              <p className="mt-1 text-xs text-muted">
                Your basic personal details.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">
                First Name
              </label>
              <input
                name="first_name"
                value={form.first_name}
                onChange={handleChange}
                className={inputClass}
                placeholder="Enter first name"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">
                Last Name
              </label>
              <input
                name="last_name"
                value={form.last_name}
                onChange={handleChange}
                className={inputClass}
                placeholder="Enter last name"
                required
              />
            </div>
          </div>
        </section>

        {/* Account information */}
        <section className="rounded-xl border border-border bg-white p-6 sm:p-8">
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand">
              <ShieldCheck size={19} className="text-charcoal" />
            </div>
            <div>
              <h2 className="font-semibold text-charcoal">
                Account Information
              </h2>
              <p className="mt-1 text-xs text-muted">
                Your registered account details.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="email"
                  value={user?.email || ""}
                  readOnly
                  className={`${inputClass} cursor-not-allowed bg-[#F7F8F4] pl-11 text-muted`}
                />
              </div>
              <p className="mt-2 text-xs text-muted">
                Your registered email address cannot be changed here.
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-border bg-[#F7F8F4] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-charcoal">
                  Email verification
                </p>
                <p className="mt-1 text-xs text-muted">
                  {user?.is_verified
                    ? "Your email address has been verified."
                    : "Your email address is not verified yet."}
                </p>
              </div>

              <span
                className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                  user?.is_verified
                    ? "bg-[#E8F4E8] text-[#286B35]"
                    : "bg-[#FFF3DB] text-[#95630D]"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {user?.is_verified ? "Verified" : "Not verified"}
              </span>
            </div>
          </div>
        </section>

        {/* Save changes */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-charcoal px-7 text-sm font-semibold text-white transition hover:bg-[#35413E] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
