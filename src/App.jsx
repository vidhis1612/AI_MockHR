import { useEffect, useState } from "react";

import Home from "./pages/Home";
import InterviewSetup from "./InterviewSetup";
import InterviewRoom from "./InterviewRoom";
import InterviewResults from "./InterviewResults";
import SignIn from "./SignIn";
import SignUp from "./SignUp";

import { evaluateInterview } from "./scoringEngine";
import { supabase } from "./supabase";

const HISTORY_KEY_PREFIX = "aiMockHR_interviewHistory_";

function getHistoryKey(userId) {
    return `${HISTORY_KEY_PREFIX}${userId}`;
}

function loadInterviewHistory(userId) {
    if (!userId) return [];

    try {
        const saved = localStorage.getItem(getHistoryKey(userId));
        return saved ? JSON.parse(saved) : [];
    } catch (error) {
        console.error("Could not load interview history:", error);
        return [];
    }
}

function App() {
    const [currentPage, setCurrentPage] = useState("home");
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    const [interviewConfig, setInterviewConfig] = useState(null);
    const [interviewAnswers, setInterviewAnswers] = useState([]);
    const [interviewHistory, setInterviewHistory] = useState([]);

    /* =========================================
       AUTH SESSION
    ========================================= */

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

    /* =========================================
       USER-SPECIFIC INTERVIEW HISTORY
    ========================================= */

    useEffect(() => {
        if (!user?.id) {
            setInterviewHistory([]);
            return;
        }

        setInterviewHistory(loadInterviewHistory(user.id));
    }, [user?.id]);

    /* =========================================
       AUTH ACTIONS
    ========================================= */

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

    /* =========================================
       START INTERVIEW
    ========================================= */

    const handleStartInterview = (config) => {
        if (!user) {
            setCurrentPage("signin");
            return;
        }

        setInterviewConfig(config);
        setInterviewAnswers([]);
        setCurrentPage("room");
    };

    /* =========================================
       FINISH INTERVIEW
    ========================================= */

    const handleFinishInterview = (answers) => {
        const evaluation = evaluateInterview(answers);

        console.log("Interview Evaluation:", evaluation);

        setInterviewAnswers(evaluation.evaluatedAnswers);

        const newInterview = {
            id: Date.now(),
            score: evaluation.overallScore,
            communication: evaluation.communication,
            answerQuality: evaluation.answerQuality,
            technicalKnowledge: evaluation.technicalKnowledge,
            confidence: evaluation.confidence,
            jobRole: interviewConfig?.jobRole || "Not specified",
            interviewType: interviewConfig?.interviewType || "Not specified",
            experience: interviewConfig?.experience || "Not specified",
            questionsAnswered: answers?.length || 0,
            date: new Date().toISOString(),
        };

        const updatedHistory = [...interviewHistory, newInterview];

        setInterviewHistory(updatedHistory);

        if (user?.id) {
            try {
                localStorage.setItem(
                    getHistoryKey(user.id),
                    JSON.stringify(updatedHistory)
                );
            } catch (error) {
                console.error("Could not save interview history:", error);
            }
        }

        setCurrentPage("results");
    };

    /* =========================================
       RETAKE
    ========================================= */

    const handleRetakeInterview = () => {
        setInterviewAnswers([]);
        setCurrentPage("setup");
    };

    /* =========================================
       STATISTICS
    ========================================= */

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
    };

    /* =========================================
       AUTH LOADING
    ========================================= */

    if (authLoading) {
        return null;
    }

    /* =========================================
       PAGE RENDER
    ========================================= */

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
                    onRetake={handleRetakeInterview}
                    onHome={() => setCurrentPage("home")}
                />
            )}
        </>
    );
}

export default App;
