import { useState } from "react";
import { motion } from "motion/react";
import { supabase } from "./supabase";
import "./SignIn.css";

function SignIn({ onLogin, onBack, onSignUp }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (!email || !password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            const { data, error: signInError } =
                await supabase.auth.signInWithPassword({
                    email: email.trim().toLowerCase(),
                    password,
                });

            if (signInError) {
                setError(
                    "Invalid email or password. Please check your details or sign up first."
                );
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

                <form onSubmit={handleSubmit}>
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
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <div className="forgot-password">
                        <button
                            type="button"
                            onClick={() =>
                                alert(
                                    "Password reset will be added later."
                                )
                            }
                        >
                            Forgot password?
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