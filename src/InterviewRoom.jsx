import { motion, AnimatePresence } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import questionBank from "./questionBank";
import { supabase } from "./supabase";
import "./interview-room.css";
import ThemeToggle from "./ThemeToggle";
import { loadRoomProgress, saveRoomProgress, clearRoomProgress } from "./roomProgress";

const MCQ_COUNT = 4;
const OPEN_QUESTION_COUNT = 6;
const TOTAL_QUESTIONS = MCQ_COUNT + OPEN_QUESTION_COUNT;
const REQUEST_TIMEOUT_MS = 35000;

function InterviewRoom({ interviewConfig, userId, onFinishInterview, theme, onToggleTheme }) {
    const fallbackQuestions = useMemo(
        () =>
            questionBank[interviewConfig?.jobRole]?.[
                interviewConfig?.interviewType
            ] || [],
        [interviewConfig]
    );

    const [restoredProgress] = useState(() => loadRoomProgress(userId, interviewConfig));
    const [phase, setPhase] = useState(restoredProgress?.phase || "mcq");
    const [mcqs, setMcqs] = useState(restoredProgress?.mcqs ?? []);
    const [currentMcq, setCurrentMcq] = useState(restoredProgress?.currentMcq ?? 0);
    const [selectedOption, setSelectedOption] = useState(restoredProgress?.selectedOption ?? null);
    const [mcqAnswers, setMcqAnswers] = useState(restoredProgress?.mcqAnswers ?? []);
    const [currentQuestion, setCurrentQuestion] = useState(restoredProgress?.currentQuestion ?? 0);
    const [question, setQuestion] = useState(restoredProgress?.question ?? "");
    const [answer, setAnswer] = useState(restoredProgress?.answer ?? "");
    const [answers, setAnswers] = useState(restoredProgress?.answers ?? []);
    const [loadingMcqs, setLoadingMcqs] = useState(!restoredProgress);
    const [loadingQuestion, setLoadingQuestion] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [finishing, setFinishing] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [showFinishConfirm, setShowFinishConfirm] = useState(false);
    const mcqAbortRef = useRef(null);
    const questionAbortRef = useRef(null);

    const requestMcqs = async () => {
        mcqAbortRef.current?.abort();
        const controller = new AbortController();
        mcqAbortRef.current = controller;
        let timedOut = false;
        const timeout = setTimeout(() => {
            timedOut = true;
            controller.abort();
        }, REQUEST_TIMEOUT_MS);
        setLoadingMcqs(true);
        setError("");

        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session?.access_token) throw new Error("Your session has expired. Please sign in again.");

            const response = await fetch("/api/interview", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
                body: JSON.stringify({ action: "mcqs", config: interviewConfig }),
                signal: controller.signal,
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok || !Array.isArray(data.questions) || !data.questions.length) {
                throw new Error(data.error || "MCQ questions are unavailable.");
            }
            if (controller.signal.aborted) return;
            setMcqs(data.questions.slice(0, MCQ_COUNT));
            setCurrentMcq(0);
            setSelectedOption(null);
        } catch (requestError) {
            if (requestError?.name === "AbortError" && !timedOut) return;
            console.error("MCQ request failed:", requestError);
            setError(timedOut
                ? "Loading multiple-choice questions timed out. Please retry."
                : requestError.message || "Could not load the multiple-choice questions.");
        } finally {
            clearTimeout(timeout);
            if (mcqAbortRef.current === controller) {
                mcqAbortRef.current = null;
                setLoadingMcqs(false);
            }
        }
    };

    const requestNextQuestion = async (history, questionNumber) => {
        questionAbortRef.current?.abort();
        const controller = new AbortController();
        questionAbortRef.current = controller;
        let timedOut = false;
        const timeout = setTimeout(() => {
            timedOut = true;
            controller.abort();
        }, REQUEST_TIMEOUT_MS);
        setLoadingQuestion(true);
        setError("");
        setNotice("");

        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session?.access_token) throw new Error("Your session has expired. Please sign in again.");

            const response = await fetch("/api/interview", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
                body: JSON.stringify({ config: interviewConfig, history, questionNumber, maxQuestions: OPEN_QUESTION_COUNT }),
                signal: controller.signal,
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok || !data.question) throw new Error(data.error || "AI interviewer is unavailable.");
            if (controller.signal.aborted) return;
            setQuestion(data.question);
        } catch (requestError) {
            if (requestError?.name === "AbortError" && !timedOut) return;

            console.error("AI interviewer request failed:", requestError);
            const fallbackQuestion = fallbackQuestions[questionNumber - 1];
            if (fallbackQuestion) {
                setQuestion(fallbackQuestion);
                setNotice(
                    timedOut
                        ? "The AI interviewer timed out, so a fallback question was used."
                        : `${requestError?.message || "The AI interviewer was unavailable."} A fallback question was used.`
                );
            } else {
                const genericFallbacks = [
                    "Tell me about yourself and your background.",
                    "Why are you interested in this role?",
                    "What is one project you are proud of and why?",
                    "Describe a challenging problem you solved.",
                    "How do you approach learning something new?",
                    "What would you bring to this role?",
                ];
                setQuestion(
                    genericFallbacks[questionNumber - 1] || "Tell me about yourself."
                );
                setNotice(
                    timedOut
                        ? "The AI interviewer timed out, so a fallback question was used."
                        : `${requestError?.message || "The AI interviewer was unavailable."} A fallback question was used.`
                );
            }
        } finally {
            clearTimeout(timeout);
            if (questionAbortRef.current === controller) {
                questionAbortRef.current = null;
                setLoadingQuestion(false);
            }
        }
    };

    useEffect(() => {
        if (restoredProgress) {
            return () => {
                mcqAbortRef.current?.abort();
                questionAbortRef.current?.abort();
            };
        }
        setPhase("mcq");
        setMcqs([]);
        setCurrentMcq(0);
        setSelectedOption(null);
        setMcqAnswers([]);
        setCurrentQuestion(0);
        setAnswer("");
        setAnswers([]);
        setQuestion("");
        setFinishing(false);
        setNotice("");
        setShowFinishConfirm(false);
        requestMcqs();
        return () => {
            mcqAbortRef.current?.abort();
            questionAbortRef.current?.abort();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [interviewConfig]);

    useEffect(() => {
        saveRoomProgress(userId, interviewConfig, {
            phase, mcqs, currentMcq, selectedOption, mcqAnswers,
            currentQuestion, question, answer, answers,
        });
    }, [userId, interviewConfig, phase, mcqs, currentMcq, selectedOption, mcqAnswers, currentQuestion, question, answer, answers]);

    const startOpenQuestions = async () => {
        setPhase("open");
        setCurrentQuestion(0);
        setAnswer("");
        await requestNextQuestion([], 1);
    };

    const handleMcqNext = async () => {
        if (selectedOption === null || submitting || loadingMcqs || !mcqs[currentMcq]) return;
        const current = mcqs[currentMcq];
        const nextMcqAnswers = [...mcqAnswers, { id: current.id, selectedIndex: selectedOption }];
        setMcqAnswers(nextMcqAnswers);
        setSelectedOption(null);
        if (currentMcq >= mcqs.length - 1) {
            setSubmitting(true);
            try { await startOpenQuestions(); } finally { setSubmitting(false); }
            return;
        }
        setCurrentMcq((previous) => previous + 1);
    };

    const handleOpenSubmit = async () => {
        if (!answer.trim() || submitting || loadingQuestion || !question || finishing) return;
        const newAnswer = { question, answer: answer.trim() };
        const updatedAnswers = [...answers, newAnswer];
        setAnswers(updatedAnswers);
        setAnswer("");

        if (updatedAnswers.length >= OPEN_QUESTION_COUNT) {
            setFinishing(true);
            setError("");
            try {
                await onFinishInterview([
                    ...updatedAnswers,
                    { type: "mcqSubmission", mcqAnswers },
                ]);
                clearRoomProgress(userId);
            } finally {
                setFinishing(false);
            }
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

    // Early finish is deliberate: the current selected MCQ or written draft is
    // included only after confirmation; later, untouched questions are not scored.
    const pendingMcqs = () => {
        if (phase !== "mcq" || selectedOption === null || !mcqs[currentMcq]) return mcqAnswers;
        return [...mcqAnswers, { id: mcqs[currentMcq].id, selectedIndex: selectedOption }];
    };

    const pendingWrittenAnswers = () => {
        if (phase !== "open" || !answer.trim() || !question) return answers;
        return [...answers, { question, answer: answer.trim() }];
    };

    const finishEarly = async () => {
        const completedMcqs = pendingMcqs();
        const completedWritten = pendingWrittenAnswers();
        if (!completedMcqs.length && !completedWritten.length) return;
        setShowFinishConfirm(false);
        setFinishing(true);
        setError("");
        setNotice("");
        try {
            await onFinishInterview([
                ...completedWritten,
                { type: "mcqSubmission", mcqAnswers: completedMcqs },
            ]);
            clearRoomProgress(userId);
        } finally {
            setFinishing(false);
        }
    };

    const canFinishEarly = !finishing && !submitting && !loadingMcqs && !loadingQuestion &&
        (mcqAnswers.length > 0 || selectedOption !== null || answers.length > 0 || Boolean(answer.trim()));
    const answersToFinish = pendingMcqs().length + pendingWrittenAnswers().length;

    const isMcqPhase = phase === "mcq";
    const currentNumber = isMcqPhase ? currentMcq + 1 : MCQ_COUNT + currentQuestion + 1;
    const progress = Math.min((currentNumber / TOTAL_QUESTIONS) * 100, 100);
    const currentMcqQuestion = mcqs[currentMcq];

    return (
        <motion.div className="interview-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <motion.header className="interview-header" initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                <div className="interview-logo">AI<span>MockHR</span></div>
                <div className="interview-header-actions"><div className="question-counter">Question {currentNumber} of {TOTAL_QUESTIONS}</div><ThemeToggle theme={theme} onToggleTheme={onToggleTheme} /></div>
            </motion.header>
            <div className="interview-progress">
                <motion.div className="interview-progress-fill" animate={{ width: `${progress}%` }} transition={{ duration: 0.5, ease: "easeOut" }} />
            </div>
            <main className="interview-container">
                <motion.div className="interview-info" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                    <span>{interviewConfig?.jobRole}</span>
                    <span>{interviewConfig?.interviewType}</span>
                    {String(interviewConfig?.experience || "").trim() && <span>{interviewConfig.experience}</span>}
                    <span>{interviewConfig?.difficulty || "Medium"} Difficulty</span>
                    <span>{isMcqPhase ? "MCQ Round" : "AI Interview Round"}</span>
                </motion.div>
                {error && (
                    <motion.div className="interview-inline-error" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
                        <span>{error}</span>
                        {isMcqPhase && !mcqs.length && <button type="button" className="retry-mcq-btn" onClick={requestMcqs} disabled={loadingMcqs}>{loadingMcqs ? "Loading..." : "Retry MCQs"}</button>}
                    </motion.div>
                )}
                {notice && !error && (
                    <div className="interview-inline-notice" role="status">
                        <span>{notice}</span>
                    </div>
                )}
                {finishing && (
                    <motion.div className="interview-inline-error" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
                        <strong>Analyzing your complete interview…</strong>
                        <span>Evaluating your submitted answers. Only completed questions will count. Please keep this page open.</span>
                    </motion.div>
                )}
                <AnimatePresence mode="wait">
                    {isMcqPhase ? (
                        <motion.div key={`mcq-${currentMcq}`} className="ai-interviewer mcq-interviewer" initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20, scale: 0.97 }} transition={{ duration: 0.4 }}>
                            <div className="mcq-badge">KNOWLEDGE CHECK</div>
                            <motion.p className="ai-label" animate={{ opacity: [1, 0.6, 1] }} transition={{ duration: 2, repeat: Infinity }}>MULTIPLE CHOICE</motion.p>
                            <h1>{loadingMcqs || !currentMcqQuestion ? "Preparing your MCQ..." : currentMcqQuestion.question}</h1>
                            {currentMcqQuestion && <div className="mcq-options" role="radiogroup">
                                {currentMcqQuestion.options.map((option, index) => (
                                    <button type="button" key={`${currentMcqQuestion.id}-${index}`} className={`mcq-option ${selectedOption === index ? "selected" : ""}`} onClick={() => setSelectedOption(index)} role="radio" aria-checked={selectedOption === index} disabled={submitting || finishing}>
                                        <span className="mcq-option-letter">{String.fromCharCode(65 + index)}</span><span>{option}</span>
                                    </button>
                                ))}
                            </div>}
                        </motion.div>
                    ) : (
                        <motion.div key={`${currentQuestion}-${question}`} className="ai-interviewer" initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20, scale: 0.97 }} transition={{ duration: 0.4 }}>
                            <motion.div className="ai-avatar" animate={{ y: [0, -7, 0], rotate: [0, 2, -2, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>🤖</motion.div>
                            <motion.p className="ai-label" animate={{ opacity: [1, 0.6, 1] }} transition={{ duration: 2, repeat: Infinity }}>AI INTERVIEWER</motion.p>
                            <h1>{loadingQuestion ? "Preparing your next question..." : question}</h1>
                        </motion.div>
                    )}
                </AnimatePresence>
                {isMcqPhase ? (
                    <motion.div className="answer-section" initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
                        <motion.button className="submit-answer-btn" onClick={handleMcqNext} disabled={loadingMcqs || submitting || finishing || selectedOption === null || !currentMcqQuestion} whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.97 }}>
                            {submitting ? "Preparing interview..." : currentMcq >= mcqs.length - 1 ? "Continue to AI Interview →" : "Next Question →"}
                        </motion.button>
                        <button type="button" className="finish-interview-btn" onClick={() => setShowFinishConfirm(true)} disabled={!canFinishEarly}>Finish Interview</button>
                    </motion.div>
                ) : (
                    <motion.div className="answer-section" initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
                        <textarea value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="Type your answer here..." disabled={loadingQuestion || submitting || finishing || !question} />
                        <motion.button className="submit-answer-btn" onClick={handleOpenSubmit} disabled={loadingQuestion || submitting || finishing || !answer.trim() || !question} whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.97 }}>
                            {finishing ? "Analyzing Interview..." : submitting ? "AI is thinking..." : currentQuestion === OPEN_QUESTION_COUNT - 1 ? "Finish Interview →" : "Submit Answer →"}
                        </motion.button>
                        <button type="button" className="finish-interview-btn" onClick={() => setShowFinishConfirm(true)} disabled={!canFinishEarly}>Finish Interview</button>
                    </motion.div>
                )}
                <div className="question-dots">
                    {Array.from({ length: TOTAL_QUESTIONS }, (_, index) => (
                        <motion.div key={index} className={index === currentNumber - 1 ? "question-dot active" : index < currentNumber - 1 ? "question-dot completed" : "question-dot"} animate={index === currentNumber - 1 ? { scale: [1, 1.2, 1] } : {}} transition={{ duration: 1.5, repeat: Infinity }} />
                    ))}
                </div>
                <AnimatePresence>
                    {showFinishConfirm && (
                        <motion.div className="finish-confirm-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(event) => { if (event.target === event.currentTarget) setShowFinishConfirm(false); }}>
                            <motion.div className="finish-confirm-card" role="dialog" aria-modal="true" aria-labelledby="finish-confirm-title" initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.96 }}>
                                <h2 id="finish-confirm-title">Finish your interview now?</h2>
                                <p>You will submit <strong>{answersToFinish}</strong> answered question{answersToFinish === 1 ? "" : "s"} out of {TOTAL_QUESTIONS}. Unanswered questions will not be scored.</p>
                                {(selectedOption !== null && isMcqPhase || (!isMcqPhase && answer.trim())) && <p className="finish-confirm-draft">Your current {isMcqPhase ? "selected option" : "written answer"} will also be included.</p>}
                                <div className="finish-confirm-actions">
                                    <button type="button" className="finish-cancel-btn" autoFocus onClick={() => setShowFinishConfirm(false)}>Keep answering</button>
                                    <button type="button" className="finish-proceed-btn" onClick={finishEarly}>Finish & view results</button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </motion.div>
    );
}

export default InterviewRoom;
