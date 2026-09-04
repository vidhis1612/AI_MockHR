import { useState } from "react";
import { motion } from "motion/react";

function Login({ onLogin, onBack }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!email || !password) {
            alert("Please enter your email and password.");
            return;
        }

        // Temporary login
        // We will replace this with real authentication later.
        onLogin({
            email,
        });
    };

    return (
        <div className="login-page">

            <motion.div
                className="login-card"
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6 }}
            >

                <button
                    className="login-back"
                    onClick={onBack}
                >
                    ← Back
                </button>

                <div className="login-logo">
                    AI<span>MockHR</span>
                </div>

                <h1>Welcome Back 👋</h1>

                <p className="login-subtitle">
                    Login to continue your interview journey.
                </p>

                <form onSubmit={handleSubmit}>

                    <div className="login-input-group">
                        <label>Email</label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="login-input-group">
                        <label>Password</label>

                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <motion.button
                        type="submit"
                        className="login-submit"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                    >
                        Login →
                    </motion.button>

                </form>

                <p className="login-demo">
                    Demo mode: any email and password will work.
                </p>

            </motion.div>

        </div>
    );
}

export default Login;