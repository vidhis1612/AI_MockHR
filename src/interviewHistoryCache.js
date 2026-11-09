// Persisted interview summaries are intentionally free of resume or answer text.
const HISTORY_KEY_PREFIX = "aiMockHR_interviewHistory_";
// Only unsuccessful saves retain detailed reviews, and only in this browser tab.
const UNSAVED_KEY_PREFIX = "aiMockHR_unsavedInterviews_";

function getHistoryKey(userId) { return `${HISTORY_KEY_PREFIX}${userId}`; }
function getUnsavedKey(userId) { return `${UNSAVED_KEY_PREFIX}${userId}`; }

export function stripSensitiveInterviewData(history) {
    return (Array.isArray(history) ? history : []).map((interview) => {
        const { evaluatedAnswers: _evaluatedAnswers, analysis: _analysis, mcqResults: _mcqResults, userId: _userId, ...safeInterview } = interview;
        void _evaluatedAnswers;
        void _analysis;
        void _mcqResults;
        void _userId;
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

export function loadLocalInterviewHistory(userId) {
    if (!userId) return [];
    try {
        const saved = localStorage.getItem(getHistoryKey(userId));
        return saved
            ? stripSensitiveInterviewData(JSON.parse(saved)).filter((item) => !String(item.id || "").startsWith("local-"))
            : [];
    } catch (error) {
        console.error("Could not load local interview summaries:", error);
        return [];
    }
}

export function saveLocalInterviewHistory(userId, history) {
    if (!userId) return;
    try {
        const saved = (history || []).filter((item) => !String(item.id || "").startsWith("local-"));
        localStorage.setItem(getHistoryKey(userId), JSON.stringify(stripSensitiveInterviewData(saved)));
    } catch (error) {
        console.error("Could not save local interview summaries:", error);
    }
}

export function loadUnsavedInterviewHistory(userId) {
    if (!userId) return [];
    try {
        const saved = JSON.parse(sessionStorage.getItem(getUnsavedKey(userId)) || "[]");
        return Array.isArray(saved)
            ? saved.filter((item) => item && item.userId === userId && String(item.id || "").startsWith("local-"))
            : [];
    } catch (error) {
        console.error("Could not restore unsaved interviews from this tab:", error);
        return [];
    }
}

export function saveUnsavedInterviewHistory(userId, pending) {
    if (!userId) return;
    try {
        sessionStorage.setItem(
            getUnsavedKey(userId),
            JSON.stringify((pending || []).filter((item) => item.userId === userId && String(item.id || "").startsWith("local-")))
        );
    } catch (error) {
        console.error("Could not retain unsaved interviews in this tab:", error);
    }
}

export function clearUnsavedInterviewHistory(userId) {
    if (!userId) return;
    try { sessionStorage.removeItem(getUnsavedKey(userId)); }
    catch (error) { console.error("Could not clear temporary interview data:", error); }
}
