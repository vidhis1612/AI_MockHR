import { supabase } from "./supabase";

const toPersistedConfig = (config = {}) => ({
    jobRole: config.jobRole || "",
    interviewType: config.interviewType || "",
    experience: config.experience || "",
    difficulty: config.difficulty || "Medium",
    resumeFileName: config.resumeFileName || "",
    hasResume: Boolean(config.resumeText),
});

const mapInterview = (row) => {
    const storedEvaluation = row.evaluated_answers || [];
    const hasStructuredEvaluation =
        storedEvaluation &&
        !Array.isArray(storedEvaluation) &&
        typeof storedEvaluation === "object";

    return {
        id: row.id,
        score: Number(row.score || 0),
        communication: Number(row.communication || 0),
        answerQuality: Number(row.answer_quality || 0),
        technicalKnowledge: Number(row.technical_knowledge || 0),
        confidence: Number(row.confidence || 0),
        jobRole: row.job_role || "Not specified",
        interviewType: row.interview_type || "Not specified",
        experience: row.experience || "Not specified",
        questionsAnswered: Number(row.questions_answered || 0),
        evaluatedAnswers: hasStructuredEvaluation
            ? storedEvaluation.answers || []
            : storedEvaluation,
        mcqResults: hasStructuredEvaluation
            ? storedEvaluation.mcqResults || []
            : [],
        analysis: hasStructuredEvaluation
            ? storedEvaluation.analysis || null
            : null,
        interviewConfig: row.interview_config || {},
        analysisMode: hasStructuredEvaluation ? storedEvaluation.analysisMode || "unknown" : "unknown",
        analysisWarning: hasStructuredEvaluation ? storedEvaluation.analysisWarning || "" : "",
    };
};

export async function getInterviewHistory(userId) {
    if (!userId) return [];

    const { data, error } = await supabase
        .from("interviews")
        .select(
            "id, job_role, interview_type, experience, score, communication, answer_quality, technical_knowledge, confidence, questions_answered, evaluated_answers, interview_config, created_at"
        )
        .eq("user_id", userId)
        .order("created_at", { ascending: true });

    if (error) {
        throw error;
    }

    return (data || []).map(mapInterview);
}

export async function saveInterview({ userId, config, evaluation, answers }) {
    if (!userId) {
        throw new Error("You must be signed in to save an interview.");
    }

    const persistedConfig = toPersistedConfig(config);
    const totalQuestions = Number(
        evaluation.totalQuestions ||
            (answers?.filter((item) => item?.type !== "mcqSubmission").length || 0) +
                Number(evaluation.mcqQuestions || 0)
    );

    const storedEvaluation = {
        analysisMode: evaluation.analysisMode || "unknown",
        analysisWarning: evaluation.analysisWarning || "",
        answers: evaluation.evaluatedAnswers || [],
        mcqResults: evaluation.mcqResults || [],
        mcqCorrect: Number(evaluation.mcqCorrect || 0),
        mcqQuestions: Number(evaluation.mcqQuestions || 0),
        analysis: {
            performanceSummary: evaluation.performanceSummary || "",
            strongestSkill: evaluation.strongestSkill || "",
            skillToImprove: evaluation.skillToImprove || "",
            recommendedNextStep: evaluation.recommendedNextStep || "",
            strengths: evaluation.strengths || [],
            improvements: evaluation.improvements || [],
        },
    };

    const { data, error } = await supabase
        .from("interviews")
        .insert({
            user_id: userId,
            job_role: persistedConfig.jobRole || "Not specified",
            interview_type: persistedConfig.interviewType || "Not specified",
            experience: persistedConfig.experience || "Not specified",
            score: evaluation.overallScore,
            communication: evaluation.communication,
            answer_quality: evaluation.answerQuality,
            technical_knowledge: evaluation.technicalKnowledge,
            confidence: evaluation.confidence,
            questions_answered: totalQuestions,
            evaluated_answers: storedEvaluation,
            interview_config: persistedConfig,
        })
        .select(
            "id, job_role, interview_type, experience, score, communication, answer_quality, technical_knowledge, confidence, questions_answered, created_at"
        )
        .single();

    if (error) {
        throw error;
    }

    return mapInterview({
        ...data,
        evaluated_answers: storedEvaluation,
        interview_config: persistedConfig,
    });
}

