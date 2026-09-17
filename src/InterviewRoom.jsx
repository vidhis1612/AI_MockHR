import { motion, AnimatePresence } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import questionBank from "./questionBank";
import { supabase } from "./supabase";
import "./interview-room.css";

const MAX_QUESTIONS = 6;

function InterviewRoom({ interviewConfig, onFinishInterview }) {
    const fallbackQuestions = useMemo(
        () =>
            questionBank[interviewConfig?.jobRole]?.[
                interviewConfig?.interviewType
            ] || [],
        [interviewConfig]
    );

    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [answers, setAnswers] = useState([]);
    const [loadingQuestion, setLoadingQuestion] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const requestNextQuestion = async (history, questionNumber) => {
        setLoadingQuestion(true);
        setError("");

        try {
            const {
                data: { session },
            } = await supabase.auth.getSession();

            if (!session?.access_token) {
                throw new Error("Your session has expired. Please sign in again.");
            }

            const response = await fetch("/api/interview", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${session.access_token}`,
                },
                body: JSON.stringify({
                    config: interviewConfig,
                    history,
                    questionNumber,
                    maxQuestions: MAX_QUESTIONS,
                }),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok || !data.question) {
                throw new Error(data.error || "AI interviewer is unavailable.");
            }

            setQuestion(data.question);
        } catch (requestError) {
            console.error("AI interviewer request failed:", requestError);

            const fallbackQuestion = fallbackQuestions[questionNumber - 1];

            if (fallbackQuestion) {
                // Keep a provider/configuration outage invisible to the candidate
                // when a valid local interview question is available.
                setQuestion(fallbackQuestion);
                setError("");
            } else {
                // Protect the interview from a short fallback bank or an unknown
                // role/type combination. The candidate can still continue rather
                // than getting stuck on an empty question screen.
                const genericFallbacks = [
                    "Tell me about yourself and your background.",
                    "Why are you interested in this role?",
                    "What is one project you are proud of and why?",
                    "Describe a challenging problem you solved.",
                    "How do you approach learning something new?",
                    "What would you bring to this role?",
                ];
                const genericQuestion = genericFallbacks[questionNumber - 1];

                setQuestion(genericQuestion || "Tell me about yourself.");
                setError("");
            }
        } finally {
            setLoadingQuestion(false);
        }
    };

    useEffect(() => {
        setCurrentQuestion(0);
        setAnswer("");
        setAnswers([]);
        setQuestion("");
        requestNextQuestion([], 1);
        // The interview configuration is the only value that should restart an interview.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [interviewConfig]);

    const handleSubmit = async () => {
        if (!answer.trim() || submitting || loadingQuestion || !question) return;

        const newAnswer = {
            question,
            answer: answer.trim(),
        };

        const updatedAnswers = [...answers, newAnswer];
        setAnswers(updatedAnswers);
        setAnswer("");

        if (updatedAnswers.length >= MAX_QUESTIONS) {
            onFinishInterview(updatedAnswers);
            return;
        }

        setSubmitting(true);
        setCurrentQuestion((previous) => previous + 1);

        try {
            await requestNextQuestion(updatedAnswers, updatedAnswers.length + 1);
        } finally {
            setSubmitting(false);
        }
    };

    const progress = Math.min(
        ((currentQuestion + 1) / MAX_QUESTIONS) * 100,
        100
    );

    return (
        <motion.div
            className="interview-page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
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
                    Question {currentQuestion + 1} of {MAX_QUESTIONS}
                </div>
            </motion.header>

            <div className="interview-progress">
                <motion.div
                    className="interview-progress-fill"
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                />
            </div>

            <main className="interview-container">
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

                {error && (
                    <motion.div
                        className="interview-inline-error"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <span>{error}</span>
                    </motion.div>
                )}

                <AnimatePresence mode="wait">
                    <motion.div
                        key={`${currentQuestion}-${question}`}
                        className="ai-interviewer"
                        initial={{ opacity: 0, y: 30, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.97 }}
                        transition={{ duration: 0.4 }}
                    >
                        <motion.div
                            className="ai-avatar"
                            animate={{ y: [0, -7, 0], rotate: [0, 2, -2, 0] }}
                            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                        >
                            🤖
                        </motion.div>

                        <motion.p
                            className="ai-label"
                            animate={{ opacity: [1, 0.6, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        >
                            AI INTERVIEWER
                        </motion.p>

                        <h1>
                            {loadingQuestion
                                ? "Preparing your next question..."
                                : question}
                        </h1>
                    </motion.div>
                </AnimatePresence>

                <motion.div
                    className="answer-section"
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    <textarea
                        value={answer}
                        onChange={(event) => setAnswer(event.target.value)}
                        placeholder="Type your answer here..."
                        disabled={loadingQuestion || submitting || !question}
                    />

                    <motion.button
                        className="submit-answer-btn"
                        onClick={handleSubmit}
                        disabled={
                            loadingQuestion ||
                            submitting ||
                            !answer.trim() ||
                            !question
                        }
                        whileHover={{ scale: 1.02, y: -2 }}
                        whileTap={{ scale: 0.97 }}
                    >
                        {submitting
                            ? "AI is thinking..."
                            : currentQuestion === MAX_QUESTIONS - 1
                            ? "Finish Interview →"
                            : "Submit Answer →"}
                    </motion.button>
                </motion.div>

                <div className="question-dots">
                    {Array.from({ length: MAX_QUESTIONS }, (_, index) => (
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
                                    ? { scale: [1, 1.2, 1] }
                                    : {}
                            }
                            transition={{ duration: 1.5, repeat: Infinity }}
                        />
                    ))}
                </div>
            </main>
        </motion.div>
    );
}

export default InterviewRoom;
