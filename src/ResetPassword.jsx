import { useState } from "react";
import { motion } from "motion/react";
import { supabase } from "./supabase";
import { authRequest } from "./authApi";
import "./SignIn.css";

function getPasswordErrorMessage(error) {
    const message = String(error?.message || "").trim();
    const lower = message.toLowerCase();

    if (lower.includes("supabase is not configured") || lower.includes("environment variables are missing")) {
        return "Authentication is not configured on this deployment. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in Vercel, then redeploy.";
    }

    if (lower.includes("failed to fetch") || lower.includes("network") || lower.includes("fetch")) {
        return "Could not connect to Supabase. Check that the Supabase project is active and that VITE_SUPABASE_URL is correct.";
    }

    return message || "Could not update your password. Please request a new reset link.";
}

function ResetPassword() {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (password.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const {
                data: { session },
                error: sessionError,
            } = await supabase.auth.getSession();

            if (sessionError || !session?.access_token) {
                throw new Error(
                    "Your password-reset link is missing or has expired. Request a new reset link and try again."
                );
            }

            const { error: updateError } =
                await supabase.auth.updateUser({ password });

            if (updateError) {
                const message = String(updateError?.message || "").toLowerCase();
                const isNetworkFailure =
                    message.includes("failed to fetch") ||
                    message.includes("load failed") ||
                    message.includes("network") ||
                    message.includes("fetch");

                if (!isNetworkFailure) throw updateError;

                await authRequest("updatePassword", {
                    accessToken: session.access_token,
                    password,
                });
            }

            setSuccess("Password updated successfully. Redirecting to sign in...");

            await supabase.auth.signOut({ scope: "local" });

            window.history.replaceState(
                {},
                document.title,
                window.location.pathname
            );

            window.setTimeout(() => {
                window.location.reload();
            }, 900);
        } catch (updateError) {
            console.error("Password update error:", updateError);
            setError(getPasswordErrorMessage(updateError));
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
                <div className="auth-logo">
                    AI<span>MockHR</span>
                </div>

                <h1>Set a new password</h1>
                <p className="auth-subtitle">
                    Choose a new password for your AI MockHR account.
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
                        <label htmlFor="new-password">New Password</label>
                        <input
                            id="new-password"
                            type="password"
                            autoComplete="new-password"
                            placeholder="Enter a new password"
                            value={password}
                            onChange={(event) => {
                                setPassword(event.target.value);
                                setError("");
                            }}
                            disabled={loading}
                        />
                    </div>

                    <div className="auth-input-group">
                        <label htmlFor="confirm-new-password">Confirm Password</label>
                        <input
                            id="confirm-new-password"
                            type="password"
                            autoComplete="new-password"
                            placeholder="Confirm your new password"
                            value={confirmPassword}
                            onChange={(event) => {
                                setConfirmPassword(event.target.value);
                                setError("");
                            }}
                            disabled={loading}
                        />
                    </div>

                    <motion.button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                        whileHover={{ scale: loading ? 1 : 1.02 }}
                        whileTap={{ scale: loading ? 1 : 0.97 }}
                    >
                        {loading ? "Updating..." : "Update Password →"}
                    </motion.button>
                </form>
            </motion.div>
        </div>
    );
}

export default ResetPassword;
