import { motion } from "motion/react";
import "./InterviewResults.css";
import ThemeToggle from "./ThemeToggle";

function InterviewResults({
    interviewConfig,
    interviewAnswers,
    interviewAnalysis,
    analysisError,
    hasPendingSave = false,
    savingInterview = false,
    onRetrySave,
    onRetake,
    onHome,
    theme,
    onToggleTheme,
}) {
    const totalAnswers = Number(interviewAnalysis?.totalQuestions ?? interviewAnswers?.length ?? 0);
    const hasAnalysis = Boolean(interviewAnalysis);
    const isLocalFallback = interviewAnalysis?.analysisMode === "local-fallback";
    const isMcqOnly = interviewAnalysis?.analysisMode === "mcq-only";
    const warning = interviewAnalysis?.analysisWarning;

    const getAverage = (key) => {
        if (!interviewAnswers?.length) return 0;
        return Math.round(
            interviewAnswers.reduce((total, answer) => total + Number(answer[key] || 0), 0) / interviewAnswers.length
        );
    };

    const overallScore = hasAnalysis ? Number(interviewAnalysis.overallScore || 0) : getAverage("score");
    const communicationScore = hasAnalysis ? Number(interviewAnalysis.communication || 0) : getAverage("communication");
    const answerQualityScore = hasAnalysis ? Number(interviewAnalysis.answerQuality || 0) : getAverage("answerQuality");
    const technicalScore = hasAnalysis ? Number(interviewAnalysis.technicalKnowledge || 0) : getAverage("technicalKnowledge");
    const confidenceScore = hasAnalysis ? Number(interviewAnalysis.confidence || 0) : getAverage("confidence");

    const getPerformanceLabel = (score) => {
        if (score >= 85) return "Excellent Performance";
        if (score >= 70) return "Good Performance";
        if (score >= 50) return "Needs Improvement";
        return "Keep Practicing";
    };

    return (
        <div className="results-page">
            <header className="results-header">
                <div className="results-logo">AI<span>MockHR</span></div>
                <div className="results-header-actions"><div className="results-header-text">Interview Results</div><ThemeToggle theme={theme} onToggleTheme={onToggleTheme} /></div>
            </header>

            <main className="results-container">
                <motion.section className="results-title" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <p className="results-label">INTERVIEW COMPLETED</p>
                    <h1>{isMcqOnly ? "Quiz results 🎯" : isLocalFallback ? "Interview assessment 🎯" : "Interview analysis 🎯"}</h1>
                    <p>
                        {isMcqOnly ? "Review the multiple-choice questions you answered in your " : isLocalFallback ? "A local transcript assessment of your actual answers from the " : "AI analysis of your actual answers from the "}
                        {interviewConfig?.jobRole || "selected role"} interview.
                    </p>
                </motion.section>

                {warning && (
                    <div className="results-analysis-error" role="alert">
                        <strong>
                            {isLocalFallback ? "AI analysis unavailable — fallback used" : hasAnalysis ? "Interview history warning" : "AI analysis unavailable"}
                        </strong>
                        <span>{warning}</span>
                        <small>
                            {isLocalFallback
                                ? "No fabricated AI score was shown. The displayed assessment was calculated from the submitted transcript and MCQ answers so the completed interview is not lost."
                                : hasAnalysis
                                ? "The score and feedback shown here came from the completed interview assessment."
                                : "No fabricated score has been shown."}
                        </small>
                    </div>
                )}

                {analysisError && (
                    <div className="results-analysis-error" role="alert">
                        <strong>{hasAnalysis ? "Interview history was not saved" : "Interview assessment unavailable"}</strong>
                        <span>{analysisError}</span>
                    </div>
                )}

                {hasAnalysis ? (
                    <>
                        <motion.section className="overall-score-card" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
                            <div className="score-circle" style={{ "--score": `${overallScore}%` }}>
                                <div className="score-number">{overallScore}</div>
                                <span>/ 100</span>
                            </div>
                            <div className="score-info">
                                <p className="section-eyebrow">{isMcqOnly ? "QUIZ ASSESSMENT" : isLocalFallback ? "LOCAL ASSESSMENT" : "AI ASSESSMENT"}</p>
                                <h2>Overall Performance</h2>
                                <p>{interviewAnalysis.performanceSummary || "The completed interview transcript was assessed."}</p>
                                <div className="performance-badge">{getPerformanceLabel(overallScore)}</div>
                            </div>
                        </motion.section>

                        {!isMcqOnly && <section className="performance-section">
                            <div className="section-heading">
                                <div>
                                    <p className="section-eyebrow">EVIDENCE-BASED BREAKDOWN</p>
                                    <h2>Performance Breakdown</h2>
                                    <p className="results-description">Scores are generated from the content of your answers, not preset values.</p>
                                </div>
                            </div>
                            <div className="performance-grid">
                                <PerformanceCard title="Communication" score={communicationScore} icon="🗣️" />
                                <PerformanceCard title="Answer Quality" score={answerQualityScore} icon="💡" />
                                <PerformanceCard title="Technical Knowledge" score={technicalScore} icon="🧠" />
                                <PerformanceCard title="Confidence" score={confidenceScore} icon="🎯" />
                            </div>
                        </section>}

                        <motion.section className="ai-insights-section" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                            <div className="ai-insights-header">
                                <div className="ai-insights-icon">🧠</div>
                                <div>
                                    <p className="section-eyebrow">{isMcqOnly ? "MCQ INSIGHTS" : isLocalFallback ? "INTERVIEW INSIGHTS" : "PERSONALIZED BY AI"}</p>
                                    <h2>{isMcqOnly ? "Quiz takeaways" : isLocalFallback ? "Interview Insights" : "AI Insights"}</h2>
                                    <p className="results-description">{isMcqOnly ? "Review the questions you answered before finishing early." : "Three focused takeaways from your actual interview performance."}</p>
                                </div>
                            </div>
                            <div className="ai-insights-grid">
                                <InsightCard icon="✦" label="Your strongest skill" value={interviewAnalysis.strongestSkill || "No strongest skill was identified."} />
                                <InsightCard icon="↗" label="Skill to improve" value={interviewAnalysis.skillToImprove || "No specific improvement area was identified."} />
                                <InsightCard icon="→" label="Recommended next step" value={interviewAnalysis.recommendedNextStep || "Practice another interview and review the feedback above."} />
                            </div>
                        </motion.section>

                        <section className="feedback-grid">
                            <FeedbackCard className="strengths-card" icon="✓" title="Your Strengths" items={interviewAnalysis.strengths} emptyText="No specific strength was identified strongly enough from the transcript." eyebrow={isMcqOnly ? "QUIZ SUMMARY" : isLocalFallback ? "ASSESSMENT IDENTIFIED" : "AI IDENTIFIED"} />
                            <FeedbackCard className="improvement-card" icon="↗" title="Areas to Improve" items={interviewAnalysis.improvements} emptyText="No major improvement area was identified from the transcript." eyebrow={isMcqOnly ? "QUIZ SUMMARY" : isLocalFallback ? "ASSESSMENT IDENTIFIED" : "AI IDENTIFIED"} />
                        </section>

                        {Array.isArray(interviewAnalysis?.mcqResults) && interviewAnalysis.mcqResults.length > 0 && (
                            <section className="answer-review-section">
                                <div className="section-heading">
                                    <p className="section-eyebrow">MULTIPLE-CHOICE REVIEW</p>
                                    <h2>Your quiz answers</h2>
                                    <p className="results-description">Only the MCQs you submitted are listed here.</p>
                                </div>
                                <div className="answer-review-list">
                                    {interviewAnalysis.mcqResults.map((item, index) => (
                                        <article className="answer-review-card" key={item.id || index}>
                                            <div className="answer-review-top"><span>MCQ {index + 1}</span><strong>{item.isCorrect ? "Correct" : "Review"}</strong></div>
                                            <h3>{item.question}</h3>
                                            <div className="candidate-answer">
                                                <span>Your selection</span>
                                                <p>{Number.isInteger(item.selectedIndex) && item.selectedIndex >= 0 ? `${String.fromCharCode(65 + item.selectedIndex)} — ${item.options?.[item.selectedIndex] || ""}` : "Not answered"}</p>
                                            </div>
                                            <div className="answer-feedback"><strong>Correct answer</strong><p>{String.fromCharCode(65 + item.correctIndex)} — {item.options?.[item.correctIndex] || "Correct option"}</p></div>
                                        </article>
                                    ))}
                                </div>
                            </section>
                        )}

                        {!isMcqOnly && <section className="answer-review-section">
                            <div className="section-heading">
                                <p className="section-eyebrow">{isLocalFallback ? "QUESTION-BY-QUESTION" : "QUESTION-BY-QUESTION"}</p>
                                <h2>{isLocalFallback ? "Answer Review" : "AI Answer Review"}</h2>
                                <p className="results-description">Each answer is assessed against the question that was actually asked.</p>
                            </div>
                            <div className="answer-review-list">
                                {interviewAnswers.map((item, index) => (
                                    <article className="answer-review-card" key={`${item.question}-${index}`}>
                                        <div className="answer-review-top">
                                            <span>Question {index + 1}</span>
                                            <strong>{Number(item.score || 0)}/100</strong>
                                        </div>
                                        <h3>{item.question}</h3>
                                        <div className="candidate-answer">
                                            <span>Your answer</span>
                                            <p>{item.answer || "No answer provided."}</p>
                                        </div>
                                        <div className="mini-metrics">
                                            <Metric label="Communication" value={item.communication} />
                                            <Metric label="Answer quality" value={item.answerQuality} />
                                            <Metric label="Technical" value={item.technicalKnowledge} />
                                            <Metric label="Confidence" value={item.confidence} />
                                        </div>
                                        <div className="answer-feedback">
                                            <strong>{isLocalFallback ? "Assessment feedback" : "AI feedback"}</strong>
                                            <p>{item.feedback}</p>
                                        </div>
                                        {item.suggestedAnswer && <div className="answer-suggestion"><strong>Illustrative stronger answer</strong><p>{item.suggestedAnswer}</p></div>}
                                    </article>
                                ))}
                            </div>
                        </section>}
                    </>
                ) : (
                    <section className="analysis-empty-card">
                        <div className="analysis-empty-icon">AI</div>
                        <h2>Your interview is complete, but analysis is not available yet.</h2>
                        <p>{analysisError || "The interview could not be assessed. Please retry the interview."}</p>
                    </section>
                )}

                <section className="answers-completed">
                    <div className="answers-completed-icon">✓</div>
                    <strong>{totalAnswers}</strong>
                    <div><p>Questions answered</p><small>Completed during this interview</small></div>
                </section>

                <section className="interview-summary">
                    <div><span>Job Role</span><strong>{interviewConfig?.jobRole || "Not specified"}</strong></div>
                    <div><span>Interview Type</span><strong>{interviewConfig?.interviewType || "Not specified"}</strong></div>
                    <div><span>Experience</span><strong>{interviewConfig?.experience || "Not specified"}</strong></div>
                    <div><span>Difficulty</span><strong>{interviewConfig?.difficulty || "Medium"}</strong></div>
                </section>

                <div className="results-actions">
                    {hasPendingSave && (
                        <button type="button" className="retake-btn" onClick={onRetrySave} disabled={savingInterview}>
                            {savingInterview ? "Saving to your account..." : "Retry saving interview"}
                        </button>
                    )}
                    <button className="retake-btn" onClick={onRetake}>Retake Interview</button>
                    <button className="home-results-btn" onClick={onHome}>Back to Home</button>
                </div>
            </main>
        </div>
    );
}

function InsightCard({ icon, label, value }) {
    return <article className="ai-insight-card"><div className="ai-insight-card-icon">{icon}</div><div><p>{label}</p><strong>{value}</strong></div></article>;
}

function PerformanceCard({ title, score, icon }) {
    return (
        <article className="performance-card">
            <div className="performance-card-top"><div className="performance-icon">{icon}</div><div className="performance-score">{score}</div></div>
            <h3>{title}</h3>
            <div className="score-bar"><motion.div className="score-fill" initial={{ width: 0 }} animate={{ width: `${score}%` }} transition={{ duration: 0.8 }} /></div>
        </article>
    );
}

function FeedbackCard({ className, icon, title, items, emptyText, eyebrow }) {
    return (
        <article className={`feedback-card ${className}`}>
            <div className="feedback-icon">{icon}</div>
            <div><p className="section-eyebrow">{eyebrow}</p><h2>{title}</h2></div>
            <ul>{(items?.length ? items : [emptyText]).map((item, index) => <li key={`${title}-${index}`}>{item}</li>)}</ul>
        </article>
    );
}

function Metric({ label, value }) {
    return <div><span>{label}</span><strong>{Number(value || 0)}</strong></div>;
}

export default InterviewResults;
