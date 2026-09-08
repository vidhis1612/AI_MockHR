import { useState } from "react";
import { motion } from "motion/react";
import { supabase } from "./supabase";
import "./SignUp.css";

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

        if (password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const { data, error: signUpError } =
                await supabase.auth.signUp({
                    email: cleanEmail,
                    password,
                    options: {
                        data: {
                            name: cleanName,
                        },
                        emailRedirectTo: window.location.origin,
                    },
                });

            if (signUpError) {
                console.error("Supabase sign-up error:", signUpError);
                setError(signUpError.message);
                return;
            }

            /*
             * When email confirmation is enabled, Supabase creates
             * the account but does not immediately create a session.
             */
            if (!data.session) {
                setSuccess(
                    "Account created successfully! Please check your email and click the confirmation link before signing in."
                );
                return;
            }

            // Email confirmation is disabled and the user is logged in immediately.
            if (data.user) {
                onSignUp(data.user);
            }
        } catch (err) {
            console.error("Sign up error:", err);
            setError("Something went wrong. Please try again.");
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
                            placeholder="Enter your full name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    <div className="auth-input-group">
                        <label>Email</label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="auth-input-group">
                        <label>Password</label>

                        <input
                            type="password"
                            placeholder="Create a password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <div className="auth-input-group">
                        <label>Confirm Password</label>

                        <input
                            type="password"
                            placeholder="Confirm your password"
                            value={confirmPassword}
                            onChange={(e) =>
                                setConfirmPassword(e.target.value)
                            }
                        />
                    </div>

                    <motion.button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                        whileHover={{ scale: loading ? 1 : 1.02 }}
                        whileTap={{ scale: loading ? 1 : 0.97 }}
                    >
                        {loading
                            ? "Creating Account..."
                            : "Create Account →"}
                    </motion.button>
                </form>

                <p className="auth-switch">
                    Already have an account?{" "}
                    <button onClick={onSignIn}>
                        Sign In
                    </button>
                </p>
            </motion.div>
        </div>
    );
}

export default SignUp;
