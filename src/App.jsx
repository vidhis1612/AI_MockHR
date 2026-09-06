
import { useState } from "react";

import Home from "./pages/Home";
import InterviewSetup from "./InterviewSetup";
import InterviewRoom from "./InterviewRoom";
import InterviewResults from "./InterviewResults";

function App() {

    const [currentPage, setCurrentPage] = useState("home");

    const [interviewConfig, setInterviewConfig] = useState(null);

    const [interviewAnswers, setInterviewAnswers] = useState([]);

    // ================================
    // START INTERVIEW SETUP
    // ================================

    const handleStartSetup = () => {
        setCurrentPage("setup");
    };


    // ================================
    // START ACTUAL INTERVIEW
    // ================================

    const handleStartInterview = (config) => {

        console.log("Starting interview with:", config);

        setInterviewConfig(config);

        setInterviewAnswers([]);

        setCurrentPage("interview");
    };


    // ================================
    // FINISH INTERVIEW
    // ================================

    const handleFinishInterview = (answers) => {

        console.log("Interview completed:", answers);

        setInterviewAnswers(answers);

        setCurrentPage("results");
    };


    // ================================
    // RETAKE INTERVIEW
    // ================================

    const handleRetakeInterview = () => {

        setInterviewAnswers([]);

        setCurrentPage("interview");
    };


    // ================================
    // GO HOME
    // ================================

    const handleGoHome = () => {

        setInterviewConfig(null);

        setInterviewAnswers([]);

        setCurrentPage("home");
    };


    return (
        <>

            {/* HOME */}

            {currentPage === "home" && (
                <Home
                    onStartInterview={handleStartSetup}
                />
            )}


            {/* INTERVIEW SETUP */}

            {currentPage === "setup" && (
                <InterviewSetup
                    onBack={handleGoHome}
                    onStartInterview={handleStartInterview}
                />
            )}


            {/* INTERVIEW ROOM */}

            {currentPage === "interview" && interviewConfig && (
                <InterviewRoom
                    interviewConfig={interviewConfig}
                    onFinishInterview={handleFinishInterview}
                />
            )}


            {/* RESULTS */}

            {currentPage === "results" && (
                <InterviewResults
                    interviewConfig={interviewConfig}
                    interviewAnswers={interviewAnswers}
                    onRetake={handleRetakeInterview}
                    onHome={handleGoHome}
                />
            )}

        </>
    );
}

export default App;

