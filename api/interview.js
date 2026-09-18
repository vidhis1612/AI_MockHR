const send = (res, status, body) => {
    res.status(status);
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(body));
};

export const maxDuration = 60;

const getEnvironment = () => ({
    supabaseUrl: process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL,
    supabaseKey:
        process.env.SUPABASE_PUBLISHABLE_KEY ||
        process.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    openAIKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL || "gpt-5.6-luna",
});

const extractOutputText = (data) => {
    if (typeof data?.output_text === "string") return data.output_text;

    return (data?.output || [])
        .flatMap((item) => item?.content || [])
        .map((content) => content?.text)
        .filter(Boolean)
        .join("\n");
};

const cleanJsonText = (text) =>
    String(text || "")
        .trim()
        .replace(/^\`\`\`json\s*/i, "")
        .replace(/^\`\`\`\s*/i, "")
        .replace(/\s*\`\`\`$/i, "")
        .trim();

const parseJsonOutput = (text) => {
    const cleaned = cleanJsonText(text);

    try {
        return JSON.parse(cleaned);
    } catch (error) {
        console.error("AI returned invalid JSON:", {
            message: error?.message,
            outputLength: cleaned.length,
            outputTail: cleaned.slice(-500),
        });
        throw new Error(
            "The AI returned incomplete analysis data. Please retry the interview analysis."
        );
    }
};

const validateSession = async (supabaseUrl, supabaseKey, accessToken) => {
    const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
        headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${accessToken}`,
        },
    });

    if (!response.ok) return null;
    return response.json();
};

const sanitizeResumeText = (value) =>
    String(value || "")
        .replace(/\u0000/g, " ")
        .slice(0, 16000);

const sanitizeAnswerText = (value) =>
    String(value || "")
        .replace(/\u0000/g, " ")
        .slice(0, 5000);

