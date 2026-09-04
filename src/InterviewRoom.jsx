import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import questionBank from "./questionBank";

function InterviewRoom({ interviewConfig, onFinishInterview }) {
    const questions =
        questionBank[interviewConfig?.jobRole]?.[
            interviewConfig?.interviewType
        ] || [];

    const [currentQuestion, setCurrentQuestion] = useState(0);

    const [answer, setAnswer] = useState("");

    const [answers, setAnswers] = useState([]);

    const handleSubmit = () => {
        if (!answer.trim()) {
            alert("Please enter your answer.");
            return;
        }

        const newAnswer = {
            question: questions[currentQuestion],
            answer: answer.trim(),
        };

        const updatedAnswers = [...answers, newAnswer];

        console.log("Answer submitted:", newAnswer);

        setAnswers(updatedAnswers);

        // Last question
        if (currentQuestion === questions.length - 1) {
            onFinishInterview(updatedAnswers);
            return;
        }

        setAnswer("");
        setCurrentQuestion((previous) => previous + 1);
    };

    if (!questions.length) {
        return (
            <div className="interview-page">
                <div className="interview-error">
                    <h1>No questions found.</h1>
                    <p>
                        We couldn't find questions for this interview setup.
                    </p>
                </div>
            </div>
        );
    }

    const progress =
        ((currentQuestion + 1) / questions.length) * 100;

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
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
            >
                <div className="interview-logo">
                    AI<span>MockHR</span>
                </div>

                <div className="question-counter">
                    Question {currentQuestion + 1} of {questions.length}
                </div>
            </motion.header>


            {/* PROGRESS BAR */}

            <div className="interview-progress">
                <motion.div
                    className="interview-progress-fill"
                    animate={{
                        width: `${progress}%`,
                    }}
                    transition={{
                        duration: 0.5,
                        ease: "easeOut",
                    }}
                />
            </div>


            {/* MAIN */}

            <main className="interview-container">

                {/* INTERVIEW INFO */}

                <motion.div
                    className="interview-info"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <span>{interviewConfig?.jobRole}</span>

                    <span>{interviewConfig?.interviewType}</span>

                    <span>{interviewConfig?.experience}</span>
                </motion.div>


                {/* AI QUESTION */}

                <AnimatePresence mode="wait">

                    <motion.div
                        key={currentQuestion}
                        className="ai-interviewer"
                        initial={{
                            opacity: 0,
                            y: 30,
                            scale: 0.97,
                        }}
                        animate={{
                            opacity: 1,
                            y: 0,
                            scale: 1,
                        }}
                        exit={{
                            opacity: 0,
                            y: -20,
                            scale: 0.97,
                        }}
                        transition={{
                            duration: 0.4,
                        }}
                    >

                        <motion.div
                            className="ai-avatar"
                            animate={{
                                y: [0, -7, 0],
                                rotate: [0, 2, -2, 0],
                            }}
                            transition={{
                                duration: 3,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                        >
                            🤖
                        </motion.div>

                        <motion.p
                            className="ai-label"
                            animate={{
                                opacity: [1, 0.6, 1],
                            }}
                            transition={{
                                duration: 2,
                                repeat: Infinity,
                            }}
                        >
                            AI INTERVIEWER
                        </motion.p>

                        <h1>
                            {questions[currentQuestion]}
                        </h1>

                    </motion.div>

                </AnimatePresence>


                {/* ANSWER */}

                <motion.div
                    className="answer-section"
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.5,
                        delay: 0.2,
                    }}
                >

                    <textarea
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        placeholder="Type your answer here..."
                    />

                    <motion.button
                        className="submit-answer-btn"
                        onClick={handleSubmit}
                        whileHover={{
                            scale: 1.02,
                            y: -2,
                        }}
                        whileTap={{
                            scale: 0.97,
                        }}
                    >
                        {currentQuestion === questions.length - 1
                            ? "Finish Interview →"
                            : "Submit Answer →"}
                    </motion.button>

                </motion.div>


                {/* QUESTION DOTS */}

                <div className="question-dots">

                    {questions.map((_, index) => (
                        <motion.div
                            key={index}
                            className={
                                index === currentQuestion
                                    ? "question-dot active"
                                    : index < currentQuestion
                                    ? "question-dot completed"
                                    : "question-dot"
                            }
                            animate={
                                index === currentQuestion
                                    ? {
                                          scale: [1, 1.2, 1],
                                      }
                                    : {}
                            }
                            transition={{
                                duration: 1.5,
                                repeat: Infinity,
                            }}
                        />
                    ))}

                </div>

            </main>
        </motion.div>
    );
}

export default InterviewRoom;