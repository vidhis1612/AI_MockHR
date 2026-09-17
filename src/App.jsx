import { useEffect, useState } from "react";

import Home from "./pages/Home";
import InterviewSetup from "./InterviewSetup";
import InterviewRoom from "./InterviewRoom";
import InterviewResults from "./InterviewResults";
import SignIn from "./SignIn";
import SignUp from "./SignUp";

import { getInterviewHistory, saveInterview } from "./interviewService";
import { supabase } from "./supabase";

const HISTORY_KEY_PREFIX = "aiMockHR_interviewHistory_";

function getHistoryKey(userId) {
    return `${HISTORY_KEY_PREFIX}${userId}`;
}

function loadLocalInterviewHistory(userId) {
    if (!userId) return [];

    try {
        const saved = localStorage.getItem(getHistoryKey(userId));
        return saved ? JSON.parse(saved) : [];
    } catch (error) {
        console.error("Could not load local interview history:", error);
        return [];
    }
}

function saveLocalInterviewHistory(userId, history) {
    if (!userId) return;

    try {
        localStorage.setItem(getHistoryKey(userId), JSON.stringify(history));
    } catch (error) {
        console.error("Could not save local interview history:", error);
    }
}

async function requestInterviewAnalysis(config, answers) {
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
            action: "evaluate",
            config,
            answers,
        }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.evaluatedAnswers) {
        throw new Error(data.error || "The AI could not analyze this interview.");
    }

    return data;
}

