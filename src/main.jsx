import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./interview-room.css";
import "./InterviewResults.css";
import App from "./App.jsx";
import ResetPassword from "./ResetPassword.jsx";

const isPasswordRecovery = () => {
    const hash = window.location.hash.replace(/^#/, "");
    const params = new URLSearchParams(hash);
    return params.get("type") === "recovery";
};

const Root = () =>
    isPasswordRecovery() ? <ResetPassword /> : <App />;

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <Root />
    </StrictMode>
);
