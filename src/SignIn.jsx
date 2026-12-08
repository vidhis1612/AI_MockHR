import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { supabase } from "./supabase";
import { applySession, authRequest } from "./authApi";
import { getAuthRedirectUrl } from "./authRedirect";

import "./SignIn.css";

function getSignInErrorMessage(signInError) {
    const message = String(signInError?.message || "").trim();
    const authMessage = message.toLowerCase();
    const authCode = String(signInError?.code || "").toLowerCase();

    if (authMessage.includes("supabase is not configured") || authMessage.includes("environment variables are missing")) {
        return "Authentication is not configured on this deployment. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in Vercel, then redeploy.";
    }

    if (authMessage.includes("bad gateway") || authMessage.includes("gateway timeout") || authCode.includes("502") || authCode.includes("503") || authCode.includes("504") || authMessage.includes("failed to fetch") || authMessage.includes("load failed") || authMessage.includes("network") || authMessage.includes("fetch") || Number(signInError?.status) >= 500) {
        return "Could not connect to Supabase from this deployment. Check that the Supabase project is active, its URL is correct, and that your Vercel deployment has the current Supabase environment variables.";
    }

    if (authMessage.includes("email not confirmed") || authCode.includes("email_not_confirmed")) {
        return "Your email is not confirmed yet. Check your inbox and spam folder for the confirmation email.";
    }

    if (authMessage.includes("too many requests") || authMessage.includes("rate limit")) {
        return "Too many sign-in attempts. Please wait a few minutes and try again.";
    }

    if (authCode.includes("invalid_credentials") || authMessage.includes("invalid login credentials")) {
        return "The email or password is incorrect. If you recently created this account, confirm your email first.";
    }

    return message || "Unable to sign you in. Please try again.";
}

function SignIn({ onLogin, onBack, onSignUp, initialError = "" }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(initialError);
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const [resetting, setResetting] = useState(false);

    useEffect(() => {
        if (initialError) setError(initialError);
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
                const message = String(signInError?.message || "").toLowerCase();
                const isNetworkFailure =
                    message.includes("bad gateway") ||
                    message.includes("gateway timeout") ||
                    message.includes("failed to fetch") ||
                    message.includes("load failed") ||
                    message.includes("network") ||
                    message.includes("fetch") ||
                    Number(signInError?.status) >= 500 ||
                    [502, 503, 504].includes(Number(signInError?.status));

                if (!isNetworkFailure) throw signInError;

                const serverSession = await authRequest("signIn", {
                    email: cleanEmail,
                    password,
                });

                const { error: sessionError } = await applySession(
                    supabase,
                    serverSession
                );

                if (sessionError) throw sessionError;

                if (serverSession?.user) {
                    onLogin(serverSession.user);
                    return;
                }

                throw signInError;
            }

            if (data?.user) {
                onLogin(data.user);
            } else {
                setError("Sign-in succeeded but no user session was returned.");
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

        const redirectTo = getAuthRedirectUrl({
            configuredUrl: import.meta.env.VITE_AUTH_REDIRECT_URL,
            isProduction: import.meta.env.PROD,
            origin: window.location.origin,
        });

        try {
            setResetting(true);

            const { error: resetError } =
                await supabase.auth.resetPasswordForEmail(cleanEmail, {
                    redirectTo,
                });

            if (resetError) {
                const message = String(resetError?.message || "").toLowerCase();
                const isNetworkFailure =
                    message.includes("bad gateway") ||
                    message.includes("gateway timeout") ||
                    message.includes("failed to fetch") ||
                    message.includes("load failed") ||
                    message.includes("network") ||
                    message.includes("fetch") ||
                    Number(resetError?.status) >= 500;

                if (!isNetworkFailure) throw resetError;

                await authRequest("recover", {
                    email: cleanEmail,
                    redirectTo,
                });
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
                            autoComplete="email"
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
                            autoComplete="current-password"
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
                            disabled={resetting || loading}
                        >
                            {resetting ? "Sending..." : "Forgot password?"}
                        </button>
                    </div>

                    <motion.button
                        type="submit"
                        className="auth-submit"
                        disabled={loading || resetting}
                        whileHover={{ scale: loading ? 1 : 1.02 }}
                        whileTap={{ scale: loading ? 1 : 0.97 }}
                    >
                        {loading ? "Signing In..." : "Sign In →"}
                    </motion.button>
                </form>

                <p className="auth-switch">
                    Don't have an account?{" "}
                    <button onClick={onSignUp}>Sign Up</button>
                </p>
            </motion.div>
        </div>
    );
}

export default SignIn;
