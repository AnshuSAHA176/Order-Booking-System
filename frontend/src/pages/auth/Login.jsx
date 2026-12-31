import { useState } from "react";
import { useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },

    validate: (values) => {
      const errors = {};

      if (!values.email.trim()) {
        errors.email = "Email is required.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
        errors.email = "Enter a valid email address.";
      }

      if (!values.password) {
        errors.password = "Password is required.";
      } else if (values.password.length < 8) {
        errors.password = "Password must be at least 8 characters.";
      }

      return errors;
    },

    onSubmit: async (values) => {
      formik.setStatus(undefined);
      setIsLoading(true);

      try {
        const userData = await login(values.email.trim(), values.password);

        // Redirect based on user role
        const dashboardRoutes = {
          admin: "/boss/dashboard",
          waiter: "/waiter/dashboard",
          kitchen: "/kitchen/dashboard",
        };

        const dashboardPath = dashboardRoutes[userData.role];

        if (!dashboardPath) {
          throw new Error("Your account does not have a valid dashboard role.");
        }

        navigate(dashboardPath, { replace: true });
      } catch (error) {
        console.error("Login Error:", error);

        const message =
          error.response?.data?.message ||
          error.message ||
          "Unable to login. Please try again.";

        formik.setStatus({ apiError: message });
      } finally {
        setIsLoading(false);
      }
    },
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F7F3] px-5 py-10">
      <div className="w-full max-w-md rounded-2xl border border-stone-100 bg-white p-6 shadow-xl sm:p-8">
        {/* Brand */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#EA580C]">
            Foodland
          </h1>

          <h2 className="mt-5 text-xl font-bold text-stone-800">
            Welcome Back
          </h2>

          <p className="mt-2 text-sm text-stone-500">
            Sign in to access your dashboard.
          </p>
        </div>

        {/* Login Form */}
        <form className="space-y-5" onSubmit={formik.handleSubmit}>
          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-stone-700"
            >
              Email Address
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-stone-200 bg-[#FFFCF8] px-3.5 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
              <Mail size={18} className="text-stone-400" />

              <input
                name="email"
                id="email"
                type="email"
                value={formik.values.email}
                onChange={(e) => {
                  formik.handleChange(e);
                  formik.setStatus(undefined);
                }}
                onBlur={formik.handleBlur}
                placeholder="Enter your email"
                autoComplete="username"
                className="h-12 w-full bg-transparent text-sm text-stone-800 outline-none placeholder:text-stone-400"
              />
            </div>
            {formik.touched.email && formik.errors.email && (
              <p className="mt-1.5 text-xs font-medium text-red-500">
                {formik.errors.email}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-stone-700"
            >
              Password
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-stone-200 bg-[#FFFCF8] px-3.5 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
              <LockKeyhole size={18} className="text-stone-400" />

              <input
                name="password"
                id="password"
                type={showPassword ? "text" : "password"}
                value={formik.values.password}
                onChange={(e) => {
                  formik.handleChange(e);
                  formik.setStatus(undefined);
                }}
                onBlur={formik.handleBlur}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="h-12 w-full bg-transparent text-sm text-stone-800 outline-none placeholder:text-stone-400"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="text-stone-400 transition hover:text-stone-700"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
            {formik.touched.password && formik.errors.password && (
              <p className="mt-1.5 text-xs font-medium text-red-500">
                {formik.errors.password}
              </p>
            )}
          </div>
          {formik.status?.apiError && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-center text-xs font-medium text-red-600">
              Wrong email or password. Try again.
            </p>
          )}
          {/* Login Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F46C14] to-[#E85A0C] py-3.5 text-sm font-bold text-white shadow-md transition hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Signing In...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <p className="mt-7 text-center text-xs text-stone-400">
          Foodland Management Portal
        </p>
      </div>
    </div>
  );
}
