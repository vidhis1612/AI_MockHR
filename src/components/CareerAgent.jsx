import { useEffect, useRef, useState } from "react";
import { supabase } from "../supabase";
import "./CareerAgent.css";

const STARTER_PROMPTS = [
    "Help me prepare for a software engineering interview.",
    "Teach me the STAR method with an example.",
    "Ask me one technical interview question.",
];

function CareerAgent({ user, interviewStats }) {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: "assistant",
            content: "Hi! I'm your AI Career Coach. I can help you practise interview questions, strengthen your answers, explain technical topics, and make a preparation plan. What would you like to work on?",
        },
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const scrollRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        if (isOpen) {
            scrollRef.current?.scrollTo({
                top: scrollRef.current.scrollHeight,
                behavior: "smooth",
            });
            inputRef.current?.focus();
        }
    }, [isOpen, messages, loading]);

    if (!user) return null;

    const sendMessage = async (value = input) => {
        const content = String(value || "").trim();
        if (!content || loading) return;
        if (content.length > 2500) {
            setError("Please keep your message under 2,500 characters.");
            return;
        }

        const nextMessages = [...messages, { role: "user", content }];
        setMessages(nextMessages);
        setInput("");
        setError("");
        setLoading(true);

        try {
            const { data: { session }, error: sessionError } = await supabase.auth.getSession();
            if (sessionError || !session?.access_token) {
                throw new Error("Your session has expired. Please sign in again.");
            }

            const response = await fetch("/api/agent", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${session.access_token}`,
                },
                body: JSON.stringify({
                    messages: nextMessages.slice(-12),
                    context: {
                        latestScore: Number.isFinite(Number(interviewStats?.latestScore))
                            ? Number(interviewStats.latestScore)
                            : null,
                    },
                }),
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(data.error || `The AI coach request failed (HTTP ${response.status}).`);
            }
            if (!data.reply) throw new Error("The AI coach returned an empty reply.");

            setMessages((current) => [...current, { role: "assistant", content: data.reply }]);
        } catch (requestError) {
            setError(requestError?.message || "Could not reach the AI coach. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        sendMessage();
    };

    return (
        <div className="career-agent-root">
            {isOpen && (
                <section className="career-agent-panel" aria-label="AI Career Coach chat">
                    <header className="career-agent-header">
                        <div className="career-agent-avatar" aria-hidden="true">✦</div>
                        <div className="career-agent-heading">
                            <strong>AI Career Coach</strong>
                            <span><i /> Ready to help you prepare</span>
                        </div>
                        <button
                            className="career-agent-close"
                            type="button"
                            onClick={() => setIsOpen(false)}
                            aria-label="Close AI Career Coach"
                        >
                            ×
                        </button>
                    </header>

                    <div className="career-agent-messages" ref={scrollRef} aria-live="polite">
                        {messages.map((message, index) => (
                            <div className={`career-agent-message ${message.role === "user" ? "is-user" : "is-assistant"}`} key={`${index}-${message.role}`}>
                                {message.content}
                            </div>
                        ))}
                        {loading && (
                            <div className="career-agent-message is-assistant career-agent-typing" role="status">
                                Thinking<span>…</span>
                            </div>
                        )}
                        {messages.length === 1 && !loading && (
                            <div className="career-agent-starters">
                                <span>Try asking</span>
                                {STARTER_PROMPTS.map((prompt) => (
                                    <button key={prompt} type="button" onClick={() => sendMessage(prompt)}>
                                        {prompt}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {error && <p className="career-agent-error" role="alert">{error}</p>}

                    <form className="career-agent-form" onSubmit={handleSubmit}>
                        <textarea
                            ref={inputRef}
                            value={input}
                            onChange={(event) => setInput(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === "Enter" && !event.shiftKey) {
                                    event.preventDefault();
                                    handleSubmit(event);
                                }
                            }}
                            placeholder="Ask your career coach…"
                            rows={2}
                            maxLength={2500}
                            aria-label="Message the AI Career Coach"
                            disabled={loading}
                        />
                        <button type="submit" disabled={loading || !input.trim()} aria-label="Send message">
                            {loading ? "…" : "↑"}
                        </button>
                    </form>
                    <p className="career-agent-disclaimer">AI can make mistakes. Verify important career advice.</p>
                </section>
            )}

            <button
                type="button"
                className={`career-agent-launcher ${isOpen ? "is-open" : ""}`}
                onClick={() => setIsOpen((open) => !open)}
                aria-expanded={isOpen}
                aria-label={isOpen ? "Close AI Career Coach" : "Open AI Career Coach"}
            >
                <span aria-hidden="true">{isOpen ? "×" : "✦"}</span>
                {!isOpen && <span className="career-agent-launcher-label">AI Coach</span>}
            </button>
        </div>
    );
}

export default CareerAgent;
