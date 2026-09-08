import { useEffect, useState } from "react";

import Home from "./pages/Home";
import InterviewSetup from "./InterviewSetup";
import InterviewRoom from "./InterviewRoom";
import InterviewResults from "./InterviewResults";
import SignIn from "./SignIn";
import SignUp from "./SignUp";
import { supabase } from "./supabase";

function App() {
    const [currentPage, setCurrentPage] = useState("home");

    const [user, setUser] = useState(null);

    const [authLoading, setAuthLoading] = useState(true);

    const [authRedirectError, setAuthRedirectError] = useState("");

    const [interviewConfig, setInterviewConfig] = useState(null);

    const [interviewAnswers, setInterviewAnswers] = useState([]);

    /* =========================================
       AUTH REDIRECT ERRORS
    ========================================= */

    useEffect(() => {
        const params = new URLSearchParams(
            window.location.hash.startsWith("#")
                ? window.location.hash.slice(1)
                : window.location.hash
        );

        const errorCode = params.get("error_code");
        const errorDescription = params.get("error_description");

        if (!errorCode && !errorDescription) {
            return;
        }

        let message =
            errorDescription ||
            "Authentication failed. Please try again.";

        if (errorCode === "otp_expired") {
            message =
                "This confirmation link has expired or has already been used. Please resend the confirmation email and use the newest link.";
        }

        setAuthRedirectError(message);
        setCurrentPage("signin");

        // Remove the auth error from the address bar after reading it.
        window.history.replaceState(
            {},
            document.title,
            window.location.pathname + window.location.search
        );
    }, []);

    /* =========================================
       AUTH SESSION
    ========================================= */

    useEffect(() => {
        let mounted = true;

        const loadSession = async () => {
            const { data, error } = await supabase.auth.getSession();

            if (error) {
                console.error("Could not load Supabase session:", error);
            }

            if (mounted) {
                setUser(data.session?.user ?? null);
                setAuthLoading(false);
            }
        };

        loadSession();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, []);

    /* =========================================
       INTERVIEW HISTORY
    ========================================= */

    const [interviewHistory, setInterviewHistory] = useState(() => {
        try {
            const saved = localStorage.getItem("aiMockHR_interviewHistory");

            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error("Could not load interview history:", error);
            return [];
        }
    });

    /* =========================================
       AUTH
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
            console.error("Sign out error:", error);
            return;
        }

        setUser(null);
        setCurrentPage("home");
    };

    /* =========================================
       START INTERVIEW
    ========================================= */

    const handleStartInterview = (config) => {
        setInterviewConfig(config);
        setInterviewAnswers([]);
        setCurrentPage("room");
    };

    /* =========================================
       FINISH INTERVIEW
    ========================================= */

    const handleFinishInterview = (answers) => {
        setInterviewAnswers(answers);

        const overallScore = 82;

        const newInterview = {
            id: Date.now(),
            score: overallScore,
            jobRole:
                interviewConfig?.jobRole ||
                "Not specified",
            interviewType:
                interviewConfig?.interviewType ||
                "Not specified",
            experience:
                interviewConfig?.experience ||
                "Not specified",
            questionsAnswered:
                answers?.length || 0,
            date: new Date().toISOString(),
        };

        const updatedHistory = [
            ...interviewHistory,
            newInterview,
        ];

        setInterviewHistory(updatedHistory);

        localStorage.setItem(
            "aiMockHR_interviewHistory",
            JSON.stringify(updatedHistory)
        );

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
       CALCULATE USER STATISTICS
    ========================================= */

    const totalInterviews = interviewHistory.length;

    const averageScore =
        totalInterviews > 0
            ? Math.round(
                interviewHistory.reduce(
                    (total, interview) =>
                        total + interview.score,
                    0
                ) / totalInterviews
            )
            : 0;

    const bestScore =
        totalInterviews > 0
            ? Math.max(
                ...interviewHistory.map(
                    (interview) => interview.score
                )
            )
            : 0;

    const latestScore =
        totalInterviews > 0
            ? interviewHistory[
                interviewHistory.length - 1
            ].score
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
        const previousScore =
            interviewHistory[
                interviewHistory.length - 2
            ].score;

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
       PAGE RENDER
    ========================================= */

    if (authLoading) {
        return null;
    }

    return (
        <>
            {currentPage === "home" && (
                <Home
                    onStartInterview={() =>
                        setCurrentPage("setup")
                    }
                    onSignUp={() =>
                        setCurrentPage("signup")
                    }
                    onSignIn={() =>
                        setCurrentPage("signin")
                    }
                    user={user}
                    onLogout={handleLogout}
                    interviewStats={interviewStats}
                />
            )}

            {currentPage === "signin" && (
                <SignIn
                    onLogin={handleLogin}
                    onBack={() =>
                        setCurrentPage("home")
                    }
                    onSignUp={() =>
                        setCurrentPage("signup")
                    }
                    initialError={authRedirectError}
                />
            )}

            {currentPage === "signup" && (
                <SignUp
                    onSignUp={handleSignUp}
                    onBack={() =>
                        setCurrentPage("home")
                    }
                    onSignIn={() =>
                        setCurrentPage("signin")
                    }
                />
            )}

            {currentPage === "setup" && (
                <InterviewSetup
                    onBack={() =>
                        setCurrentPage("home")
                    }
                    onStartInterview={
                        handleStartInterview
                    }
                />
            )}

            {currentPage === "room" && (
                <InterviewRoom
                    interviewConfig={interviewConfig}
                    onFinishInterview={
                        handleFinishInterview
                    }
                />
            )}

            {currentPage === "results" && (
                <InterviewResults
                    interviewConfig={interviewConfig}
                    interviewAnswers={
                        interviewAnswers
                    }
                    onRetake={
                        handleRetakeInterview
                    }
                    onHome={() =>
                        setCurrentPage("home")
                    }
                />
            )}
        </>
    );
}

export default App;