const evaluateInterview = async ({ openAIKey, model, config, answers }) => {
    const role = String(config?.jobRole || "Software Developer").trim();
    const type = String(config?.interviewType || "Mixed Interview").trim();
    const experience = String(config?.experience || "Fresher").trim();
    const difficulty = String(config?.difficulty || "Medium").trim();
    const resumeText = sanitizeResumeText(config?.resumeText);

    const normalizedAnswers = answers.slice(0, 10).map((item) => ({
        question: String(item?.question || "").slice(0, 2000),
        answer: sanitizeAnswerText(item?.answer),
    }));

    const transcript = normalizedAnswers
        .map(
            (item, index) =>
                `Question ${index + 1}: ${item.question}
Candidate answer: ${item.answer}`
        )
        .join("\n\n");

    const resumeContext = resumeText
        ? `\n\nCandidate resume context (use only as evidence; do not invent facts):
${resumeText}`
        : "";

    const prompt = `You are a senior human interviewer and assessment specialist evaluating a completed ${type} interview for a ${role} candidate at the ${experience} experience level and ${difficulty} difficulty.

Evaluate the candidate's actual answers against the questions they were asked. Do NOT score based on answer length alone. Do NOT use fixed/default numbers. Every score must be justified by the content of the answers.

Interview transcript:
${transcript}
${resumeContext}

Evaluation rules:
- Evaluate every answer independently and then form an overall assessment.
- Communication: clarity, structure, relevance, precision, and ability to explain ideas.
- Answer quality: whether the candidate directly answered the question, used useful reasoning/examples, and avoided unsupported or vague claims.
- Technical knowledge: correctness, depth, terminology, reasoning, and role relevance. For HR questions, assess only technical substance actually present.
- Confidence: assess observable language such as decisiveness, ownership, specificity, and hedging. Do not infer mental state or personality.
- Overall score must reflect the four dimensions and the actual evidence in the transcript.
- Adjust expectations for the stated experience level.
- Adjust expectations for the selected difficulty: Easy focuses on fundamentals and direct questions; Medium uses realistic practical reasoning and moderate depth; Hard uses deeper reasoning, trade-offs, edge cases, and stronger follow-up expectations.
- For technical questions, identify factual mistakes or misconceptions when present.
- For behavioral questions, assess specificity, ownership, context, actions, and outcomes.
- Give actionable feedback tied to the candidate's answers.
- Identify the candidate's strongest skill from demonstrated evidence in the interview.
- Identify one skill or area that would most improve the candidate's performance.
- Recommend one concrete next step the candidate can take before the next interview.
- Keep strongestSkill, skillToImprove, and recommendedNextStep concise (one short sentence or phrase each).
- Do not invent experience, projects, technologies, or facts.
- All scores must be integers from 0 to 100.
- Return exactly one evaluatedAnswers item for each interview answer.
- Keep every feedback and summary concise so the response cannot be truncated.
- Do not include the candidate's full answer in the AI output; the server will attach the original answer.

Return only the requested structured JSON.`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 50000);

    try {
        const response = await fetch("https://api.openai.com/v1/responses", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${openAIKey}`,
            },
            body: JSON.stringify({
                model,
                input: prompt,
                max_output_tokens: 5000,
                text: {
                    format: {
                        type: "json_schema",
                        name: "interview_evaluation",
                        strict: true,
                        schema: {
                            type: "object",
                            additionalProperties: false,
                            properties: {
                                overallScore: { type: "integer" },
                                communication: { type: "integer" },
                                answerQuality: { type: "integer" },
                                technicalKnowledge: { type: "integer" },
                                confidence: { type: "integer" },
                                performanceSummary: { type: "string" },
                                strongestSkill: { type: "string" },
                                skillToImprove: { type: "string" },
                                recommendedNextStep: { type: "string" },
                                strengths: {
                                    type: "array",
                                    items: { type: "string" },
                                },
                                improvements: {
                                    type: "array",
                                    items: { type: "string" },
                                },
                                evaluatedAnswers: {
                                    type: "array",
                                    items: {
                                        type: "object",
                                        additionalProperties: false,
                                        properties: {
                                            question: { type: "string" },
                                            score: { type: "integer" },
                                            communication: { type: "integer" },
                                            answerQuality: { type: "integer" },
                                            technicalKnowledge: { type: "integer" },
                                            confidence: { type: "integer" },
                                            feedback: { type: "string" },
                                        },
                                        required: [
                                            "question",
                                            "score",
                                            "communication",
                                            "answerQuality",
                                            "technicalKnowledge",
                                            "confidence",
                                            "feedback",
                                        ],
                                    },
                                },
                            },
                            required: [
                                "overallScore",
                                "communication",
                                "answerQuality",
                                "technicalKnowledge",
                                "confidence",
                                "performanceSummary",
                                "strongestSkill",
                                "skillToImprove",
                                "recommendedNextStep",
                                "strengths",
                                "improvements",
                                "evaluatedAnswers",
                            ],
                        },
                    },
                },
            }),
            signal: controller.signal,
        });

        if (!response.ok) {
            const providerError = await response.text();
            console.error("OpenAI evaluation error:", providerError);

            let detail = "The AI could not evaluate this interview.";
            try {
                const parsed = JSON.parse(providerError);
                detail = parsed?.error?.message || detail;
            } catch {
                // Keep the safe generic message for non-JSON provider responses.
            }

            throw new Error(detail);
        }

        const data = await response.json();
        const outputText = extractOutputText(data);

        if (!outputText) {
            throw new Error("The AI returned an empty evaluation.");
        }

        const output = parseJsonOutput(outputText);

        if (
            !Array.isArray(output.evaluatedAnswers) ||
            output.evaluatedAnswers.length !== normalizedAnswers.length
        ) {
            throw new Error(
                "The AI returned an incomplete evaluation. Please retry the interview analysis."
            );
        }

        output.evaluatedAnswers = output.evaluatedAnswers.map((item, index) => ({
            ...item,
            question: normalizedAnswers[index].question,
            answer: normalizedAnswers[index].answer,
        }));

        return output;
    } catch (error) {
        if (error?.name === "AbortError") {
            throw new Error("The AI evaluation took too long. Please try again.");
        }
        throw error;
    } finally {
        clearTimeout(timeout);
    }
};

export default async function handler(req, res) {
    if (req.method !== "POST") {
        return send(res, 405, { error: "Method not allowed." });
    }

    const authHeader = req.headers.authorization || "";
    const accessToken = authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : "";

    if (!accessToken) {
        return send(res, 401, { error: "Authentication required." });
    }

    const { supabaseUrl, supabaseKey, openAIKey, model } = getEnvironment();

    if (!supabaseUrl || !supabaseKey) {
        return send(res, 500, {
            error: "Server Supabase configuration is missing.",
        });
    }

    if (!openAIKey) {
        return send(res, 503, {
            error: "AI interviewer is not configured yet. Add OPENAI_API_KEY to the server environment.",
        });
    }

    try {
        const user = await validateSession(supabaseUrl, supabaseKey, accessToken);

        if (!user?.id) {
            return send(res, 401, { error: "Invalid or expired session." });
        }

        const body =
            typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
        const action = body.action || "question";

        if (action === "evaluate") {
            const answers = Array.isArray(body.answers)
                ? body.answers.slice(0, 10)
                : [];

            if (!answers.length) {
                return send(res, 400, {
                    error: "No interview answers were provided.",
                });
            }

            const evaluation = await evaluateInterview({
                openAIKey,
                model,
                config: body.config || {},
                answers,
            });

            return send(res, 200, evaluation);
        }

        const config = body.config || {};
        const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
        const questionNumber = Number(body.questionNumber || history.length + 1);
        const maxQuestions = Math.min(
            Math.max(Number(body.maxQuestions || 6), 1),
            10
        );
        const role = String(config.jobRole || "Software Developer").trim();
        const type = String(config.interviewType || "Mixed Interview").trim();
        const experience = String(config.experience || "Fresher").trim();
        const difficulty = String(config.difficulty || "Medium").trim();
        const resumeText = sanitizeResumeText(config.resumeText);

        const historyText = history.length
            ? history
                  .map(
                      (item, index) =>
                          `Q${index + 1}: ${String(item.question || "")}
Candidate answer: ${sanitizeAnswerText(item.answer)}`
                  )
                  .join("\n\n")
            : "No questions have been asked yet.";

        const resumeContext = resumeText
            ? `\n\nCandidate resume context (use only to ask grounded questions; do not invent facts):
${resumeText}`
            : "";

        const prompt = `You are the interviewer inside AI MockHR. Conduct a realistic ${type} interview for a ${role} candidate with ${experience} experience at ${difficulty} difficulty.

This is question ${questionNumber} of at most ${maxQuestions}.
Previous interview:
${historyText}${resumeContext}

Generate exactly ONE next interview question.

Rules:
- Adapt the next question to the candidate's previous answer when one exists.
- Use the resume context when present to ask grounded questions about actual experience, projects, skills, or achievements.
- For HR interviews, focus on motivation, communication, ownership, teamwork, conflict, leadership, and behavioral evidence.
- For technical interviews, ask role-relevant technical questions and progressively probe weak or interesting areas from the answer.
- For mixed interviews, alternate naturally between behavioral and technical areas.
- Match the stated experience level.
- Match the selected difficulty. Easy: fundamentals and direct questions. Medium: practical reasoning and realistic depth. Hard: deeper technical or behavioral probing, trade-offs, edge cases, and multi-step reasoning.
- Do not repeat a previous question.
- Do not make a Hard question unfair for the candidate’s stated experience level.
- Do not give feedback, hints, an answer, or multiple questions.
- Keep it concise and natural, like a human interviewer speaking.`;

        const aiResponse = await fetch("https://api.openai.com/v1/responses", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${openAIKey}`,
            },
            body: JSON.stringify({
                model,
                input: prompt,
                max_output_tokens: 220,
                text: {
                    format: {
                        type: "json_schema",
                        name: "next_interview_question",
                        strict: true,
                        schema: {
                            type: "object",
                            additionalProperties: false,
                            properties: {
                                question: { type: "string" },
                            },
                            required: ["question"],
                        },
                    },
                },
            }),
        });

        if (!aiResponse.ok) {
            const providerError = await aiResponse.text();
            console.error("OpenAI interviewer error:", providerError);
            return send(res, 502, {
                error: "The AI interviewer could not generate the next question.",
            });
        }

        const aiData = await aiResponse.json();
        const outputText = extractOutputText(aiData);
        const parsed = parseJsonOutput(outputText);
        const question = String(parsed?.question || "").trim();

        if (!question) {
            return send(res, 502, {
                error: "The AI interviewer returned an empty question.",
            });
        }

        return send(res, 200, { question, questionNumber, maxQuestions });
    } catch (error) {
        console.error("AI MockHR interviewer error:", error);
        return send(res, 500, {
            error: error.message || "Unable to process the interview right now.",
        });
    }
}
