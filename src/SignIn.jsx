import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { supabase } from "./supabase";
import "./SignIn.css";

function getSignInErrorMessage(signInError) {
    const message = String(signInError?.message || "").trim();
    const authMessage = message.toLowerCase();
    const authCode = String(signInError?.code || "").toLowerCase();

    if (
        authMessage.includes("supabase is not configured") ||
        authMessage.includes("environment variables are missing") ||
        authMessage.includes("not configured correctly")
    ) {
        return "Authentication is not configured on this deployment. In Vercel, set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY for the correct environment, then redeploy.";
    }

    if (
        authMessage.includes("configured vite_supabase_url") ||
        authMessage.includes("configured v_supabase_url")
    ) {
        return "The Supabase URL configured in Vercel is invalid. Use your Supabase project's HTTPS URL, then redeploy.";
    }

    if (
        authMessage === "load failed" ||
        authMessage.includes("failed to fetch") ||
        authMessage.includes("network request failed") ||
        authMessage.includes("networkerror")
    ) {
        return "AI MockHR could not reach Supabase. Check the Vercel Supabase environment variables and make sure the Supabase project is active, then redeploy.";
    }

    if (
        authMessage.includes("email not confirmed") ||
        authCode.includes("email_not_confirmed")
    ) {
        return "Your email is not confirmed yet. Please check your inbox and spam folder for the confirmation email.";
    }

    if (
        authMessage.includes("too many requests") ||
        authMessage.includes("rate limit")
    ) {
        return "Too many sign-in attempts. Please wait a few minutes and try again.";
    }

    if (
        authCode.includes("invalid_credentials") ||
        authMessage.includes("invalid login credentials")
    ) {
        return "Supabase rejected these credentials. If this account was created recently, confirm the email first. Otherwise use Forgot password to set a new password.";
    }

    return message || "Supabase could not sign you in. Please try again.";
}

function SignIn({ onLogin, onBack, onSignUp, initialError = "" }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState(initialError);
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const [resetting, setResetting] = useState(false);

    useEffect(() => {
        if (initialError) {
            setError(initialError);
        }
    }, [initialError]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const cleanEmail = email.trim().toLowerCase();

        if (!cleanEmail || !password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            const { data, error: signInError } =
                await supabase.auth.signInWithPassword({
                    email: cleanEmail,
                    password,
                });

            if (signInError) {
                console.error("Supabase sign-in error:", signInError);
                setError(getSignInErrorMessage(signInError));
                return;
            }

            if (data.user) {
                onLogin(data.user);
            } else {
                setError("Supabase did not return a user session. Please try again.");
            }
        } catch (err) {
            console.error("Sign in error:", err);
            setError(getSignInErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPassword = async () => {
        setError("");
        setSuccess("");

        const cleanEmail = email.trim().toLowerCase();

        if (!cleanEmail) {
            setError("Enter your email address first.");
            return;
        }

        try {
            setResetting(true);

            const { error: resetError } =
                await supabase.auth.resetPasswordForEmail(cleanEmail, {
                    redirectTo: window.location.origin,
                });

            if (resetError) {
                console.error("Password reset error:", resetError);
                setError(getSignInErrorMessage(resetError));
                return;
            }

            setSuccess(
                "If an account exists for that email, a password reset link has been sent. Check your inbox and spam folder."
            );
        } catch (err) {
            console.error("Password reset error:", err);
            setError(getSignInErrorMessage(err));
        } finally {
            setResetting(false);
        }
    };

    return (
        <div className="auth-page">
            <motion.div
                className="auth-card"
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6 }}
            >
                <button className="auth-back" onClick={onBack}>
                    ← Back
                </button>

                <div className="auth-logo">
                    AI<span>MockHR</span>
                </div>

                <h1>Welcome Back 👋</h1>

                <p className="auth-subtitle">
                    Sign in to continue your interview journey.
                </p>

                {error && (
                    <motion.div
                        className="auth-error"
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        {error}
                    </motion.div>
                )}

                {success && (
                    <motion.div
                        className="auth-success"
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        {success}
                    </motion.div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="auth-input-group">
                        <label>Email</label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setError("");
                            }}
                        />
                    </div>

                    <div className="auth-input-group">
                        <label>Password</label>

                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                setError("");
                            }}
                        />
                    </div>

                    <div className="forgot-password">
                        <button
                            type="button"
                            onClick={handleForgotPassword}
                            disabled={resetting}
                        >
                            {resetting ? "Sending..." : "Forgot password?"}
                        </button>
                    </div>

                    <motion.button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                        whileHover={{
                            scale: loading ? 1 : 1.02,
                        }}
                        whileTap={{
                            scale: loading ? 1 : 0.97,
                        }}
                    >
                        {loading ? "Signing In..." : "Sign In →"}
                    </motion.button>
                </form>

                <p className="auth-switch">
                    Don't have an account?{" "}
                    <button onClick={onSignUp}>
                        Sign Up
                    </button>
                </p>
            </motion.div>
        </div>
    );
}

export default SignIn;
