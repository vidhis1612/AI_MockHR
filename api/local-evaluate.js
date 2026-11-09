/* eslint-disable no-control-regex -- NUL characters are deliberately removed from untrusted input. */
import { getMcqsForInterview } from "./_mcqBank.js";

const send = (res, status, body) => {
    res.status(status);
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(body));
};

const validateSession = async (supabaseUrl, supabaseKey, accessToken) => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
        const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
            headers: { apikey: supabaseKey, Authorization: `Bearer ${accessToken}` },
            signal: controller.signal,
        });
        if (!response.ok) return null;
        return response.json();
    } finally {
        clearTimeout(timeout);
    }
};

const getSupabaseEnvironment = () => ({
    url: (
        process.env.SUPABASE_URL ||
        process.env.SUPABASE_PROJECT_URL ||
        process.env.VITE_SUPABASE_URL ||
        process.env.VITE_SUPABASE_PROJECT_URL ||
        ""
    ).trim().replace(/\/+$/, ""),
    key: (
        process.env.SUPABASE_PUBLISHABLE_KEY ||
        process.env.SUPABASE_ANON_KEY ||
        process.env.SUPABASE_KEY ||
        process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
        process.env.VITE_SUPABASE_ANON_KEY ||
        process.env.VITE_SUPABASE_KEY ||
        ""
    ).trim(),
});

const isValidSupabaseUrl = (value) => {
    try {
        const url = new URL(value);
        return url.protocol === "https:" && url.hostname.endsWith(".supabase.co");
    } catch {
        return false;
    }
};

