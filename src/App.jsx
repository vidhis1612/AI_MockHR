import { lazy, Suspense, useEffect, useState } from "react";

import Home from "./pages/Home";
const InterviewSetup = lazy(() => import("./InterviewSetup"));
const InterviewRoom = lazy(() => import("./InterviewRoom"));
const InterviewResults = lazy(() => import("./InterviewResults"));
const InterviewHistory = lazy(() => import("./InterviewHistory"));
const SignIn = lazy(() => import("./SignIn"));
const SignUp = lazy(() => import("./SignUp"));

import { getInterviewHistory, saveInterview } from "./interviewService";
import { loadLocalInterviewHistory, saveLocalInterviewHistory, loadUnsavedInterviewHistory, saveUnsavedInterviewHistory, clearUnsavedInterviewHistory } from "./interviewHistoryCache";
import { supabase } from "./supabase";
import { clearRoomProgress } from "./roomProgress";

const APP_STATE_KEY = "aiMockHR_appState";
const THEME_KEY = "aiMockHR_theme";

function loadTheme() {
    try {
        const savedTheme = localStorage.getItem(THEME_KEY);
        return savedTheme === "dark" ? "dark" : "light";
    } catch {
        return "light";
    }
}
// Keep both client attempts below Vercel's 60-second function limit.
const ANALYSIS_TIMEOUT_MS = 40000;
const LOCAL_ANALYSIS_TIMEOUT_MS = 12000;

function loadAppState() {
    try {
        const saved = sessionStorage.getItem(APP_STATE_KEY);
        if (!saved) return null;
        const parsed = JSON.parse(saved);
        if (!["home", "signin", "signup", "setup", "room", "results", "history"].includes(parsed?.currentPage)) return null;
        return parsed;
    } catch (error) {
        console.error("Could not restore AI MockHR page state:", error);
        return null;
    }
}

function saveAppState(state) {
    try { sessionStorage.setItem(APP_STATE_KEY, JSON.stringify(state)); }
    catch (error) { console.error("Could not save AI MockHR page state:", error); }
}

function clearAppState() {
    try { sessionStorage.removeItem(APP_STATE_KEY); }
    catch (error) { console.error("Could not clear AI MockHR page state:", error); }
}

async function getSessionToken() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) throw new Error("Your session has expired. Please sign in again.");
    return session.access_token;
}

