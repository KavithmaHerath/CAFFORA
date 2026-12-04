
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  Coffee,
  User,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "../styles/Auth.css";

function Register() {
  const { register, user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Redirect users who are already logged in.
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  // Format phone number as +94 71 234 5678.
  function formatPhoneNumber(value) {
    // Keep only numbers.
    let digits = value.replace(/\D/g, "");

    // Remove Sri Lankan country code if entered.
    if (digits.startsWith("94")) {
      digits = digits.slice(2);
    }

    // Remove the leading zero from local numbers.
    if (digits.startsWith("0")) {
      digits = digits.slice(1);
    }

    // Allow only 9 digits after the country code.
    digits = digits.slice(0, 9);

    // Format the number.
    if (digits.length <= 2) {
      return `+94 ${digits}`;
    }

    if (digits.length <= 5) {
      return `+94 ${digits.slice(0, 2)} ${digits.slice(2)}`;
    }

    return `+94 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`;
  }

  // Update form values.
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]:
        name === "phone"
          ? formatPhoneNumber(value)
          : value,
    }));
  }

  // Create a new customer account.
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    // Validate Sri Lankan mobile number.
    const phoneDigits = formData.phone.replace(/\D/g, "");

    if (!/^94[0-9]{9}$/.test(phoneDigits)) {
      setError(
        "Please enter a valid Sri Lankan phone number."
      );
      return;
    }

    setSubmitting(true);

    try {
      await register(formData);

      navigate("/dashboard", {
        replace: true,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-layout">

        {/* Left image and brand section */}
        <div className="auth-visual auth-register-visual">
          <div className="auth-visual-overlay">
            <Link to="/" className="auth-brand">
              <Coffee size={27} />
              <span>
                CAFFORA
              </span>
            </Link>

            <div className="auth-visual-content">
              <span className="auth-eyebrow">
                A PLACE FOR COFFEE LOVERS
              </span>

              <h1>
                Your coffee
                <br />
                story starts here.
              </h1>

              <p>
                Create your CAFFORA account and enjoy
                a simple way to discover your favourite
                drinks and place your orders.
              </p>
            </div>

            <p className="auth-image-footer">
              Freshly made, just for your moment.
            </p>
          </div>
        </div>

        {/* Registration form section */}
        <div className="auth-form-panel">
          <div className="auth-form-content">

            <div className="auth-mobile-brand">
              <Coffee size={25} />
              <span>
                CAFFORA
              </span>
            </div>

            <span className="auth-eyebrow">
              JOIN CAFFORA
            </span>

            <h2>Create your account</h2>

            <p className="auth-description">
              Sign up to become part of the CAFFORA community.
            </p>

            {/* Display registration errors */}
            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">

              {/* Full name field */}
              <div className="auth-field">
                <label htmlFor="fullName">
                  Full Name
                </label>

                <div className="auth-input-wrapper">
                  <User size={18} />

                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    minLength={2}
                    maxLength={120}
                    required
                  />
                </div>
              </div>

              {/* Email field */}
              <div className="auth-field">
                <label htmlFor="registerEmail">
                  Email Address
                </label>

                <div className="auth-input-wrapper">
                  <Mail size={18} />

                  <input
                    id="registerEmail"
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

              {/* Sri Lankan phone number field */}
              <div className="auth-field">
                <label htmlFor="phone">
                  Phone Number
                </label>

                <div className="auth-input-wrapper">
                  <Phone size={18} />

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+94 71 234 5678"
                    autoComplete="tel"
                    maxLength={16}
                    required
                  />
                </div>

                <span className="auth-field-hint">
                  Enter a Sri Lankan mobile number (9 digits after +94).
                </span>
              </div>

              {/* Password field */}
              <div className="auth-field">
                <label htmlFor="registerPassword">
                  Password
                </label>

                <div className="auth-input-wrapper">
                  <LockKeyhole size={18} />

                  <input
                    id="registerPassword"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    minLength={8}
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

                <span className="auth-field-hint">
                  Password must contain at least 8 characters.
                </span>
              </div>

              {/* Register button */}
              <button
                type="submit"
                className="auth-submit-button"
                disabled={submitting}
              >
                {submitting ? "Creating account..." : "Create Account"}
                {!submitting && <ArrowRight size={18} />}
              </button>
            </form>

            <p className="auth-switch-text">
              Already have an account?
              <Link to="/login"> Sign in</Link>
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

export default Register;
