import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./interview-room.css";
import "./InterviewResults.css";
import App from "./App.jsx";
import ResetPassword from "./ResetPassword.jsx";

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
