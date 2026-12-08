import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import CareerAgent from "../components/CareerAgent";

function Home({
    onStartInterview,
    onSignUp,
    onSignIn,
    user,
    onLogout,
    onReviewHistory,
    interviewStats,
    theme = "light",
    onToggleTheme,
}) {
    const [showProfile, setShowProfile] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [showLearnMore, setShowLearnMore] = useState(false);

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
                    <a href="#about" onClick={(event) => { event.preventDefault(); setShowLearnMore(true); }}>About</a>
                    <a href="#features">Features</a>

                    <button
                        type="button"
                        className={`theme-switch ${theme === "dark" ? "is-dark" : "is-light"}`}
                        onClick={onToggleTheme}
                        role="switch"
                        aria-checked={theme === "dark"}
                        aria-label={theme === "dark" ? "Dark mode enabled. Switch to light mode" : "Light mode enabled. Switch to dark mode"}
                        title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                    >
                        <span className="theme-switch-icon theme-switch-sun" aria-hidden="true">☀</span>
                        <span className="theme-switch-icon theme-switch-moon" aria-hidden="true">☾</span>
                        <span className="theme-switch-thumb" aria-hidden="true" />
                    </button>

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
                        <button type="button" className="profile-stat interview-stat profile-stat-action" onClick={() => { setShowProfile(false); onReviewHistory(); }}>
                            <span>
                                🎯 Interviews Completed
                            </span>
                            
                            <strong>
                                {interviewStats?.totalInterviews || 0}
                            </strong>

                        </button>
                        
                        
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
                            
                            
                            <button type="button" className="profile-review-button" onClick={() => { setShowProfile(false); onReviewHistory(); }}>📋 View quizzes & answer reviews →</button>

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
                            onClick={() => setShowLearnMore(true)}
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


            <AnimatePresence>
                {showLearnMore && (
                    <motion.div
                        className="learn-more-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowLearnMore(false)}
                    >
                        <motion.section
                            id="about"
                            className="learn-more-panel"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="learn-more-title"
                            initial={{ opacity: 0, y: 35, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 25, scale: 0.98 }}
                            transition={{ duration: 0.25 }}
                            onClick={(event) => event.stopPropagation()}
                        >
                            <button
                                className="learn-more-close"
                                onClick={() => setShowLearnMore(false)}
                                aria-label="Close Learn More"
                            >
                                ×
                            </button>

                            <div className="learn-more-hero">
                                <span className="learn-more-badge">AI MOCKHR • INTERVIEW PREPARATION</span>
                                <h2 id="learn-more-title">Practice smarter. <span>Interview better.</span></h2>
                                <p>
                                    AI MockHR is your personal interview coach. It simulates realistic interviews,
                                    uses your role and resume to personalize questions, and turns your answers into
                                    actionable feedback you can use for your next attempt.
                                </p>
                                
                            </div>

                            <div className="learn-more-section">
                                <p className="learn-more-eyebrow">HOW IT WORKS</p>
                                <h3>From preparation to improvement</h3>
                                <div className="learn-more-steps">
                                    <div className="learn-more-step">
                                        <span>01</span><div><h4>Choose your interview</h4><p>Select a target role, interview type and experience level so the session matches your goal.</p></div>
                                    </div>
                                    <div className="learn-more-step">
                                        <span>02</span><div><h4>Bring your resume</h4><p>Upload your PDF and AI MockHR can ground questions in your real projects, skills and experience.</p></div>
                                    </div>
                                    <div className="learn-more-step">
                                        <span>03</span><div><h4>Talk to the AI interviewer</h4><p>Answer one question at a time. The interviewer adapts its next question to your previous response.</p></div>
                                    </div>
                                    <div className="learn-more-step">
                                        <span>04</span><div><h4>Get your AI assessment</h4><p>Receive evidence-based scores for communication, answer quality, technical knowledge and confidence.</p></div>
                                    </div>
                                </div>
                            </div>

                            <div className="learn-more-section learn-more-cards-section">
                                <p className="learn-more-eyebrow">YOUR PRACTICE LOOP</p>
                                <h3>Everything connects</h3>
                                <div className="learn-more-cards">
                                    <article><div>🎯</div><h4>Personalized Questions</h4><p>Questions are shaped around your role, experience, previous answers and resume context.</p></article>
                                    <article><div>🧠</div><h4>AI Insights</h4><p>Discover your strongest skill, the area to improve and a concrete next step after every interview.</p></article>
                                    <article><div>📊</div><h4>Progress Tracking</h4><p>Your completed interviews and scores build a personal performance history over time.</p></article>
                                </div>
                            </div>

                            <div className="learn-more-flashcard">
                                <div className="flashcard-face">
                                    <span className="flashcard-label">QUICK TIP</span>
                                    <h3>Don't memorize answers.</h3>
                                    <p>Use practice to improve how you structure your thinking, communicate clearly, and support your answers with specific examples.</p>
                                </div>
                                <div className="flashcard-side">
                                    <strong>Try this:</strong>
                                    <span>Situation → Action → Result</span>
                                    <small>Use this structure for behavioral questions.</small>
                                </div>
                            </div>

                            <div className="learn-more-section learn-more-cta-section">
                                <h3>Ready to see how you perform?</h3>
                                <p>Take an interview, review your AI Insights, then use the feedback to make the next attempt stronger.</p>
                                
                            </div>
                        </motion.section>
                    </motion.div>
                )}
            </AnimatePresence>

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

            <CareerAgent user={user} interviewStats={interviewStats} />
        </div>
    );
}

export default Home;