// Interview drafts live only in this browser tab; never sync drafts to localStorage.
const PROGRESS_PREFIX = "aiMockHR_roomProgress_";
const MAX_AGE_MS = 3 * 60 * 60 * 1000;

const keyFor = (userId) => `${PROGRESS_PREFIX}${userId}`;

const fingerprint = (config = {}) => JSON.stringify({
    jobRole: config?.jobRole || "",
    interviewType: config?.interviewType || "",
    experience: config?.experience || "",
    difficulty: config?.difficulty || "Medium",
    resumeFileName: config?.resumeFileName || "",
});

export function loadRoomProgress(userId, config) {
    if (!userId) return null;
    try {
        const raw = sessionStorage.getItem(keyFor(userId));
        if (!raw) return null;
        const progress = JSON.parse(raw);
        if (progress.userId !== userId || progress.configKey !== fingerprint(config)) return null;
        if (!Number.isFinite(progress.savedAt) || Date.now() - progress.savedAt > MAX_AGE_MS || progress.savedAt > Date.now()) return null;
        if (!["mcq", "open"].includes(progress.phase)) return null;
        if (!Array.isArray(progress.mcqs) || progress.mcqs.length < 1 || progress.mcqs.length > 4) return null;
        if (!progress.mcqs.every((item) => typeof item?.question === "string" && typeof item?.id === "string" && Array.isArray(item?.options))) return null;
        if (!Array.isArray(progress.mcqAnswers) || !Array.isArray(progress.answers)) return null;
        if (!Number.isInteger(progress.currentMcq) || progress.currentMcq < 0 || progress.currentMcq >= progress.mcqs.length) return null;
        if (!Number.isInteger(progress.currentQuestion) || progress.currentQuestion < 0 || progress.currentQuestion > 5) return null;
        if (progress.phase === "open" && !String(progress.question || "").trim()) return null;
        return progress;
    } catch {
        return null;
    }
}

export function saveRoomProgress(userId, config, progress) {
    if (!userId || !Array.isArray(progress.mcqs) || !progress.mcqs.length) return;
    try {
        sessionStorage.setItem(keyFor(userId), JSON.stringify({
            ...progress,
            userId,
            configKey: fingerprint(config),
            savedAt: Date.now(),
        }));
    } catch (error) {
        console.warn("Could not temporarily save interview progress:", error);
    }
}

export function clearRoomProgress(userId) {
    if (!userId) return;
    try { sessionStorage.removeItem(keyFor(userId)); }
    catch (error) { console.warn("Could not clear temporary interview progress:", error); }
}
