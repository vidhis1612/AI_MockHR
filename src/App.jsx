import { useState } from "react";
import Home from "./pages/Home";
import InterviewSetup from "./InterviewSetup";
import InterviewRoom from "./InterviewRoom";
import InterviewResults from "./InterviewResults";

function App() {
    const [currentPage, setCurrentPage] = useState("home");

    const [interviewConfig, setInterviewConfig] = useState(null);

    const [interviewAnswers, setInterviewAnswers] = useState([]);

    // Go from Home → Setup
    const handleGoToSetup = () => {
        setCurrentPage("setup");
    };

    // Start interview
    const handleStartInterview = (config) => {
        setInterviewConfig(config);
        setInterviewAnswers([]);
        setCurrentPage("interview");
    };

    // Finish interview → Results
    const handleFinishInterview = (answers) => {
        console.log("Interview Answers:", answers);

        setInterviewAnswers(answers);
        setCurrentPage("results");
    };

    // Retake same interview
    const handleRetakeInterview = () => {
        setInterviewAnswers([]);
        setCurrentPage("interview");
    };

    // Return to home
    const handleGoHome = () => {
        setInterviewAnswers([]);
        setInterviewConfig(null);
        setCurrentPage("home");
    };

    return (
        <>
            {/* HOME */}
            {currentPage === "home" && (
                <Home
                    onStartInterview={handleGoToSetup}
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
            {currentPage === "interview" && (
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