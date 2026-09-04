import { useState } from "react";

import Home from "./pages/Home";
import InterviewSetup from "./InterviewSetup";
import Login from "./Login";

function App() {

    const [currentPage, setCurrentPage] = useState("home");

    const [user, setUser] = useState(null);

    const handleLogin = (userData) => {
        setUser(userData);
        setCurrentPage("home");
    };

    const handleLogout = () => {
        setUser(null);
        setCurrentPage("home");
    };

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
                <Login
                    onLogin={handleLogin}
                    onBack={() =>
                        setCurrentPage("home")
                    }
                />
            )}


            {currentPage === "signup" && (
                <Login
                    onLogin={handleLogin}
                    onBack={() =>
                        setCurrentPage("home")
                    }
                />
            )}


            {currentPage === "setup" && (
                <InterviewSetup
                    onBack={() =>
                        setCurrentPage("home")
                    }
                />
            )}

        </>
    );
}

export default App;