import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

function Home({
    onStartInterview,
    onSignUp,
    onSignIn,
    user,
    onLogout,
    interviewStats,
}) {
    const [showProfile, setShowProfile] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    const getInitials = () => {
        if (!user?.email) return "";

        return user.email
            .split("@")[0]
            .split(/[._-]/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0].toUpperCase())
            .join("");
    };

    return (
        <div className="home">

            {/* Navigation */}
            <motion.nav
                className="navbar"
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
            >
                <div className="logo">
                    AI<span>MockHR</span>
                </div>

                <div className="nav-links">
                    <a href="#home">Home</a>
                    <a href="#about">About</a>
                    <a href="#features">Features</a>

                    {!user ? (
                        <div className="auth-buttons">

                            <motion.button
                                className="signup-btn"
                                onClick={onSignUp}
                                whileHover={{
                                    scale: 1.05,
                                    y: -2
                                }}
                                whileTap={{
                                    scale: 0.95
                                }}
                            >
                                Sign Up
                            </motion.button>

                            <motion.button
                                className="signin-btn"
                                onClick={onSignIn}
                                whileHover={{
                                    scale: 1.05,
                                    y: -2
                                }}
                                whileTap={{
                                    scale: 0.95
                                }}
                            >
                                Sign In
                            </motion.button>

                        </div>
                    ) : (
                        <motion.button
                            className="profile-avatar"
                            onClick={() =>
                                setShowProfile(!showProfile)
                            }
                            whileHover={{
                                scale: 1.08
                            }}
                            whileTap={{
                                scale: 0.95
                            }}
                            title={`Logged in as ${user.email}`}
                        >
                            {getInitials()}
                        </motion.button>
                    )}
                </div>
            </motion.nav>


            {/* Profile Menu */}
            <AnimatePresence>

                {showProfile && user && (
                    <motion.div
                        className="profile-menu"
                        initial={{
                            opacity: 0,
                            y: -10,
                            scale: 0.95
                        }}
                        animate={{
                            opacity: 1,
                            y: 0,
                            scale: 1
                        }}
                        exit={{
                            opacity: 0,
                            y: -10,
                            scale: 0.95
                        }}
                        transition={{
                            duration: 0.2
                        }}
                    >

                        <div className="profile-header">

                            <div className="profile-avatar-large">
                                {getInitials()}
                            </div>

                            <div>
                                <h3>
                                    {user.email
                                        ?.split("@")[0]}
                                </h3>

                                <p>
                                    {user.email}
                                </p>
                            </div>

                        </div>


                        <div className="profile-divider"></div>


                        {/* Progress */}

                        <div className="profile-stat">

                            <div className="stat-top">
                                <span>
                                    📈 Progress
                                </span>

                                <strong>
                                    {interviewStats?.progress || 0}%
                                </strong>
                            </div>

                            <div className="progress-bar">

                                <motion.div
                                    className="progress-fill"
                                    initial={{
                                        width: 0
                                    }}
                                    animate={{
                                        width: `${interviewStats?.progress || 0}%`
                                    }}
                                    transition={{
                                        duration: 0.8,
                                        delay: 0.2
                                    }}
                                />

                            </div>

                        </div>


                        {/* Interviews */}

                        {/* Interviews Completed */}
                        <div className="profile-stat interview-stat">
                            <span>
                                🎯 Interviews Completed
                            </span>
                            
                            <strong>
                                {interviewStats?.totalInterviews || 0}
                            </strong>

                        </div>
                        
                        
                        {/* Average Score */}
                        <div className="profile-stat interview-stat">
                            
                            <span>
                                ⭐ Average Score
                            </span>
                            
                            <strong>
                                {interviewStats?.averageScore || 0}/100
                            </strong>
                            
                        </div>
                        
                        
                        {/* Best Score */}
                        <div className="profile-stat interview-stat">
                            
                            <span>
                                🏆 Best Score 
                            </span>
                            
                            <strong>
                                {interviewStats?.bestScore || 0}/100
                            </strong>
                            
                        </div>
                        
                        
                        {/* Latest Score */}
                        <div className="profile-stat interview-stat">
                            
                            <span>
                                📊 Latest Score
                            </span>
                            
                            <strong>
                                {interviewStats?.latestScore || 0}/100
                            </strong>
                        </div>
                        
                        
                        {/* Performance */}
                        <div className="profile-stat interview-stat">
                            
                            <span>
                                📈 Performance
                            </span>
                            
                            <strong>
                                {interviewStats?.performanceStatus || "Not started"}
                            </strong>
                            </div>
                            
                            
                            {/* Trend */}
                            <div className="profile-stat interview-stat">
                                
                                <span>
                                    🔥 Trend
                                </span>
                                
                                <strong>
                                    {interviewStats?.trend || "—"}
                                </strong>
                            </div>
                            
                        <div className="profile-divider"></div>


                        {/* Logout */}

                        <motion.button
                            className="logout-button"
                            onClick={() =>
                                setShowLogoutConfirm(true)
                            }
                            whileHover={{
                                scale: 1.02
                            }}
                            whileTap={{
                                scale: 0.98
                            }}
                        >
                            🚪 Logout
                        </motion.button>

                    </motion.div>
                )}

            </AnimatePresence>


            {/* Logout Confirmation */}

            <AnimatePresence>

                {showLogoutConfirm && (
                    <motion.div
                        className="logout-overlay"
                        initial={{
                            opacity: 0
                        }}
                        animate={{
                            opacity: 1
                        }}
                        exit={{
                            opacity: 0
                        }}
                    >

                        <motion.div
                            className="logout-confirm"
                            initial={{
                                opacity: 0,
                                scale: 0.9
                            }}
                            animate={{
                                opacity: 1,
                                scale: 1
                            }}
                            exit={{
                                opacity: 0,
                                scale: 0.9
                            }}
                        >

                            <div className="logout-icon">
                                🚪
                            </div>

                            <h2>
                                Are you sure?
                            </h2>

                            <p>
                                Are you sure you want to
                                logout from your AI MockHR
                                account?
                            </p>

                            <div className="logout-actions">

                                <button
                                    className="cancel-logout"
                                    onClick={() =>
                                        setShowLogoutConfirm(false)
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    className="confirm-logout"
                                    onClick={() => {
                                        setShowLogoutConfirm(false);
                                        setShowProfile(false);
                                        onLogout();
                                    }}
                                >
                                    Yes, Logout
                                </button>

                            </div>

                        </motion.div>

                    </motion.div>
                )}

            </AnimatePresence>


            {/* Hero Section */}

            <main
                className="hero"
                id="home"
            >

                <motion.div
                    className="hero-content"
                    initial={{
                        opacity: 0,
                        x: -60
                    }}
                    animate={{
                        opacity: 1,
                        x: 0
                    }}
                    transition={{
                        duration: 0.8,
                        ease: "easeOut"
                    }}
                >

                    <motion.p
                        className="tagline"
                        initial={{
                            opacity: 0,
                            y: 20
                        }}
                        animate={{
                            opacity: 1,
                            y: 0
                        }}
                        transition={{
                            duration: 0.6,
                            delay: 0.2
                        }}
                    >
                        AI-POWERED INTERVIEW PREPARATION
                    </motion.p>


                    <motion.h1
                        initial={{
                            opacity: 0,
                            y: 30
                        }}
                        animate={{
                            opacity: 1,
                            y: 0
                        }}
                        transition={{
                            duration: 0.8,
                            delay: 0.3
                        }}
                    >
                        Your Personal

                        <motion.span
                            initial={{
                                opacity: 0
                            }}
                            animate={{
                                opacity: 1
                            }}
                            transition={{
                                duration: 0.8,
                                delay: 0.6
                            }}
                        >
                            {" "}AI Interview Coach
                        </motion.span>

                    </motion.h1>


                    <motion.p
                        className="description"
                        initial={{
                            opacity: 0,
                            y: 20
                        }}
                        animate={{
                            opacity: 1,
                            y: 0
                        }}
                        transition={{
                            duration: 0.7,
                            delay: 0.5
                        }}
                    >
                        Practice realistic HR interviews,
                        receive personalized feedback, and
                        build the confidence you need to
                        succeed in your next interview.
                    </motion.p>


                    <motion.div
                        className="hero-buttons"
                        initial={{
                            opacity: 0,
                            y: 20
                        }}
                        animate={{
                            opacity: 1,
                            y: 0
                        }}
                        transition={{
                            duration: 0.7,
                            delay: 0.7
                        }}
                    >

                        <motion.button
                        className="primary-btn"
                        onClick={onStartInterview}
                            whileHover={{
                                scale: 1.05,
                                y: -2
                            }}
                            whileTap={{
                                scale: 0.95
                            }}
                        >
                            Start Your Interview →
                        </motion.button>


                        <motion.button
                            className="secondary-btn"
                            whileHover={{
                                scale: 1.05,
                                y: -2
                            }}
                            whileTap={{
                                scale: 0.95
                            }}
                        >
                            Learn More
                        </motion.button>

                    </motion.div>

                </motion.div>


                {/* Interview Card */}

                <motion.div
                    className="hero-card"
                    initial={{
                        opacity: 0,
                        x: 60,
                        scale: 0.9
                    }}
                    animate={{
                        opacity: 1,
                        x: 0,
                        scale: 1,
                        y: [0, -10, 0]
                    }}
                    transition={{
                        opacity: {
                            duration: 0.8,
                            delay: 0.3
                        },
                        x: {
                            duration: 0.8,
                            delay: 0.3
                        },
                        scale: {
                            duration: 0.8,
                            delay: 0.3
                        },
                        y: {
                            duration: 4,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }
                    }}
                >

                    <motion.div
                        className="card-header"
                        initial={{
                            opacity: 0
                        }}
                        animate={{
                            opacity: 1
                        }}
                        transition={{
                            delay: 1
                        }}
                    >

                        <span>
                            AI MockHR
                        </span>

                        <motion.span
                            className="status"
                            animate={{
                                opacity: [
                                    1,
                                    0.5,
                                    1
                                ]
                            }}
                            transition={{
                                duration: 2,
                                repeat: Infinity
                            }}
                        >
                            ● AI Ready
                        </motion.span>

                    </motion.div>


                    <motion.div
                        className="interview-icon"
                        animate={{
                            y: [
                                0,
                                -8,
                                0
                            ],
                            rotate: [
                                0,
                                3,
                                -3,
                                0
                            ]
                        }}
                        transition={{
                            duration: 3,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                    >
                        🤖
                    </motion.div>


                    <motion.h2
                        initial={{
                            opacity: 0,
                            y: 15
                        }}
                        animate={{
                            opacity: 1,
                            y: 0
                        }}
                        transition={{
                            delay: 0.8,
                            duration: 0.6
                        }}
                    >
                        Ready for your interview?
                    </motion.h2>


                    <motion.p
                        initial={{
                            opacity: 0
                        }}
                        animate={{
                            opacity: 1
                        }}
                        transition={{
                            delay: 1,
                            duration: 0.6
                        }}
                    >
                        Our AI interviewer will ask
                        personalized questions based on
                        your profile and resume.
                    </motion.p>


                    <div className="features-mini">

                        <motion.div
                            initial={{
                                opacity: 0,
                                x: 20
                            }}
                            animate={{
                                opacity: 1,
                                x: 0
                            }}
                            transition={{
                                delay: 1.1
                            }}
                        >
                            ✓ Personalized Questions
                        </motion.div>


                        <motion.div
                            initial={{
                                opacity: 0,
                                x: 20
                            }}
                            animate={{
                                opacity: 1,
                                x: 0
                            }}
                            transition={{
                                delay: 1.2
                            }}
                        >
                            ✓ AI-Powered Feedback
                        </motion.div>


                        <motion.div
                            initial={{
                                opacity: 0,
                                x: 20
                            }}
                            animate={{
                                opacity: 1,
                                x: 0
                            }}
                            transition={{
                                delay: 1.3
                            }}
                        >
                            ✓ Performance Tracking
                        </motion.div>

                    </div>

                </motion.div>

            </main>


            {/* Features */}

            <section
                className="features"
                id="features"
            >

                <motion.h2
                    initial={{
                        opacity: 0,
                        y: 40
                    }}
                    whileInView={{
                        opacity: 1,
                        y: 0
                    }}
                    viewport={{
                        once: true
                    }}
                    transition={{
                        duration: 0.7
                    }}
                >
                    Why AI MockHR?
                </motion.h2>


                <motion.p
                    className="section-description"
                    initial={{
                        opacity: 0,
                        y: 20
                    }}
                    whileInView={{
                        opacity: 1,
                        y: 0
                    }}
                    viewport={{
                        once: true
                    }}
                    transition={{
                        duration: 0.6,
                        delay: 0.2
                    }}
                >
                    Everything you need to become
                    interview-ready.
                </motion.p>


                <div className="feature-container">

                    <motion.div
                        className="feature-card"
                        initial={{
                            opacity: 0,
                            y: 50
                        }}
                        whileInView={{
                            opacity: 1,
                            y: 0
                        }}
                        whileHover={{
                            y: -10,
                            scale: 1.03
                        }}
                        viewport={{
                            once: true
                        }}
                        transition={{
                            duration: 0.6
                        }}
                    >

                        <motion.div
                            className="feature-icon"
                            animate={{
                                y: [
                                    0,
                                    -5,
                                    0
                                ]
                            }}
                            transition={{
                                duration: 2,
                                repeat: Infinity
                            }}
                        >
                            🎯
                        </motion.div>

                        <h3>
                            Personalized
                        </h3>

                        <p>
                            Questions based on your resume,
                            skills and target job role.
                        </p>

                    </motion.div>


                    <motion.div
                        className="feature-card"
                        initial={{
                            opacity: 0,
                            y: 50
                        }}
                        whileInView={{
                            opacity: 1,
                            y: 0
                        }}
                        whileHover={{
                            y: -10,
                            scale: 1.03
                        }}
                        viewport={{
                            once: true
                        }}
                        transition={{
                            duration: 0.6,
                            delay: 0.15
                        }}
                    >

                        <motion.div
                            className="feature-icon"
                            animate={{
                                rotate: [
                                    0,
                                    5,
                                    -5,
                                    0
                                ]
                            }}
                            transition={{
                                duration: 2.5,
                                repeat: Infinity
                            }}
                        >
                            🤖
                        </motion.div>

                        <h3>
                            AI Feedback
                        </h3>

                        <p>
                            Get detailed feedback on your
                            answers and areas for improvement.
                        </p>

                    </motion.div>


                    <motion.div
                        className="feature-card"
                        initial={{
                            opacity: 0,
                            y: 50
                        }}
                        whileInView={{
                            opacity: 1,
                            y: 0
                        }}
                        whileHover={{
                            y: -10,
                            scale: 1.03
                        }}
                        viewport={{
                            once: true
                        }}
                        transition={{
                            duration: 0.6,
                            delay: 0.3
                        }}
                    >

                        <motion.div
                            className="feature-icon"
                            animate={{
                                y: [
                                    0,
                                    -5,
                                    0
                                ]
                            }}
                            transition={{
                                duration: 2.2,
                                repeat: Infinity
                            }}
                        >
                            📊
                        </motion.div>

                        <h3>
                            Track Progress
                        </h3>

                        <p>
                            Monitor your interview
                            performance and improve
                            over time.
                        </p>

                    </motion.div>

                </div>

            </section>


            {/* Footer */}

            <motion.footer
                initial={{
                    opacity: 0
                }}
                whileInView={{
                    opacity: 1
                }}
                viewport={{
                    once: true
                }}
                transition={{
                    duration: 0.8
                }}
            >
                <p>
                    © 2026 AI MockHR. Your Interview Coach.
                </p>
            </motion.footer>

        </div>
    );
}

export default Home;