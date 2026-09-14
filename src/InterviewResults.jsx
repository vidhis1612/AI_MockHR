import { motion } from "motion/react";
import "./InterviewResults.css";

function InterviewResults({
    interviewConfig,
    interviewAnswers,
    onRetake,
    onHome,
}) {
    const totalAnswers = interviewAnswers?.length || 0;

    const getAverage = (key) => {
        if (!interviewAnswers?.length) {
            return 0;
        }

        return Math.round(
            interviewAnswers.reduce(
                (total, answer) =>
                    total + (answer[key] || 0),
                0
            ) / interviewAnswers.length
        );
    };

    const overallScore = getAverage("score");
    const communicationScore = getAverage("communication");
    const answerQualityScore = getAverage("answerQuality");
    const technicalScore = getAverage("technicalKnowledge");
    const confidenceScore = getAverage("confidence");

    return (
        <div className="results-page">

            {/* Header */}
            <motion.header
                className="results-header"
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
            >
                <div className="results-logo">
                    AI<span>MockHR</span>
                </div>

                <div className="results-header-text">
                    Interview Results
                </div>
            </motion.header>


            {/* Main Content */}
            <main className="results-container">

                {/* Title */}
                <motion.div
                    className="results-title"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <p className="results-label">
                        INTERVIEW COMPLETED
                    </p>

                    <h1>
                        Great job! 🎉
                    </h1>

                    <p>
                        Here's how you performed in your
                        {interviewConfig?.jobRole
                            ? ` ${interviewConfig.jobRole}`
                            : ""} interview.
                    </p>
                </motion.div>


                {/* Score Card */}
                <motion.div
                    className="overall-score-card"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                >

                    <div className="score-circle">

                        <motion.div
                            className="score-number"
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.6, delay: 0.5 }}
                        >
                            {overallScore}
                        </motion.div>

                        <span>/ 100</span>

                    </div>

                    <div className="score-info">

                        <h2>
                            Overall Performance
                        </h2>

                        <p>
                            Strong performance! You demonstrated
                            good communication and problem-solving
                            skills.
                        </p>

                        <div className="performance-badge">
                            ⭐ Good Performance
                        </div>

                    </div>

                </motion.div>


                {/* Performance Section */}
                <motion.section
                    className="performance-section"
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.4 }}
                >

                    <h2>
                        Performance Breakdown
                    </h2>

                    <p className="results-description">
                        Your performance across different interview skills.
                    </p>


                    <div className="performance-grid">

                        <PerformanceCard
                            title="Communication"
                            score={86}
                            icon="🗣️"
                        />

                        <PerformanceCard
                            title="Answer Quality"
                            score={82}
                            icon="💡"
                        />

                        <PerformanceCard
                            title="Technical Knowledge"
                            score={78}
                            icon="🧠"
                        />

                        <PerformanceCard
                            title="Confidence"
                            score={84}
                            icon="🎯"
                        />

                    </div>

                </motion.section>


                {/* Strengths and Improvements */}
                <div className="feedback-grid">

                    <motion.div
                        className="feedback-card strengths-card"
                        initial={{ opacity: 0, x: -40 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, delay: 0.6 }}
                    >

                        <div className="feedback-icon">
                            ✅
                        </div>

                        <h2>
                            Your Strengths
                        </h2>

                        <ul>
                            <li>
                                Clear and structured answers
                            </li>

                            <li>
                                Good communication skills
                            </li>

                            <li>
                                Demonstrated problem-solving ability
                            </li>

                            <li>
                                Good understanding of the role
                            </li>
                        </ul>

                    </motion.div>


                    <motion.div
                        className="feedback-card improvement-card"
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, delay: 0.7 }}
                    >

                        <div className="feedback-icon">
                            📈
                        </div>

                        <h2>
                            Areas to Improve
                        </h2>

                        <ul>
                            <li>
                                Give more specific examples
                            </li>

                            <li>
                                Improve technical explanations
                            </li>

                            <li>
                                Avoid overly short answers
                            </li>

                            <li>
                                Add more measurable achievements
                            </li>
                        </ul>

                    </motion.div>

                </div>

                {/* Questions Answered */}

<motion.div
    className="answers-completed"
    initial={{ opacity: 0, y: 30, scale: 0.95 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{
        duration: 0.6,
        delay: 0.75,
        ease: "easeOut",
    }}
    whileHover={{
        y: -4,
        scale: 1.02,
    }}
>
    <motion.span
        animate={{
            rotate: [0, -8, 8, 0],
            scale: [1, 1.1, 1],
        }}
        transition={{
            duration: 2,
            repeat: Infinity,
            repeatDelay: 2,
        }}
    >
        📝
    </motion.span>

    <motion.strong
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
            duration: 0.5,
            delay: 1,
            type: "spring",
        }}
    >
        {totalAnswers}
    </motion.strong>

    <div>
        <p>Questions answered</p>
        <small>
            Completed during this interview
        </small>
    </div>
</motion.div>


                {/* Interview Details */}
                <motion.div
                    className="interview-summary"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.8 }}
                >

                    <h2>
                        Interview Summary
                    </h2>

                    <div className="summary-details">

                        <div>
                            <span>Job Role</span>
                            <strong>
                                {interviewConfig?.jobRole || "Not specified"}
                            </strong>
                        </div>

                        <div>
                            <span>Interview Type</span>
                            <strong>
                                {interviewConfig?.interviewType || "Not specified"}
                            </strong>
                        </div>

                        <div>
                            <span>Experience</span>
                            <strong>
                                {interviewConfig?.experience || "Not specified"}
                            </strong>
                        </div>

                    </div>

                </motion.div>


                {/* Buttons */}
                <motion.div
                    className="results-actions"
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 1 }}
                >

                    <motion.button
                        className="retake-btn"
                        onClick={onRetake}
                        whileHover={{
                            scale: 1.04,
                            y: -2
                        }}
                        whileTap={{
                            scale: 0.96
                        }}
                    >
                        🔄 Retake Interview
                    </motion.button>

                    <motion.button
                        className="home-results-btn"
                        onClick={onHome}
                        whileHover={{
                            scale: 1.04,
                            y: -2
                        }}
                        whileTap={{
                            scale: 0.96
                        }}
                    >
                        🏠 Back to Home
                    </motion.button>

                </motion.div>

            </main>

        </div>
    );
}


function PerformanceCard({ title, score, icon }) {

    return (
        <motion.div
            className="performance-card"
            whileHover={{
                y: -6,
                scale: 1.02
            }}
            transition={{
                duration: 0.2
            }}
        >

            <div className="performance-card-top">

                <div className="performance-icon">
                    {icon}
                </div>

                <div className="performance-score">
                    {score}
                </div>

            </div>

            <h3>
                {title}
            </h3>

            <div className="score-bar">

                <motion.div
                    className="score-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${score}%` }}
                    transition={{
                        duration: 1,
                        delay: 0.5
                    }}
                />

            </div>

        </motion.div>
    );
}


export default InterviewResults;