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

    /* ================================
       AUTH
    ================================= */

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


    /* ================================
       INTERVIEW
    ================================= */

    const handleStartInterview = (config) => {
        setInterviewConfig(config);
        setInterviewAnswers([]);
        setCurrentPage("room");
    };

    const handleFinishInterview = (answers) => {
        setInterviewAnswers(answers);
        setCurrentPage("results");
    };

    const handleRetakeInterview = () => {
        setInterviewAnswers([]);
        setCurrentPage("setup");
    };


    /* ================================
       PAGE RENDER
    ================================= */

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
                    onStartInterview={handleStartInterview}
                />
            )}


            {currentPage === "room" && (
                <InterviewRoom
                    interviewConfig={interviewConfig}
                    onFinishInterview={handleFinishInterview}
                />
            )}


            {currentPage === "results" && (
                <InterviewResults
                    interviewConfig={interviewConfig}
                    interviewAnswers={interviewAnswers}
                    onRetake={handleRetakeInterview}
                    onHome={() =>
                        setCurrentPage("home")
                    }
                />
            )}
        </>
    );
}

export default App;