import { useState } from "react";
import "./InterviewHistory.css";
import ThemeToggle from "./ThemeToggle";

const letter = (index) => Number.isInteger(index) && index >= 0 && index < 4
    ? String.fromCharCode(65 + index) : "Not answered";

function McqReview({ result, index }) {
    const options = Array.isArray(result.options) ? result.options : [];
    const selected = options[result.selectedIndex];
    const correct = options[result.correctIndex];
    return (
        <article className="history-answer-card">
            <div className="history-review-heading">
                <span>MCQ {index + 1}</span>
                <strong className={result.isCorrect ? "history-correct" : "history-incorrect"}>{result.isCorrect ? "Correct" : "Needs review"}</strong>
            </div>
            <h3>{result.question}</h3>
            <p><b>Your answer:</b> {letter(result.selectedIndex)}{selected ? ` — ${selected}` : ""}</p>
            <p><b>Correct answer:</b> {letter(result.correctIndex)}{correct ? ` — ${correct}` : ""}</p>
            <p className="history-guidance">{result.isCorrect ? "You selected the strongest available answer." : "Compare your choice with the correct response and consider the reasoning behind it."}</p>
        </article>
    );
}

function WrittenReview({ result, index }) {
    return (
        <article className="history-answer-card">
            <div className="history-review-heading"><span>Written question {index + 1}</span><strong>{Number(result.score || 0)}/100</strong></div>
            <h3>{result.question}</h3>
            <div className="history-your-answer"><b>Your answer</b><p>{result.answer || "No answer recorded."}</p></div>
            <div className="history-feedback"><b>How to improve your answer</b><p>{result.feedback || "Connect your answer directly to the question. Explain your actions, reasons and a concrete outcome."}</p><p><b>{result.suggestedAnswer ? "Illustrative stronger answer" : "Suggested answer structure"}</b></p><p>{result.suggestedAnswer || "Answer the question directly, explain your reasoning, give a specific example from your real experience, and close with the result or lesson learned."}</p></div>
        </article>
    );
}

export default function InterviewHistory({ history = [], loading = false, onBack, theme, onToggleTheme }) {
    const [selectedId, setSelectedId] = useState(null);
    const latestFirst = [...history].reverse();
    const selected = latestFirst.find((item) => item.id === selectedId);
    const mcqs = selected?.mcqResults || [];
    const answers = selected?.evaluatedAnswers || [];

    return (
        <main className={`history-page${theme === "dark" ? " history-dark" : ""}`}>
            <div className="history-shell">
                <div className="history-toolbar"><button className="history-back" type="button" onClick={() => selected ? setSelectedId(null) : onBack()}>← {selected ? "All interviews" : "Back to home"}</button><ThemeToggle theme={theme} onToggleTheme={onToggleTheme} /></div>
                <h1>{selected ? "Your answer review" : "My interviews & quiz review"}</h1>
                <p className="history-subtitle">{selected ? "Compare what you submitted with the available correct answers and personalized feedback." : "Select a completed interview to review its multiple-choice and written questions."}</p>
                {selected?.analysisMode === "local-fallback" && <p className="history-guidance" role="status">Local assessment · AI analysis was unavailable. {selected.analysisWarning}</p>}
                {!selected ? (
                    <>
                        {loading && <p role="status">Loading interview history…</p>}
                        {!loading && !latestFirst.length && <div className="history-empty">No completed interviews yet. Finish an interview to review your answers here.</div>}
                        <div className="history-list">
                            {latestFirst.map((item) => (
                                <button className="history-session" key={item.id} type="button" onClick={() => setSelectedId(item.id)}>
                                    <span><b>{item.jobRole || "Interview"}</b><small>{item.interviewType || "Practice"} · {item.questionsAnswered || 0} {item.questionsAnswered === 1 ? "question" : "questions"}</small>{item.analysisMode === "local-fallback" && <small>Local assessment · AI unavailable</small>}{String(item.id || "").startsWith("local-") && <small role="status">Not saved to your account · available in this tab only</small>}</span>
                                    <strong>{Number(item.score || 0)}/100</strong>
                                    <span className="history-open">Review answers →</span>
                                </button>
                            ))}
                        </div>
                    </>
                ) : (
                    <>
                        <div className="history-session-summary"><strong>{selected.jobRole}</strong><span>{selected.interviewType} · Score: {Number(selected.score || 0)}/100</span></div>
                        {mcqs.length > 0 && <><h2>Multiple-choice questions</h2><div className="history-review-list">{mcqs.map((item, index) => <McqReview key={item.id || index} result={item} index={index} />)}</div></>}
                        {answers.length > 0 && <><h2>Written interview questions</h2><div className="history-review-list">{answers.map((item, index) => <WrittenReview key={`${item.question}-${index}`} result={item} index={index} />)}</div></>}
                        {!mcqs.length && !answers.length && <div className="history-empty">Detailed answers are not available for this session. Earlier interviews saved only as local score summaries cannot be reconstructed. Once the Supabase interviews table is configured, new sessions will save their answers for review.</div>}
                    </>
                )}
            </div>
        </main>
    );
}

