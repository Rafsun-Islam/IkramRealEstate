import logo from "../../assets/images/logo.png";
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { FaSignInAlt } from "react-icons/fa";

import { auth } from "../../lib/adminAuth";
import { useAuth } from "../../context/useAuth";
import "./AdminLogin.css";
import SEO from "../../components/SEO";
const AdminLogin = () => {
  const { isAdmin, authLoading, accessError } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    if (errorMessage) {
      setErrorMessage("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!auth || authLoading || isSubmitting) return;
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      await signInWithEmailAndPassword(
        auth,
        formData.email.trim(),
        formData.password,
      );
    } catch (error) {
      setErrorMessage(
        error.code === "auth/invalid-credential"
          ? "Check your email address and password."
          : "Unable to sign in. Please try again later.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SEO title="Admin Login" path="/admin/login" noindex />
      <section className="admin-login">
        <div className="admin-login__card">
          <div className="login-wordmark">
            <img src={logo} width="52" height="45" alt="" />
            Ikram Real Estate
          </div>
          <h1>Admin sign in</h1>

          <form className="admin-login__form" onSubmit={handleSubmit}>
            <div className="admin-form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="admin@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="password">Password</label>
              <div className="admin-password">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  aria-controls="password"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? (
                    <FiEyeOff aria-hidden="true" />
                  ) : (
                    <FiEye aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {(!auth || errorMessage || accessError) && (
              <div role="alert" className="admin-login__error">
                {!auth
                  ? "Sign-in is unavailable. Please contact the site owner."
                  : errorMessage || accessError}
              </div>
            )}

            <button
              type="submit"
              disabled={!auth || isSubmitting || authLoading}
            >
              {isSubmitting || authLoading ? (
                <span>Signing in...</span>
              ) : (
                <>
                  <FaSignInAlt aria-hidden="true" />
                  <span>Sign in</span>
                </>
              )}
            </button>
          </form>
        </div>
      </section>
    </>
  );
};

export default AdminLogin;
