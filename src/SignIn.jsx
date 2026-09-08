import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { supabase } from "./supabase";
import "./SignIn.css";

function SignIn({ onLogin, onBack, onSignUp, initialError = "" }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState(initialError);
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);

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

                if (signInError.message?.toLowerCase().includes("email not confirmed")) {
                    setError(
                        "Your email is not confirmed yet. Please check your inbox for the confirmation email."
                    );
                } else {
                    setError("Invalid email or password. Please check your details.");
                }

                return;
            }

            if (data.user) {
                onLogin(data.user);
            }
        } catch (err) {
            console.error("Sign in error:", err);
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleResendConfirmation = async () => {
        setError("");
        setSuccess("");

        const cleanEmail = email.trim().toLowerCase();

        if (!cleanEmail) {
            setError("Enter your email address first.");
            return;
        }

        try {
            setResending(true);

            const { error: resendError } =
                await supabase.auth.resend({
                    type: "signup",
                    email: cleanEmail,
                    options: {
                        emailRedirectTo: window.location.origin,
                    },
                });

            if (resendError) {
                console.error("Resend confirmation error:", resendError);
                setError(resendError.message);
                return;
            }

            setSuccess("Confirmation email sent. Please check your inbox and spam folder.");
        } catch (err) {
            console.error("Resend confirmation error:", err);
            setError("Could not resend the confirmation email. Please try again later.");
        } finally {
            setResending(false);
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
                            onClick={handleResendConfirmation}
                            disabled={resending}
                        >
                            {resending ? "Sending..." : "Resend confirmation email"}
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
