import { useEffect, useState } from "react";

import Home from "./pages/Home";
import InterviewSetup from "./InterviewSetup";
import InterviewRoom from "./InterviewRoom";
import InterviewResults from "./InterviewResults";
import InterviewHistory from "./InterviewHistory";
import SignIn from "./SignIn";
import SignUp from "./SignUp";

import { getInterviewHistory, saveInterview } from "./interviewService";
import { supabase } from "./supabase";

const HISTORY_KEY_PREFIX = "aiMockHR_interviewHistory_";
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
const ANALYSIS_TIMEOUT_MS = 24000;
const LOCAL_ANALYSIS_TIMEOUT_MS = 10000;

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

function getHistoryKey(userId) { return `${HISTORY_KEY_PREFIX}${userId}`; }

function stripSensitiveInterviewData(history) {
    return (history || []).map((interview) => {
        const { evaluatedAnswers, analysis, ...safeInterview } = interview;

        return {
            ...safeInterview,
            interviewConfig: interview.interviewConfig
                ? {
                      jobRole: interview.interviewConfig.jobRole || "",
                      interviewType: interview.interviewConfig.interviewType || "",
                      experience: interview.interviewConfig.experience || "",
                      difficulty: interview.interviewConfig.difficulty || "Medium",
                      resumeFileName: interview.interviewConfig.resumeFileName || "",
                      hasResume: Boolean(
                          interview.interviewConfig.resumeText ||
                              interview.interviewConfig.hasResume
                      ),
                  }
                : {},
        };
    });
}

function loadLocalInterviewHistory(userId) {
    if (!userId) return [];
    try {
        const saved = localStorage.getItem(getHistoryKey(userId));
        return saved ? stripSensitiveInterviewData(JSON.parse(saved)) : [];
    } catch (error) {
        console.error("Could not load local interview history:", error);
        return [];
    }
}

function saveLocalInterviewHistory(userId, history) {
    if (!userId) return;
    try { localStorage.setItem(getHistoryKey(userId), JSON.stringify(stripSensitiveInterviewData(history))); }
    catch (error) { console.error("Could not save local interview history:", error); }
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

    for (let attempt = 1; attempt <= 2; attempt += 1) {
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
                ? new Error("The interview analysis timed out. The AI server did not finish within 24 seconds.")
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
        });
    }, [user?.id, currentPage, interviewConfig, interviewAnswers, interviewAnalysis, analysisError]);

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
                setInterviewHistory([]);
            } else {
                clearAppState();
                setCurrentPage("home");
                setInterviewConfig(null);
                setInterviewAnswers([]);
                setInterviewAnalysis(null);
                setAnalysisError("");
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
                    setInterviewHistory(history);
                    saveLocalInterviewHistory(user.id, history);
                }
            } catch (error) {
                console.error("Could not load Supabase interview history:", error);
                if (mounted) setInterviewHistory(loadLocalInterviewHistory(user.id));
            } finally {
                if (mounted) setHistoryLoading(false);
            }
        };
        loadHistory();
        return () => { mounted = false; };
    }, [user?.id]);

    const handleLogin = (userData) => {
        clearAppState();
        setUser(userData); setInterviewConfig(null); setInterviewAnswers([]); setInterviewAnalysis(null); setAnalysisError(""); setCurrentPage("home");
    };
    const handleSignUp = (userData) => {
        clearAppState();
        setUser(userData); setInterviewConfig(null); setInterviewAnswers([]); setInterviewAnalysis(null); setAnalysisError(""); setCurrentPage("home");
    };
    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) { console.error("Supabase sign-out error:", error); return; }
        setUser(null); setInterviewHistory([]); setInterviewConfig(null); setInterviewAnswers([]); setInterviewAnalysis(null); setAnalysisError(""); clearAppState(); setCurrentPage("home");
    };
    const handleStartInterview = (config) => {
        if (!user) { setCurrentPage("signin"); return; }
        setAnalysisError(""); setInterviewConfig(config); setInterviewAnswers([]); setInterviewAnalysis(null); setCurrentPage("room");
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
                setAnalysisError(historyMessage);
            }
            const updatedHistory = [...interviewHistory, savedInterview];
            setInterviewHistory(updatedHistory);
            saveLocalInterviewHistory(user.id, updatedHistory);
            setCurrentPage("results");
        } catch (error) {
            console.error("Could not analyze interview:", error);
            setInterviewAnswers(answers.filter((item) => item?.type !== "mcqSubmission"));
            setInterviewAnalysis(null);
            setAnalysisError(error.message || "The interview assessment could not be completed.");
            setCurrentPage("results");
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

    if (authLoading) return <div className="app-loading">Loading...</div>;
    if (currentPage === "signin") return <SignIn onLogin={handleLogin} onBack={() => setCurrentPage("home")} onSignUp={() => setCurrentPage("signup")} />;
    if (currentPage === "signup") return <SignUp onSignUp={handleSignUp} onBack={() => setCurrentPage("home")} onSignIn={() => setCurrentPage("signin")} />;
    if (currentPage === "history") return <InterviewHistory history={interviewHistory} loading={historyLoading} onBack={() => setCurrentPage("home")} theme={theme} onToggleTheme={handleToggleTheme} />;
    if (currentPage === "setup") return <InterviewSetup onStartInterview={handleStartInterview} onBack={() => setCurrentPage("home")} theme={theme} onToggleTheme={handleToggleTheme} />;
    if (currentPage === "room") return <InterviewRoom interviewConfig={interviewConfig} onFinishInterview={handleFinishInterview} theme={theme} onToggleTheme={handleToggleTheme} />;
    if (currentPage === "results") return <InterviewResults interviewConfig={interviewConfig} interviewAnswers={interviewAnswers} interviewAnalysis={interviewAnalysis} analysisError={analysisError} onRetake={handleRetakeInterview} onHome={() => setCurrentPage("home")} theme={theme} onToggleTheme={handleToggleTheme} />;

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
