import { useEffect, useState } from "react";

import Home from "./pages/Home";
import InterviewSetup from "./InterviewSetup";
import SignUp from "./SignUp";
import SignIn from "./SignIn";

function App() {
    const [currentPage, setCurrentPage] = useState("home");
    const [user, setUser] = useState(null);

    useEffect(() => {
        const loggedInUser = localStorage.getItem("mockhr_logged_in");

        if (loggedInUser) {
            setUser(JSON.parse(loggedInUser));
        }
    }, []);

    const handleSignUp = (userData) => {
        setUser(userData);

        localStorage.setItem(
            "mockhr_logged_in",
            JSON.stringify(userData)
        );

        setCurrentPage("home");
    };

    const handleLogin = (userData) => {
        setUser(userData);

        localStorage.setItem(
            "mockhr_logged_in",
            JSON.stringify(userData)
        );

        setCurrentPage("home");
    };

    const handleLogout = () => {
        setUser(null);
        localStorage.removeItem("mockhr_logged_in");
        setCurrentPage("home");
    };

    return (
        <>
            {currentPage === "home" && (
                <Home
                    onStartInterview={() => setCurrentPage("setup")}
                    onSignUp={() => setCurrentPage("signup")}
                    onSignIn={() => setCurrentPage("signin")}
                    user={user}
                    onLogout={handleLogout}
                />
            )}

            {currentPage === "signup" && (
                <SignUp
                    onSignUp={handleSignUp}
                    onBack={() => setCurrentPage("home")}
                    onSignIn={() => setCurrentPage("signin")}
                />
            )}

            {currentPage === "signin" && (
                <SignIn
                    onLogin={handleLogin}
                    onBack={() => setCurrentPage("home")}
                    onSignUp={() => setCurrentPage("signup")}
                />
            )}

            {currentPage === "setup" && (
                <InterviewSetup
                    onBack={() => setCurrentPage("home")}
                />
            )}
        </>
    );
}

export default App;