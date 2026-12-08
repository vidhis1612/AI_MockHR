import { useState } from "react";
import { motion } from "motion/react";
import { supabase } from "./supabase";
import { applySession, authRequest } from "./authApi";
import { getAuthRedirectUrl } from "./authRedirect";

import "./SignUp.css";

function getAuthErrorMessage(error) {
    const message = String(error?.message || "").trim();
    const code = String(error?.code || "").toLowerCase();
    const lower = message.toLowerCase();

    if (lower.includes("supabase is not configured") || lower.includes("environment variables are missing")) {
        return "Authentication is not configured on this deployment. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in Vercel, then redeploy.";
    }

    if (lower.includes("bad gateway") || lower.includes("gateway timeout") || code.includes("502") || code.includes("503") || code.includes("504") || lower.includes("failed to fetch") || lower.includes("load failed") || lower.includes("network") || lower.includes("fetch") || Number(error?.status) >= 500) {
        return "Could not connect to Supabase from this deployment. Check that the Supabase project is active, its URL is correct, and that your Vercel deployment has the current Supabase environment variables.";
    }

    if (lower.includes("already registered") || lower.includes("already exists")) {
        return "An account with this email already exists. Sign in instead.";
    }

    if (lower.includes("password") || lower.includes("email")) {
        return message;
    }

    return message || "Something went wrong while creating your account. Please try again.";
}

function SignUp({ onSignUp, onBack, onSignIn }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (!cleanName || !cleanEmail || !password || !confirmPassword) {
            setError("Please fill in all fields.");
            return;
        }

        if (password.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        const redirectTo = getAuthRedirectUrl({
            configuredUrl: import.meta.env.VITE_AUTH_REDIRECT_URL,
            isProduction: import.meta.env.PROD,
            origin: window.location.origin,
        });

        try {
            setLoading(true);

            const { data, error: signUpError } = await supabase.auth.signUp({
                email: cleanEmail,
                password,
                options: {
                    data: { name: cleanName },
                    emailRedirectTo: redirectTo,
                },
            });

            if (signUpError) {
                const message = String(signUpError?.message || "").toLowerCase();
                const isNetworkFailure =
                    message.includes("bad gateway") ||
                    message.includes("gateway timeout") ||
                    message.includes("failed to fetch") ||
                    message.includes("load failed") ||
                    message.includes("network") ||
                    message.includes("fetch") ||
                    Number(signUpError?.status) >= 500;

                if (!isNetworkFailure) throw signUpError;

                const serverSession = await authRequest("signUp", {
                    name: cleanName,
                    email: cleanEmail,
                    password,
                    redirectTo,
                });

                if (!serverSession?.access_token || !serverSession?.refresh_token) {
                    setSuccess(
                        "Account created successfully! Please check your email and click the confirmation link before signing in."
                    );
                    return;
                }

                const { error: sessionError } = await applySession(
                    supabase,
                    serverSession
                );

                if (sessionError) throw sessionError;

                if (serverSession?.user) {
                    onSignUp(serverSession.user);
                    return;
                }

                throw signUpError;
            }

            if (!data?.session) {
                setSuccess(
                    "Account created successfully! Please check your email and click the confirmation link before signing in."
                );
                return;
            }

            if (data?.user) {
                onSignUp(data.user);
            } else {
                setError(
                    "Your account was created, but no user session was returned. Please sign in."
                );
            }
        } catch (err) {
            console.error("Sign up error:", err);
            setError(getAuthErrorMessage(err));
        } finally {
            setLoading(false);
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

                <h1>Create your account</h1>
                <p className="auth-subtitle">
                    Start your AI-powered interview journey.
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
                        <label>Full Name</label>
                        <input
                            type="text"
                            autoComplete="name"
                            placeholder="Enter your full name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    <div className="auth-input-group">
                        <label>Email</label>
                        <input
                            type="email"
                            autoComplete="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="auth-input-group">
                        <label>Password</label>
                        <input
                            type="password"
                            autoComplete="new-password"
                            placeholder="Create a password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <div className="auth-input-group">
                        <label>Confirm Password</label>
                        <input
                            type="password"
                            autoComplete="new-password"
                            placeholder="Confirm your password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                    </div>

                    <motion.button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                        whileHover={{ scale: loading ? 1 : 1.02 }}
                        whileTap={{ scale: loading ? 1 : 0.97 }}
                    >
                        {loading ? "Creating Account..." : "Create Account →"}
                    </motion.button>
                </form>

                <p className="auth-switch">
                    Already have an account?{" "}
                    <button onClick={onSignIn}>Sign In</button>
                </p>
            </motion.div>
        </div>
    );
}

export default SignUp;
