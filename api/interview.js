const json = (status, body) => ({
    status,
    headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
    },
    body: JSON.stringify(body),
});

const send = (res, status, body) => {
    res.status(status);
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(body));
};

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

const parseQuestion = (text) => {
    const cleaned = String(text || "")
        .trim()
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

    try {
        const parsed = JSON.parse(cleaned);
        if (typeof parsed.question === "string" && parsed.question.trim()) {
            return parsed.question.trim();
        }
    } catch {
        // Fall through to a plain-text question.
    }

    return cleaned.replace(/^\s*question\s*:\s*/i, "").trim();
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
        const user = await validateSession(
            supabaseUrl,
            supabaseKey,
            accessToken
        );

        if (!user?.id) {
            return send(res, 401, { error: "Invalid or expired session." });
        }

        const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
        const config = body.config || {};
        const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
        const questionNumber = Number(body.questionNumber || history.length + 1);
        const maxQuestions = Math.min(Math.max(Number(body.maxQuestions || 6), 1), 10);

        const role = String(config.jobRole || "Software Developer").trim();
        const type = String(config.interviewType || "Mixed Interview").trim();
        const experience = String(config.experience || "Fresher").trim();

        const historyText = history.length
            ? history
                  .map(
                      (item, index) =>
                          `Q${index + 1}: ${String(item.question || "")}\nCandidate answer: ${String(item.answer || "")}`
                  )
                  .join("\n\n")
            : "No questions have been asked yet.";

        const prompt = `You are the interviewer inside AI MockHR. Conduct a realistic ${type} interview for a ${role} candidate with ${experience} experience.

This is question ${questionNumber} of at most ${maxQuestions}.
Previous interview:
${historyText}

Generate exactly ONE next interview question.
Rules:
- Adapt the next question to the candidate's previous answer when one exists.
- For HR interviews, focus on motivation, communication, ownership, teamwork, conflict, leadership, and behavioral evidence.
- For technical interviews, ask role-relevant technical questions and progressively probe weak or interesting areas from the answer.
- For mixed interviews, alternate naturally between behavioral and technical areas.
- Match the stated experience level.
- Do not repeat a previous question.
- Do not give feedback, hints, an answer, or multiple questions.
- Keep it concise and natural, like a human interviewer speaking.
- Return ONLY valid JSON in this exact shape: {"question":"..."}`;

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
        const question = parseQuestion(extractOutputText(aiData));

        if (!question) {
            return send(res, 502, {
                error: "The AI interviewer returned an empty question.",
            });
        }

        return send(res, 200, {
            question,
            questionNumber,
            maxQuestions,
            userId: user.id,
        });
    } catch (error) {
        console.error("AI MockHR interviewer error:", error);
        return send(res, 500, {
            error: "Unable to generate the interview question right now.",
        });
    }
}
