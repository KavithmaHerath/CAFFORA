
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  Coffee,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "../styles/Auth.css";

// Redirect users to the correct dashboard based on their role.
function getDashboardPath(role) {
  const paths = {
    customer: "/dashboard",
    admin: "/admin",
    barista: "/barista",
    cashier: "/cashier",
  };

  return paths[role] || "/";
}

function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Redirect users who are already logged in.
  if (user) {
    return (
      <Navigate
        to={getDashboardPath(user.role)}
        replace
      />
    );
  }

  // Update form values.
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  }

  // Submit login details.
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      const loggedInUser = await login(formData);

      navigate(getDashboardPath(loggedInUser.role), {
        replace: true,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your email and password."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-layout">

        {/* Left image and brand section */}
        <div className="auth-visual auth-login-visual">
          <div className="auth-visual-overlay">
            <Link to="/" className="auth-brand">
              <Coffee size={27} />
              <span>
                CAFFORA
              </span>
            </Link>

            <div className="auth-visual-content">
              <span className="auth-eyebrow">
                YOUR DAILY COFFEE MOMENT
              </span>

              <h1>
                Good coffee.
                <br />
                Good moments.
              </h1>

              <p>
                Your favourite coffee, familiar flavours,
                and a little moment of comfort. Welcome
                back to CAFFORA.
              </p>
            </div>

            <p className="auth-image-footer">
              A little coffee, a lot of comfort.
            </p>
          </div>
        </div>

        {/* Login form section */}
        <div className="auth-form-panel">
          <div className="auth-form-content">

            <div className="auth-mobile-brand">
              <Coffee size={25} />
              <span>
                CAFFORA
              </span>
            </div>

            <span className="auth-eyebrow">
              WELCOME BACK
            </span>

            <h2>Sign in to your account</h2>

            <p className="auth-description">
              Enter your details to continue to CAFFORA.
            </p>

            {/* Display login errors */}
            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">

              {/* Email field */}
              <div className="auth-field">
                <label htmlFor="email">
                  Email Address
                </label>

                <div className="auth-input-wrapper">
                  <Mail size={18} />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {/* Password field */}
              <div className="auth-field">
                <div className="auth-label-row">
                  <label htmlFor="password">
                    Password
                  </label>

                  <Link
                    to="/forgot-password"
                    className="auth-forgot-link"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="auth-input-wrapper">
                  <LockKeyhole size={18} />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* Login button */}
              <button
                type="submit"
                className="auth-submit-button"
                disabled={submitting}
              >
                {submitting ? "Signing in..." : "Sign In"}
                {!submitting && <ArrowRight size={18} />}
              </button>
            </form>

            <p className="auth-switch-text">
              Don't have an account?
              <Link to="/register"> Create an account</Link>
            </p>

            <Link to="/" className="auth-back-link">
              Back to CAFFORA
            </Link>

          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;
