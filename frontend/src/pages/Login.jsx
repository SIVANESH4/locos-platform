
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowUpRight } from "lucide-react";
import toast from "react-hot-toast";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../layouts/AuthLayout";
import AuthHeader from "../layouts/AuthHeader";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import PageHeading from "../components/ui/PageHeading";

function Login() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submittingRef = useRef(false);

  const navigate = useNavigate();
  const { setUser } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const getErrorMessage = (data) => {
    if (!data) {
      return "Unable to connect to the server. Please try again.";
    }

    if (typeof data === "string") {
      return data;
    }

    if (data.detail) {
      return Array.isArray(data.detail)
        ? data.detail.join(" ")
        : String(data.detail);
    }

    return Object.values(data)
      .flat(Infinity)
      .filter((message) => typeof message === "string")
      .join(" ") || "Login failed. Please try again.";
  };

  const onSubmit = async (data) => {
    if (submittingRef.current) return;

    submittingRef.current = true;
    setLoading(true);

    let tokensStored = false;

    try {
      const response = await api.post("/auth/login/", {
        email: data.email.trim(),
        password: data.password,
      });

      const { access, refresh } = response.data || {};

      if (!access || !refresh) {
        throw new Error("Invalid login response from server.");
      }

      localStorage.setItem("access_token", access);
      localStorage.setItem("refresh_token", refresh);

      tokensStored = true;

      // Fetch authenticated user's profile.
      const userResponse = await api.get("/auth/me/");
      const authenticatedUser = userResponse.data;

      if (!authenticatedUser?.role) {
        throw new Error("Unable to identify your account role.");
      }

      const roleRoutes = {
        CUSTOMER: "/customer/dashboard",
        TECHNICIAN: "/technician/dashboard",
        ADMIN: "/admin/dashboard",
      };

      const destination = roleRoutes[authenticatedUser.role];

      if (!destination) {
        throw new Error("Your account has an unsupported role.");
      }

      // Update global authentication state.
      setUser(authenticatedUser);

      toast.success("Welcome back!");

      navigate(destination, { replace: true });
    } catch (error) {
      // Remove partially stored credentials if profile loading fails.
      if (tokensStored) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        setUser(null);
      }

      toast.error(
        error.response
          ? getErrorMessage(error.response.data)
          : error.message || "Login failed. Please try again."
      );
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthHeader label="ACCOUNT / LOGIN" />

      <div className="mb-7 sm:mb-9">
        <PageHeading subtitle="Welcome back. Enter your credentials to access your account.">
          Sign in<span className="text-brand">.</span>
        </PageHeading>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4 sm:space-y-5"
        noValidate
      >
        <Input
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          register={register("email", {
            required: "Email address is required.",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Please enter a valid email address.",
            },
          })}
          error={errors.email?.message}
        />

        <div>
          <div className="relative">
            <Input
              id="password"
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              register={register("password", {
                required: "Password is required.",
              })}
              error={errors.password?.message}
              className="pr-12"
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword((previous) => !previous)
              }
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
              aria-pressed={showPassword}
              className="absolute right-4 top-[42px] rounded text-muted hover:text-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal"
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <span
            title="Password recovery will be implemented later."
            className="cursor-not-allowed text-xs text-[#929B94]"
          >
            Forgot password?
          </span>
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="group flex items-center justify-between"
        >
          <span>
            {loading ? "Signing in..." : "Sign in to Locos"}
          </span>

          {!loading && (
            <ArrowUpRight
              size={19}
              className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          )}
        </Button>
      </form>

      <div className="my-6 h-px bg-[#E5E8E3] sm:my-8" />

      <p className="text-xs text-muted sm:text-sm">
        Don't have an account?{" "}
        <Link
          to="/register"
          className="font-semibold text-charcoal underline decoration-brand decoration-[3px] underline-offset-4 hover:decoration-charcoal"
        >
          Create account
        </Link>
      </p>

      <div className="mt-9 flex items-center justify-between text-[9px] font-medium uppercase tracking-[1px] text-[#A0A8A2] sm:mt-12 sm:text-[10px]">
        <span>© {new Date().getFullYear()} LOCOS</span>
        <span>Made for local connections</span>
      </div>
    </AuthLayout>
  );
}

export default Login;
