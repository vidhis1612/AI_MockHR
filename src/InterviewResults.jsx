import { motion } from "motion/react";

function InterviewResults({ interviewConfig, onRetake, onHome }) {
    // Temporary scores
    // These will be replaced by real AI evaluation later.
    const overallScore = 78;
    const communicationScore = 82;
    const technicalScore = 74;
    const confidenceScore = 79;

    return (
        <motion.div
            className="results-page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
        >
            {/* HEADER */}
            <motion.header
                className="results-header"
                initial={{ y: -40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6 }}
            >
                <motion.div
                    className="results-logo"
                    whileHover={{ scale: 1.05 }}
                >
                    AI<span>MockHR</span>
                </motion.div>

                <button
                    className="results-home-button"
                    onClick={onHome}
                >
                    ← Back to Home
                </button>
            </motion.header>

            <main className="results-container">

                {/* TITLE */}
                <motion.div
                    className="results-title"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                >
                    <div className="results-check">
                        ✓
                    </div>

                    <h1>Interview Complete!</h1>

                    <p>
                        Great job completing your interview. Here's a
                        summary of your performance.
                    </p>
                </motion.div>

                {/* INTERVIEW INFO */}
                <motion.div
                    className="results-info"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <span>{interviewConfig?.jobRole}</span>
                    <span>{interviewConfig?.interviewType}</span>
                    <span>{interviewConfig?.experience}</span>
                </motion.div>

                {/* SCORE CARD */}
                <motion.section
                    className="overall-score-card"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 0.7,
                        delay: 0.3,
                    }}
                >
                    <div className="score-circle">

                        <motion.div
                            className="score-number"
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                                duration: 0.8,
                                delay: 0.6,
                            }}
                        >
                            {overallScore}
                        </motion.div>

                        <span>/ 100</span>
                    </div>

                    <div className="overall-score-content">
                        <h2>Overall Score</h2>

                        <p>
                            You're on the right track! Your performance
                            shows good interview potential.
                        </p>

                        <div className="score-level">
                            <span>Performance Level</span>

                            <strong>Good</strong>
                        </div>
                    </div>
                </motion.section>

                {/* SCORE BREAKDOWN */}
                <motion.section
                    className="breakdown-section"
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.7,
                        delay: 0.5,
                    }}
                >
                    <h2>Performance Breakdown</h2>

                    <div className="score-grid">

                        {/* COMMUNICATION */}
                        <motion.div
                            className="score-card"
                            whileHover={{
                                y: -5,
                                scale: 1.02,
                            }}
                        >
                            <div className="score-card-top">
                                <span>💬</span>
                                <strong>{communicationScore}</strong>
                            </div>

                            <h3>Communication</h3>

                            <div className="score-bar">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{
                                        width: `${communicationScore}%`,
                                    }}
                                    transition={{
                                        duration: 1,
                                        delay: 0.8,
                                    }}
                                />
                            </div>

                            <p>
                                Clear and understandable responses.
                            </p>
                        </motion.div>

                        {/* TECHNICAL */}
                        <motion.div
                            className="score-card"
                            whileHover={{
                                y: -5,
                                scale: 1.02,
                            }}
                        >
                            <div className="score-card-top">
                                <span>🧠</span>
                                <strong>{technicalScore}</strong>
                            </div>

                            <h3>Technical Knowledge</h3>

                            <div className="score-bar">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{
                                        width: `${technicalScore}%`,
                                    }}
                                    transition={{
                                        duration: 1,
                                        delay: 1,
                                    }}
                                />
                            </div>

                            <p>
                                Good understanding of technical concepts.
                            </p>
                        </motion.div>

                        {/* CONFIDENCE */}
                        <motion.div
                            className="score-card"
                            whileHover={{
                                y: -5,
                                scale: 1.02,
                            }}
                        >
                            <div className="score-card-top">
                                <span>🎯</span>
                                <strong>{confidenceScore}</strong>
                            </div>

                            <h3>Confidence</h3>

                            <div className="score-bar">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{
                                        width: `${confidenceScore}%`,
                                    }}
                                    transition={{
                                        duration: 1,
                                        delay: 1.2,
                                    }}
                                />
                            </div>

                            <p>
                                You maintained a confident interview style.
                            </p>
                        </motion.div>

                    </div>
                </motion.section>

                {/* FEEDBACK */}
                <motion.section
                    className="feedback-section"
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.7,
                        delay: 0.7,
                    }}
                >
                    <h2>Interview Feedback</h2>

                    <div className="feedback-grid">

                        {/* STRENGTHS */}
                        <motion.div
                            className="feedback-card strengths"
                            whileHover={{ y: -4 }}
                        >
                            <div className="feedback-heading">
                                <span>✓</span>
                                <h3>Your Strengths</h3>
                            </div>

                            <ul>
                                <li>
                                    You communicate your ideas clearly.
                                </li>

                                <li>
                                    You demonstrate good technical awareness.
                                </li>

                                <li>
                                    You maintain a professional tone.
                                </li>
                            </ul>
                        </motion.div>

                        {/* IMPROVEMENTS */}
                        <motion.div
                            className="feedback-card improvements"
                            whileHover={{ y: -4 }}
                        >
                            <div className="feedback-heading">
                                <span>!</span>
                                <h3>Areas to Improve</h3>
                            </div>

                            <ul>
                                <li>
                                    Give more specific examples in your answers.
                                </li>

                                <li>
                                    Explain your problem-solving process in more detail.
                                </li>

                                <li>
                                    Try to structure longer answers more clearly.
                                </li>
                            </ul>
                        </motion.div>

                    </div>
                </motion.section>

                {/* ACTIONS */}
                <motion.div
                    className="results-actions"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.6,
                        delay: 0.9,
                    }}
                >
                    <motion.button
                        className="retake-button"
                        onClick={onRetake}
                        whileHover={{
                            scale: 1.04,
                            y: -2,
                        }}
                        whileTap={{
                            scale: 0.97,
                        }}
                    >
                        ↻ Retake Interview
                    </motion.button>

                    <motion.button
                        className="home-button"
                        onClick={onHome}
                        whileHover={{
                            scale: 1.04,
                            y: -2,
                        }}
                        whileTap={{
                            scale: 0.97,
                        }}
                    >
                        Back to Home
                    </motion.button>
                </motion.div>

            </main>
        </motion.div>
    );
}

export default InterviewResults;