async function requestLocalInterviewAnalysis(config, answers) {
    const accessToken = await getSessionToken();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), LOCAL_ANALYSIS_TIMEOUT_MS);

    let response;
    try {
        response = await fetch("/api/local-evaluate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ config, answers }),
            signal: controller.signal,
        });
    } catch (error) {
        if (error?.name === "AbortError") {
            throw new Error("The local interview assessment timed out. Please retry the interview.");
        }
        throw error;
    } finally {
        clearTimeout(timeout);
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Local interview assessment failed (HTTP ${response.status}).`);
    if (!Array.isArray(data.evaluatedAnswers)) throw new Error("The local assessment returned incomplete results.");
    return data;
}

async function requestInterviewAnalysis(config, answers) {
    const accessToken = await getSessionToken();
    let lastError;

    for (let attempt = 1; attempt <= 1; attempt += 1) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), ANALYSIS_TIMEOUT_MS);

        try {
            const response = await fetch("/api/interview", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({ action: "evaluate", config, answers }),
                signal: controller.signal,
            });

            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                const message = data.error || `Interview analysis failed (HTTP ${response.status}).`;
                const error = new Error(message);
                error.status = response.status;
                throw error;
            }
            if (!data.evaluatedAnswers || !Array.isArray(data.evaluatedAnswers)) {
                throw new Error("The AI returned an incomplete interview analysis.");
            }
            return data;
        } catch (error) {
            lastError = error?.name === "AbortError"
                ? new Error("The AI assessment exceeded the time limit. A local assessment will be attempted.")
                : error;
            console.error(`Interview analysis attempt ${attempt} failed:`, lastError);
            const retryable = lastError?.name === "AbortError" || lastError?.status === 429 || Number(lastError?.status) >= 500;
            if (!retryable || attempt === 2) break;
            await new Promise((resolve) => setTimeout(resolve, 1200));
        } finally {
            clearTimeout(timeout);
        }
    }

    console.warn("OpenAI analysis unavailable; using the protected local transcript fallback.", lastError);
    return requestLocalInterviewAnalysis(config, answers);
}

function createLocalInterview({ userId, config, evaluation, answers }) {
    return {
        id: `local-${Date.now()}`,
        score: Number(evaluation.overallScore || 0),
        communication: Number(evaluation.communication || 0),
        answerQuality: Number(evaluation.answerQuality || 0),
        technicalKnowledge: Number(evaluation.technicalKnowledge || 0),
        confidence: Number(evaluation.confidence || 0),
        jobRole: config?.jobRole || "Not specified",
        interviewType: config?.interviewType || "Not specified",
        experience: config?.experience || "Not specified",
        difficulty: config?.difficulty || "Medium",
        questionsAnswered: answers?.filter((item) => item?.type !== "mcqSubmission").length + Number(evaluation.mcqQuestions || 0),
        evaluatedAnswers: evaluation.evaluatedAnswers || [],
        mcqResults: evaluation.mcqResults || [],
        analysisMode: evaluation.analysisMode || "ai",
        analysis: {
            performanceSummary: evaluation.performanceSummary || "",
            strengths: evaluation.strengths || [],
            improvements: evaluation.improvements || [],
            strongestSkill: evaluation.strongestSkill || "",
            skillToImprove: evaluation.skillToImprove || "",
            recommendedNextStep: evaluation.recommendedNextStep || "",
        },
        interviewConfig: config || {},
        userId,
    };
}

function App() {
    const [restoredAppState] = useState(loadAppState);
    const [theme, setTheme] = useState(loadTheme);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        document.documentElement.style.colorScheme = theme;
        try { localStorage.setItem(THEME_KEY, theme); }
        catch (error) { console.warn("Could not save AI MockHR theme preference:", error); }
    }, [theme]);

    const handleToggleTheme = () => setTheme((current) => current === "dark" ? "light" : "dark");
    const [currentPage, setCurrentPage] = useState("home");
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [savingInterview, setSavingInterview] = useState(false);
    const [unsavedInterviewId, setUnsavedInterviewId] = useState(null);
    const [analysisError, setAnalysisError] = useState("");
    const [interviewConfig, setInterviewConfig] = useState(null);
    const [interviewAnswers, setInterviewAnswers] = useState([]);
    const [interviewAnalysis, setInterviewAnalysis] = useState(null);
    const [interviewHistory, setInterviewHistory] = useState([]);

    useEffect(() => {
        if (!user?.id) return;
        if ((currentPage === "room" || currentPage === "results") && !interviewConfig) {
            setCurrentPage("setup");
            return;
        }
        saveAppState({
            userId: user.id,
            currentPage,
            interviewConfig: interviewConfig ? {
                jobRole: interviewConfig.jobRole || "",
                interviewType: interviewConfig.interviewType || "",
                experience: interviewConfig.experience || "",
                difficulty: interviewConfig.difficulty || "Medium",
                resumeFileName: interviewConfig.resumeFileName || "",
                resumeText: interviewConfig.resumeText || "",
                hasResume: Boolean(interviewConfig.resumeText || interviewConfig.hasResume),
            } : null,
            interviewAnswers,
            interviewAnalysis,
            analysisError,
            unsavedInterviewId,
        });
    }, [user?.id, currentPage, interviewConfig, interviewAnswers, interviewAnalysis, analysisError, unsavedInterviewId]);

    useEffect(() => {
        let mounted = true;
        const restoreSession = async () => {
            const { data, error } = await supabase.auth.getSession();
            if (!mounted) return;
            if (error) console.error("Could not restore Supabase session:", error);
            const restoredUser = data?.session?.user ?? null;
            setUser(restoredUser);

            const canRestoreAppState =
                Boolean(restoredUser?.id) &&
                restoredAppState?.userId === restoredUser.id;

            if (canRestoreAppState) {
                setCurrentPage(restoredAppState.currentPage || "home");
                setInterviewConfig(restoredAppState.interviewConfig || null);
                setInterviewAnswers(restoredAppState.interviewAnswers || []);
                setInterviewAnalysis(restoredAppState.interviewAnalysis || null);
                setAnalysisError(restoredAppState.analysisError || "");
                setUnsavedInterviewId(restoredAppState.unsavedInterviewId || null);
                setInterviewHistory([]);
            } else {
                clearAppState();
                setCurrentPage("home");
                setInterviewConfig(null);
                setInterviewAnswers([]);
                setInterviewAnalysis(null);
                setAnalysisError("");
                setUnsavedInterviewId(null);
                setInterviewHistory([]);
            }

            setAuthLoading(false);
        };
        restoreSession();
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!mounted) return;
            const nextUser = session?.user ?? null;
            setUser(nextUser);
            if (!nextUser) {
                setInterviewConfig(null);
                setInterviewAnswers([]);
                setInterviewAnalysis(null);
                setInterviewHistory([]);
                setCurrentPage("home");
            }
        });
        return () => { mounted = false; subscription.unsubscribe(); };
    }, []);

    useEffect(() => {
        let mounted = true;
        const loadHistory = async () => {
            if (!user?.id) { setInterviewHistory([]); return; }
            setHistoryLoading(true);
            try {
                const history = await getInterviewHistory(user.id);
                if (mounted) {
                    const pending = loadUnsavedInterviewHistory(user.id);
                    setInterviewHistory([...history, ...pending]);
                    saveLocalInterviewHistory(user.id, history);
                }
            } catch (error) {
                console.error("Could not load Supabase interview history:", error);
                if (mounted) setInterviewHistory([
                    ...loadLocalInterviewHistory(user.id),
                    ...loadUnsavedInterviewHistory(user.id),
                ]);
            } finally {
                if (mounted) setHistoryLoading(false);
            }
        };
        loadHistory();
        return () => { mounted = false; };
    }, [user?.id]);

    const handleLogin = (userData) => {
        clearAppState();
        setUser(userData); setInterviewConfig(null); setInterviewAnswers([]); setInterviewAnalysis(null); setAnalysisError(""); setUnsavedInterviewId(null); setCurrentPage("home");
    };
    const handleSignUp = (userData) => {
        clearAppState();
        setUser(userData); setInterviewConfig(null); setInterviewAnswers([]); setInterviewAnalysis(null); setAnalysisError(""); setUnsavedInterviewId(null); setCurrentPage("home");
    };
    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) { console.error("Supabase sign-out error:", error); return; }
        clearUnsavedInterviewHistory(user?.id);
        clearRoomProgress(user?.id);
        setUser(null); setInterviewHistory([]); setInterviewConfig(null); setInterviewAnswers([]); setInterviewAnalysis(null); setAnalysisError(""); setUnsavedInterviewId(null); clearAppState(); setCurrentPage("home");
    };
    const handleStartInterview = (config) => {
        if (!user) { setCurrentPage("signin"); return; }
        clearRoomProgress(user.id);
        setAnalysisError(""); setUnsavedInterviewId(null); setInterviewConfig(config); setInterviewAnswers([]); setInterviewAnalysis(null); setCurrentPage("room");
    };
    const handleStartInterviewFromHome = () => {
        if (!user) {
            alert("You have to sign in first.");
            return;
        }
        setCurrentPage("setup");
    };

    const handleFinishInterview = async (answers) => {
        if (!user?.id) { setCurrentPage("signin"); return; }
        setSavingInterview(true);
        setAnalysisError("");
        try {
            const evaluation = await requestInterviewAnalysis(interviewConfig, answers);
            setInterviewAnswers(evaluation.evaluatedAnswers);
            setInterviewAnalysis(evaluation);
            let savedInterview;
            try {
                savedInterview = await saveInterview({ userId: user.id, config: interviewConfig, evaluation, answers });
                setUnsavedInterviewId(null);
            } catch (saveError) {
                console.error("Could not save interview history:", saveError);
                const errorCode = String(saveError?.code || "");
                const errorMessage = String(saveError?.message || "").toLowerCase();
                let historyMessage = "Interview assessment completed, but interview history could not be saved.";
                if ((errorCode === "PGRST205" || errorCode === "42P01") || (errorMessage.includes("relation") && errorMessage.includes("interviews"))) {
                    historyMessage = "Interview assessment completed, but the Supabase interviews table is missing. Run the updated supabase/schema.sql file in Supabase SQL Editor.";
                } else if (errorCode === "42501" || errorMessage.includes("permission denied") || errorMessage.includes("not allowed")) {
                    historyMessage = "Interview assessment completed, but Supabase denied access to interview history. Run the updated supabase/schema.sql file to apply the authenticated-user grants and RLS policies.";
                }
                savedInterview = createLocalInterview({ userId: user.id, config: interviewConfig, evaluation, answers });
                saveUnsavedInterviewHistory(user.id, [...loadUnsavedInterviewHistory(user.id), savedInterview]);
                setUnsavedInterviewId(savedInterview.id);
                setAnalysisError(`${historyMessage} Your answer review is temporarily available in this tab only. Retry saving before closing it.`);
            }
            setInterviewHistory((previous) => {
                const updated = [...previous, savedInterview];
                saveLocalInterviewHistory(user.id, updated);
                return updated;
            });
            setCurrentPage("results");
        } catch (error) {
            console.error("Could not analyze interview:", error);
            setInterviewAnswers(answers.filter((item) => item?.type !== "mcqSubmission"));
            setInterviewAnalysis(null);
            setUnsavedInterviewId(null);
            setAnalysisError(error.message || "The interview assessment could not be completed.");
            setCurrentPage("results");
        } finally {
            setSavingInterview(false);
        }
    };

    const handleRetrySaveInterview = async () => {
        if (!user?.id || !interviewAnalysis || !unsavedInterviewId || savingInterview) return;
        setSavingInterview(true);
        try {
            const saved = await saveInterview({
                userId: user.id,
                config: interviewConfig,
                evaluation: interviewAnalysis,
                answers: [],
            });
            setInterviewHistory((previous) => {
                const updated = previous.map((item) => item.id === unsavedInterviewId ? saved : item);
                saveLocalInterviewHistory(user.id, updated);
                return updated;
            });
            saveUnsavedInterviewHistory(
                user.id,
                loadUnsavedInterviewHistory(user.id).filter((item) => item.id !== unsavedInterviewId)
            );
            setUnsavedInterviewId(null);
            setAnalysisError("");
        } catch (error) {
            console.error("Could not retry saving interview history:", error);
            setAnalysisError("Still unable to save your interview to your account. Check your connection and Supabase table permissions, then retry before closing this tab.");
        } finally {
            setSavingInterview(false);
        }
    };

    const handleRetakeInterview = () => {
        setAnalysisError(""); setInterviewAnswers([]); setInterviewAnalysis(null); setCurrentPage("setup");
    };

    const totalInterviews = interviewHistory.length;
    const averageScore = totalInterviews > 0 ? Math.round(interviewHistory.reduce((total, interview) => total + Number(interview.score || 0), 0) / totalInterviews) : 0;
    const bestScore = totalInterviews > 0 ? Math.max(...interviewHistory.map((interview) => Number(interview.score || 0))) : 0;
    const latestScore = totalInterviews > 0 ? Number(interviewHistory[interviewHistory.length - 1].score || 0) : 0;
    const progress = averageScore;
    let performanceStatus = "Not started";
    if (totalInterviews > 0) {
        if (averageScore >= 85) performanceStatus = "Excellent";
        else if (averageScore >= 70) performanceStatus = "Good";
        else if (averageScore >= 50) performanceStatus = "Needs Improvement";
        else performanceStatus = "Keep Practicing";
    }

    const renderPage = (page) => (
        <Suspense fallback={<div className="app-loading" role="status">Loading page...</div>}>
            {page}
        </Suspense>
    );

    if (authLoading) return <div className="app-loading">Loading...</div>;
    if (currentPage === "signin") return renderPage(<SignIn onLogin={handleLogin} onBack={() => setCurrentPage("home")} onSignUp={() => setCurrentPage("signup")} />);
    if (currentPage === "signup") return renderPage(<SignUp onSignUp={handleSignUp} onBack={() => setCurrentPage("home")} onSignIn={() => setCurrentPage("signin")} />);
    if (currentPage === "history") return renderPage(<InterviewHistory history={interviewHistory} loading={historyLoading} onBack={() => setCurrentPage("home")} theme={theme} onToggleTheme={handleToggleTheme} />);
    if (currentPage === "setup") return renderPage(<InterviewSetup onStartInterview={handleStartInterview} onBack={() => setCurrentPage("home")} theme={theme} onToggleTheme={handleToggleTheme} />);
    if (currentPage === "room") return renderPage(<InterviewRoom interviewConfig={interviewConfig} userId={user?.id} onFinishInterview={handleFinishInterview} theme={theme} onToggleTheme={handleToggleTheme} />);
    if (currentPage === "results") return renderPage(<InterviewResults interviewConfig={interviewConfig} interviewAnswers={interviewAnswers} interviewAnalysis={interviewAnalysis} analysisError={analysisError} hasPendingSave={Boolean(unsavedInterviewId)} savingInterview={savingInterview} onRetrySave={handleRetrySaveInterview} onRetake={handleRetakeInterview} onHome={() => setCurrentPage("home")} theme={theme} onToggleTheme={handleToggleTheme} />);

    return (
        <Home
            user={user}
            history={interviewHistory}
            historyLoading={historyLoading}
            interviewStats={{ totalInterviews, averageScore, bestScore, latestScore, progress, performanceStatus }}
            onReviewHistory={() => setCurrentPage("history")}
            onStartInterview={handleStartInterviewFromHome}
            onSignUp={() => setCurrentPage("signup")}
            onSignIn={() => setCurrentPage("signin")}
            onLogout={handleLogout}
            theme={theme}
            onToggleTheme={handleToggleTheme}
        />
    );
}

export default App;