function App() {
    const [currentPage, setCurrentPage] = useState("home");
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [savingInterview, setSavingInterview] = useState(false);
    const [analysisError, setAnalysisError] = useState("");

    const [interviewConfig, setInterviewConfig] = useState(null);
    const [interviewAnswers, setInterviewAnswers] = useState([]);
    const [interviewHistory, setInterviewHistory] = useState([]);

    useEffect(() => {
        let mounted = true;

        const restoreSession = async () => {
            const { data, error } = await supabase.auth.getSession();

            if (!mounted) return;

            if (error) {
                console.error("Could not restore Supabase session:", error);
            }

            setUser(data?.session?.user ?? null);
            setAuthLoading(false);
        };

        restoreSession();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!mounted) return;

            const nextUser = session?.user ?? null;
            setUser(nextUser);

            if (!nextUser) {
                setInterviewConfig(null);
                setInterviewAnswers([]);
                setInterviewHistory([]);
                setCurrentPage("home");
            }
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, []);

    useEffect(() => {
        let mounted = true;

        const loadHistory = async () => {
            if (!user?.id) {
                setInterviewHistory([]);
                return;
            }

            setHistoryLoading(true);

            try {
                const history = await getInterviewHistory(user.id);

                if (mounted) {
                    setInterviewHistory(history);
                    saveLocalInterviewHistory(user.id, history);
                }
            } catch (error) {
                console.error("Could not load Supabase interview history:", error);

                if (mounted) {
                    setInterviewHistory(loadLocalInterviewHistory(user.id));
                }
            } finally {
                if (mounted) {
                    setHistoryLoading(false);
                }
            }
        };

        loadHistory();

        return () => {
            mounted = false;
        };
    }, [user?.id]);

    const handleLogin = (userData) => {
        setUser(userData);
        setCurrentPage("home");
    };

    const handleSignUp = (userData) => {
        setUser(userData);
        setCurrentPage("home");
    };

    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut();

        if (error) {
            console.error("Supabase sign-out error:", error);
            return;
        }

        setUser(null);
        setInterviewHistory([]);
        setInterviewConfig(null);
        setInterviewAnswers([]);
        setCurrentPage("home");
    };

    const handleStartInterview = (config) => {
        if (!user) {
            setCurrentPage("signin");
            return;
        }

        setAnalysisError("");
        setInterviewConfig(config);
        setInterviewAnswers([]);
        setCurrentPage("room");
    };

    const handleFinishInterview = async (answers) => {
        if (!user?.id) {
            setCurrentPage("signin");
            return;
        }

        setSavingInterview(true);
        setAnalysisError("");

        try {
            // Scores are generated from the actual transcript by the server-side
            // AI evaluator. There is deliberately no local/default scoring fallback.
            const evaluation = await requestInterviewAnalysis(
                interviewConfig,
                answers
            );

            setInterviewAnswers(evaluation.evaluatedAnswers);

            const savedInterview = await saveInterview({
                userId: user.id,
                config: interviewConfig,
                evaluation,
                answers,
            });

            const updatedHistory = [...interviewHistory, savedInterview];
            setInterviewHistory(updatedHistory);
            saveLocalInterviewHistory(user.id, updatedHistory);
            setCurrentPage("results");
        } catch (error) {
            console.error("Could not analyze interview:", error);
            setAnalysisError(
                error.message ||
                    "The AI analysis could not be completed. Please check the server AI configuration and try again."
            );
        } finally {
            setSavingInterview(false);
        }
    };

    const handleRetakeInterview = () => {
        setAnalysisError("");
        setInterviewAnswers([]);
        setCurrentPage("setup");
    };

    const totalInterviews = interviewHistory.length;

    const averageScore =
        totalInterviews > 0
            ? Math.round(
                  interviewHistory.reduce(
                      (total, interview) =>
                          total + Number(interview.score || 0),
                      0
                  ) / totalInterviews
              )
            : 0;

    const bestScore =
        totalInterviews > 0
            ? Math.max(
                  ...interviewHistory.map((interview) =>
                      Number(interview.score || 0)
                  )
              )
            : 0;

    const latestScore =
        totalInterviews > 0
            ? Number(
                  interviewHistory[interviewHistory.length - 1].score || 0
              )
            : 0;

    const progress = averageScore;

    let performanceStatus = "Not started";

    if (totalInterviews > 0) {
        if (averageScore >= 85) {
            performanceStatus = "Excellent";
        } else if (averageScore >= 70) {
            performanceStatus = "Good";
        } else if (averageScore >= 50) {
            performanceStatus = "Needs Improvement";
        } else {
            performanceStatus = "Keep Practicing";
        }
    }

    let trend = "—";

    if (interviewHistory.length >= 2) {
        const previousScore = Number(
            interviewHistory[interviewHistory.length - 2].score || 0
        );

        if (latestScore > previousScore) {
            trend = "Improving ↗";
        } else if (latestScore < previousScore) {
            trend = "Declining ↘";
        } else {
            trend = "Stable →";
        }
    }

    const interviewStats = {
        totalInterviews,
        averageScore,
        bestScore,
        latestScore,
        progress,
        performanceStatus,
        trend,
        historyLoading,
    };

    if (authLoading) {
        return null;
    }

    return (
        <>
            {currentPage === "home" && (
                <Home
                    onStartInterview={() =>
                        user
                            ? setCurrentPage("setup")
                            : setCurrentPage("signin")
                    }
                    onSignUp={() => setCurrentPage("signup")}
                    onSignIn={() => setCurrentPage("signin")}
                    user={user}
                    onLogout={handleLogout}
                    interviewStats={interviewStats}
                />
            )}

            {currentPage === "signin" && (
                <SignIn
                    onLogin={handleLogin}
                    onBack={() => setCurrentPage("home")}
                    onSignUp={() => setCurrentPage("signup")}
                />
            )}

            {currentPage === "signup" && (
                <SignUp
                    onSignUp={handleSignUp}
                    onBack={() => setCurrentPage("home")}
                    onSignIn={() => setCurrentPage("signin")}
                />
            )}

            {currentPage === "setup" && user && (
                <InterviewSetup
                    onBack={() => setCurrentPage("home")}
                    onStartInterview={handleStartInterview}
                />
            )}

            {currentPage === "room" && user && (
                <InterviewRoom
                    interviewConfig={interviewConfig}
                    onFinishInterview={handleFinishInterview}
                />
            )}

            {currentPage === "results" && user && (
                <InterviewResults
                    interviewConfig={interviewConfig}
                    interviewAnswers={interviewAnswers}
                    analysisError={analysisError}
                    onRetake={handleRetakeInterview}
                    onHome={() => setCurrentPage("home")}
                />
            )}

            {analysisError && currentPage === "room" && (
                <div className="analysis-error-toast" role="alert">
                    <strong>AI analysis could not be completed.</strong>
                    <span>{analysisError}</span>
                </div>
            )}

            {savingInterview && (
                <div className="saving-interview-toast">
                    Analyzing your answers with AI…
                </div>
            )}
        </>
    );
}

export default App;