const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(Number(value) || 0)));
const words = (text) => String(text || "").toLowerCase().match(/[a-z][a-z0-9+#.-]{1,}/g) || [];
const unique = (items) => [...new Set(items)];

const scoreAnswer = (question, answer, role) => {
    const qWords = unique(words(question)).filter((word) => word.length > 3);
    const aWords = words(answer);
    const answerWordCount = aWords.length;
    const answerText = String(answer || "").trim();
    const sentences = answerText ? answerText.split(/[.!?]+/).filter(Boolean).length : 0;
    const overlap = qWords.length ? qWords.filter((word) => aWords.includes(word)).length / qWords.length : 0;
    const technicalTerms = ["api", "database", "sql", "javascript", "typescript", "react", "node", "python", "java", "testing", "debug", "algorithm", "data structure", "performance", "security", "authentication", "authorization", "http", "rest", "git", "docker", "cloud", "cache", "latency", "deployment", "frontend", "backend", "function", "class", "object", "query", "index", "component", "state", "async", "promise", "exception", "array", "hashmap", "system design", "scalability", "ci/cd"];
    const technicalHits = technicalTerms.filter((term) => answerText.toLowerCase().includes(term)).length;
    const evidenceTerms = ["because", "therefore", "for example", "for instance", "first", "then", "finally", "result", "impact", "implemented", "built", "tested", "measured", "improved", "learned"];
    const evidenceHits = evidenceTerms.filter((term) => answerText.toLowerCase().includes(term)).length;
    const ownershipHits = ["i ", "my ", "we ", "i'd ", "i would ", "i've "].filter((term) => answerText.toLowerCase().includes(term)).length;
    const hedgeHits = ["maybe", "probably", "i guess", "not sure", "i think maybe"].filter((term) => answerText.toLowerCase().includes(term)).length;
    const communication = answerWordCount === 0 ? 0 : clamp(35 + Math.min(answerWordCount, 180) * 0.18 + Math.min(sentences, 8) * 4 - hedgeHits * 3);
    const answerQuality = answerWordCount === 0 ? 0 : clamp(28 + overlap * 35 + Math.min(evidenceHits, 5) * 5 + (answerWordCount >= 35 ? 10 : 0));
    const roleIsTechnical = /(developer|engineer|software|backend|frontend|full stack|data|ai|ml|devops|cyber|cloud|qa|testing)/i.test(role);
    const technicalKnowledge = answerWordCount === 0 ? 0 : clamp(roleIsTechnical ? 28 + Math.min(technicalHits, 8) * 7 + overlap * 20 + (answerWordCount >= 50 ? 5 : 0) : 45 + overlap * 25 + Math.min(evidenceHits, 4) * 5);
    const confidence = answerWordCount === 0 ? 0 : clamp(42 + Math.min(ownershipHits, 4) * 8 + Math.min(evidenceHits, 3) * 5 - hedgeHits * 7 + (answerWordCount >= 35 ? 5 : 0));
    const score = clamp(communication * 0.25 + answerQuality * 0.30 + technicalKnowledge * 0.25 + confidence * 0.20);
    let feedback;
    if (!answerWordCount) feedback = "No answer was provided. Give a direct answer and support it with a concrete example or reasoning.";
    else if (answerWordCount < 20) feedback = "Your answer is quite brief. Add the reasoning behind your approach and one concrete example or outcome.";
    else if (evidenceHits >= 2 && overlap > 0.15) feedback = "Your answer is reasonably specific and connected to the question. Keep the same structure while adding measurable outcomes where possible.";
    else if (overlap > 0.1) feedback = "Your answer addresses part of the question. Make the connection more explicit and add evidence, examples, or trade-offs.";
    else feedback = "The answer contains useful information, but it should be more directly tied to the question with clearer reasoning and specific evidence.";
    const suggestedAnswer = "Start with a direct response to the question, explain the relevant reasoning or steps, illustrate with a genuine example from your experience, and finish with the result or what you learned. Avoid claiming experience you do not have.";
    return { question, answer: answerText, score, communication, answerQuality, technicalKnowledge, confidence, feedback, suggestedAnswer, type: "open" };
};

const evaluateMcqs = (config, mcqAnswers) => {
    const questions = getMcqsForInterview(config);
    const expectedIds = new Set(questions.map((question) => question.id));
    const submitted = new Map((Array.isArray(mcqAnswers) ? mcqAnswers : []).filter((item) => expectedIds.has(String(item?.id || ""))).map((item) => [String(item.id), Number.isInteger(item.selectedIndex) && item.selectedIndex >= 0 && item.selectedIndex <= 3 ? item.selectedIndex : -1]));
    let correct = 0;
    const results = questions.filter((question) => submitted.has(question.id)).map((question) => {
        const selectedIndex = Number.isInteger(submitted.get(question.id)) ? submitted.get(question.id) : -1;
        const isCorrect = selectedIndex === question.correctIndex;
        if (isCorrect) correct += 1;
        return { id: question.id, question: question.question, options: question.options, selectedIndex, correctIndex: question.correctIndex, isCorrect };
    });
    const total = results.length;
    return { score: total ? Math.round((correct / total) * 100) : 0, correct, total, results };
};

const buildFallbackEvaluation = ({ config, answers, mcqAnswers }) => {
    const role = String(config?.jobRole || "Software Developer").trim();
    const normalizedAnswers = (Array.isArray(answers) ? answers : []).slice(0, 10).map((item) => ({ question: String(item?.question || "").slice(0, 2000), answer: String(item?.answer || "").replace(/\u0000/g, " ").slice(0, 5000) }));
    const evaluatedAnswers = normalizedAnswers.map((item) => scoreAnswer(item.question, item.answer, role));
    const average = (key) => evaluatedAnswers.length ? clamp(evaluatedAnswers.reduce((sum, item) => sum + Number(item[key] || 0), 0) / evaluatedAnswers.length) : 0;
    const mcqEvaluation = evaluateMcqs(config, mcqAnswers);
    const subjectiveScore = average("score");
    const totalQuestionCount = evaluatedAnswers.length + mcqEvaluation.total;
    const overallScore = totalQuestionCount ? clamp((subjectiveScore * evaluatedAnswers.length + mcqEvaluation.score * mcqEvaluation.total) / totalQuestionCount) : mcqEvaluation.score;
    const strongest = evaluatedAnswers.reduce((best, item) => !best || item.score > best.score ? item : best, null);
    const weakest = evaluatedAnswers.reduce((worst, item) => !worst || item.score < worst.score ? item : worst, null);
    const communication = average("communication");
    const answerQuality = average("answerQuality");
    const technicalKnowledge = average("technicalKnowledge");
    const confidence = average("confidence");
    const strengths = [];
    if (communication >= 70) strengths.push("Clearer communication across the completed answers.");
    if (answerQuality >= 70) strengths.push("Answers generally addressed the questions with useful detail.");
    if (technicalKnowledge >= 70) strengths.push("Technical concepts were demonstrated with relevant terminology.");
    if (confidence >= 70) strengths.push("Answers showed ownership and reasonably decisive explanations.");
    if (!strengths.length && strongest) strengths.push("The strongest answers were the ones with more direct, specific reasoning.");
    const improvements = [];
    if (communication < 70) improvements.push("Structure answers with a clear point, reasoning, and conclusion.");
    if (answerQuality < 70) improvements.push("Use concrete examples, evidence, and outcomes instead of general statements.");
    if (technicalKnowledge < 70) improvements.push("Review the core concepts most relevant to the selected role.");
    if (confidence < 70) improvements.push("Use direct language and clearly state what you did, why, and what happened.");
    if (!improvements.length) improvements.push("Keep practicing with progressively harder questions and measurable examples.");
    return {
        analysisMode: "local-fallback",
        analysisWarning: "AI analysis was unavailable, so this result uses a local transcript assessment instead. No AI-generated score is being presented as the fallback.",
        overallScore,
        subjectiveScore,
        communication,
        answerQuality,
        technicalKnowledge,
        confidence,
        performanceSummary: `Local assessment of ${evaluatedAnswers.length} written answer${evaluatedAnswers.length === 1 ? "" : "s"} plus ${mcqEvaluation.total} MCQ${mcqEvaluation.total === 1 ? "" : "s"}. The score is based on answer relevance, specificity, structure, observable ownership, and role-related terminology; MCQs are scored by their correct answers.`,
        strongestSkill: strongest ? strongest.score >= 70 ? "Your strongest demonstrated area was the answer with the clearest reasoning and evidence." : "No single skill was demonstrated strongly enough to identify as a clear standout." : "No written answer was available to identify a strongest skill.",
        skillToImprove: weakest ? "Improve the structure and specificity of your weaker answers, especially by connecting your response directly to the question and giving concrete evidence." : "Provide complete answers so a skill-level assessment can be made.",
        recommendedNextStep: "Retake the interview with the same role and focus on concise, structured answers with one concrete example or outcome per question.",
        strengths,
        improvements,
        evaluatedAnswers,
        totalQuestions: totalQuestionCount,
        subjectiveQuestions: evaluatedAnswers.length,
        mcqQuestions: mcqEvaluation.total,
        mcqScore: mcqEvaluation.score,
        mcqCorrect: mcqEvaluation.correct,
        mcqResults: mcqEvaluation.results,
    };
};

export default async function handler(req, res) {
    if (req.method !== "POST") return send(res, 405, { error: "Method not allowed." });
    const authHeader = req.headers.authorization || "";
    const accessToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!accessToken) return send(res, 401, { error: "Authentication required." });
    const { url: supabaseUrl, key: supabaseKey } = getSupabaseEnvironment();
    if (!supabaseUrl || !supabaseKey) {
        return send(res, 500, {
            error: "Server Supabase configuration is missing. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in Vercel (supported legacy and VITE_ aliases also work).",
        });
    }
    if (!isValidSupabaseUrl(supabaseUrl)) {
        return send(res, 500, {
            error: "The server Supabase URL is invalid. It must be an HTTPS *.supabase.co project URL.",
        });
    }
    try {
        const user = await validateSession(supabaseUrl, supabaseKey, accessToken);
        if (!user?.id) return send(res, 401, { error: "Invalid or expired session." });
        let body;
        try {
            body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
        } catch {
            return send(res, 400, { error: "Request body must contain valid JSON." });
        }
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return send(res, 400, { error: "Request body must be an object." });
        }
        const config = body.config || {};
        const submittedAnswers = Array.isArray(body.answers) ? body.answers.slice(0, 11) : [];
        const mcqSubmission = submittedAnswers.find((item) => item?.type === "mcqSubmission");
        const answers = submittedAnswers.filter((item) => item?.type !== "mcqSubmission").slice(0, 10);
        const mcqAnswers = Array.isArray(mcqSubmission?.mcqAnswers) ? mcqSubmission.mcqAnswers.slice(0, 10) : Array.isArray(body.mcqAnswers) ? body.mcqAnswers.slice(0, 10) : [];
        if (!answers.length && !mcqAnswers.length) return send(res, 400, { error: "No interview answers were provided." });
        return send(res, 200, buildFallbackEvaluation({ config, answers, mcqAnswers }));
    } catch (error) {
        console.error("AI MockHR local evaluation error:", error);
        return send(res, 500, { error: error?.message || "Unable to run the local interview assessment." });
    }
}
