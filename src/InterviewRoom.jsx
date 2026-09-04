import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import questionBank from "./questionBank.js";

function InterviewRoom({ interviewConfig, onFinishInterview }) {
    const questions =
        questionBank[interviewConfig.jobRole]?.[interviewConfig.interviewType] || [];

    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answer, setAnswer] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const progress =
        ((currentQuestion + 1) / questions.length) * 100;

    const handleSubmit = () => {
        if (!answer.trim()) {
            alert("Please enter your answer.");
            return;
        }

        setIsSubmitting(true);

        console.log("Question:", questions[currentQuestion]);
        console.log("Answer:", answer);

        setTimeout(() => {
            if (currentQuestion === questions.length - 1) {
                onFinishInterview();
                return;
            }

            setAnswer("");
            setCurrentQuestion((prev) => prev + 1);
            setIsSubmitting(false);
        }, 500);
    };

    return (
        <motion.div
            className="interview-page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            {/* HEADER */}
            <motion.header
                className="interview-header"
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6 }}
            >
                <motion.div
                    className="interview-logo"
                    whileHover={{ scale: 1.05 }}
                >
                    AI<span>MockHR</span>
                </motion.div>

                <div className="question-counter">
                    Question {currentQuestion + 1} of {questions.length}
                </div>
            </motion.header>

            {/* PROGRESS BAR */}
            <div className="interview-progress-container">
                <motion.div
                    className="interview-progress"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                />
            </div>

            <main className="interview-container">

                {/* INTERVIEW INFO */}
                <motion.div
                    className="interview-info"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <motion.span whileHover={{ scale: 1.05 }}>
                        {interviewConfig.jobRole}
                    </motion.span>

                    <motion.span whileHover={{ scale: 1.05 }}>
                        {interviewConfig.interviewType}
                    </motion.span>

                    <motion.span whileHover={{ scale: 1.05 }}>
                        {interviewConfig.experience}
                    </motion.span>
                </motion.div>

                {/* AI INTERVIEWER */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentQuestion}
                        className="ai-interviewer"
                        initial={{ opacity: 0, y: 40, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -30, scale: 0.97 }}
                        transition={{
                            duration: 0.5,
                            ease: "easeOut"
                        }}
                    >

                        {/* AI AVATAR */}
                        <motion.div
                            className="ai-avatar"
                            animate={{
                                y: [0, -8, 0],
                                scale: [1, 1.04, 1],
                            }}
                            transition={{
                                duration: 3,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                        >
                            🤖
                        </motion.div>

                        {/* AI STATUS */}
                        <motion.div
                            className="ai-status"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                        >
                            <motion.span
                                animate={{
                                    opacity: [1, 0.4, 1],
                                }}
                                transition={{
                                    duration: 1.5,
                                    repeat: Infinity,
                                }}
                            >
                                ●
                            </motion.span>

                            AI INTERVIEWER
                        </motion.div>

                        {/* QUESTION */}
                        <motion.h1
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2, duration: 0.5 }}
                        >
                            {questions[currentQuestion]}
                        </motion.h1>

                        <motion.p
                            className="answer-instruction"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4 }}
                        >
                            Take your time and answer as you would in a real interview.
                        </motion.p>

                    </motion.div>
                </AnimatePresence>

                {/* ANSWER SECTION */}
                <motion.div
                    className="answer-section"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                >

                    <motion.textarea
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        placeholder="Type your answer here..."
                        whileFocus={{
                            scale: 1.01,
                        }}
                    />

                    <motion.button
                        className="submit-answer-btn"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        whileHover={{
                            scale: 1.02,
                            y: -2,
                        }}
                        whileTap={{
                            scale: 0.97,
                        }}
                    >
                        {isSubmitting ? (
                            <span className="button-loading">
                                <motion.span
                                    animate={{ opacity: [0.3, 1, 0.3] }}
                                    transition={{
                                        duration: 1,
                                        repeat: Infinity,
                                    }}
                                >
                                    AI is processing...
                                </motion.span>
                            </span>
                        ) : currentQuestion === questions.length - 1 ? (
                            "Finish Interview →"
                        ) : (
                            "Submit Answer →"
                        )}
                    </motion.button>

                </motion.div>

                {/* QUESTION DOTS */}
                <motion.div
                    className="question-dots"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                >
                    {questions.map((_, index) => (
                        <motion.div
                            key={index}
                            className={`question-dot ${
                                index === currentQuestion ? "active" : ""
                            } ${
                                index < currentQuestion ? "completed" : ""
                            }`}
                            animate={
                                index === currentQuestion
                                    ? {
                                          scale: [1, 1.25, 1],
                                      }
                                    : {}
                            }
                            transition={{
                                duration: 1.5,
                                repeat: Infinity,
                            }}
                        />
                    ))}
                </motion.div>

            </main>
        </motion.div>
    );
}

export default InterviewRoom;