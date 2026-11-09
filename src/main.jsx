import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./interview-room.css";
import "./InterviewResults.css";
import "./interview-dark-theme.css";
import App from "./App.jsx";
import ResetPassword from "./ResetPassword.jsx";

// Apply the saved theme before mounting any screen, including password recovery.
try {
    const savedTheme = window.localStorage.getItem("aiMockHR_theme");
    document.documentElement.dataset.theme = savedTheme === "dark" ? "dark" : "light";
    document.documentElement.style.colorScheme = document.documentElement.dataset.theme;
} catch {
    document.documentElement.dataset.theme = "light";
}

const isPasswordRecovery = () => {
    const hashParams = new URLSearchParams(
        window.location.hash.replace(/^#/, "")
    );
    const searchParams = new URLSearchParams(window.location.search);

    // Supabase can return recovery links through either the implicit hash
    // flow (`#type=recovery`) or the PKCE query-string (`?code=...`).
    return (
        hashParams.get("type") === "recovery" ||
        Boolean(searchParams.get("code"))
    );
};

const Root = () =>
    isPasswordRecovery() ? <ResetPassword /> : <App />;

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <Root />
    </StrictMode>
);
