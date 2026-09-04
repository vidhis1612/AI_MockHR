import { useState } from "react";
import Home from "./pages/Home";
import InterviewSetup from "./InterviewSetup";
import InterviewRoom from "./InterviewRoom";
import InterviewResults from "./InterviewResults";

function App() {
    const [currentPage, setCurrentPage] = useState("home");
    const [interviewConfig, setInterviewConfig] = useState(null);

    const handleStartInterview = (config) => {
        setInterviewConfig(config);
        setCurrentPage("interview");
    };

    const handleFinishInterview = () => {
        setCurrentPage("results");
    };

    const handleRetakeInterview = () => {
        setCurrentPage("setup");
    };

    const handleGoHome = () => {
        setCurrentPage("home");
    };

    return (
        <>
            {currentPage === "home" && (
                <Home
                    onStartInterview={() => setCurrentPage("setup")}
                />
            )}

            {currentPage === "setup" && (
                <InterviewSetup
                    onBack={handleGoHome}
                    onStartInterview={handleStartInterview}
                />
            )}

            {currentPage === "interview" && (
                <InterviewRoom
                    interviewConfig={interviewConfig}
                    onFinishInterview={handleFinishInterview}
                />
            )}

            {currentPage === "results" && (
                <InterviewResults
                    interviewConfig={interviewConfig}
                    onRetake={handleRetakeInterview}
                    onHome={handleGoHome}
                />
            )}
        </>
    );
}

export default App;