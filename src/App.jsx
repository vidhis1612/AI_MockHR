import { useState } from "react";

import Home from "./pages/Home";
import InterviewSetup from "./InterviewSetup";
import InterviewRoom from "./InterviewRoom";
import InterviewResults from "./InterviewResults";
import SignIn from "./SignIn";
import SignUp from "./SignUp";

function App() {
    const [currentPage, setCurrentPage] = useState("home");

    const [user, setUser] = useState(null);

    const [interviewConfig, setInterviewConfig] = useState(null);

    const [interviewAnswers, setInterviewAnswers] = useState([]);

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


    const handleLogout = () => {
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

        /*
         * Current InterviewResults uses 82 as
         * the overall score.
         *
         * We save that result into history.
         */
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


        /*
         * Save permanently in browser
         * so refresh doesn't delete progress.
         */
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


    /*
     * Progress is based on average performance.
     *
     * No interviews = 0%
     * 60 average = 60%
     * 85 average = 85%
     * etc.
     */
    const progress = averageScore;


    /*
     * Performance status
     */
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


    /*
     * Compare latest interview with
     * previous interview.
     */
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