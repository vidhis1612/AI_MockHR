function calculateAnswerScore(answer) {
    if (!answer || !answer.trim()) {
        return {
            score: 0,
            communication: 0,
            answerQuality: 0,
            technicalKnowledge: 0,
            confidence: 0,
            feedback: "No answer was provided.",
        };
    }

    const text = answer.trim();
    const words = text.split(/\s+/).length;

    /* ================================
       ANSWER QUALITY
    ================================= */

    let answerQuality = 30;

    if (words >= 15) answerQuality += 15;
    if (words >= 30) answerQuality += 15;
    if (words >= 50) answerQuality += 10;

    /* ================================
       COMMUNICATION
    ================================= */

    let communication = 50;

    if (text.includes(".")) communication += 10;
    if (text.includes(",")) communication += 5;
    if (words >= 25) communication += 10;
    if (words >= 50) communication += 10;

    /* ================================
       TECHNICAL KNOWLEDGE
    ================================= */

    let technicalKnowledge = 40;

    const technicalWords = [
        "because",
        "example",
        "process",
        "method",
        "system",
        "data",
        "algorithm",
        "performance",
        "solution",
        "implementation",
        "experience",
        "project",
    ];

    technicalWords.forEach((word) => {
        if (text.toLowerCase().includes(word)) {
            technicalKnowledge += 4;
        }
    });

    /* ================================
       CONFIDENCE
    ================================= */

    let confidence = 50;

    const confidentWords = [
        "I",
        "I can",
        "I have",
        "I would",
        "I believe",
        "my experience",
        "I worked",
        "I developed",
    ];

    confidentWords.forEach((phrase) => {
        if (text.toLowerCase().includes(phrase.toLowerCase())) {
            confidence += 5;
        }
    });

    /* ================================
       LIMIT SCORES
    ================================= */

    answerQuality = Math.min(answerQuality, 100);
    communication = Math.min(communication, 100);
    technicalKnowledge = Math.min(technicalKnowledge, 100);
    confidence = Math.min(confidence, 100);

    /* ================================
       OVERALL
    ================================= */

    const score = Math.round(
        answerQuality * 0.30 +
        communication * 0.25 +
        technicalKnowledge * 0.30 +
        confidence * 0.15
    );

    /* ================================
       FEEDBACK
    ================================= */

    let feedback;

    if (score >= 85) {
        feedback =
            "Excellent answer. Your response was detailed, clear, and well structured.";
    } else if (score >= 70) {
        feedback =
            "Good answer. Try adding more specific examples and technical details.";
    } else if (score >= 50) {
        feedback =
            "Fair answer. Your response could be more detailed and better structured.";
    } else {
        feedback =
            "Your answer needs improvement. Try explaining your reasoning with examples.";
    }

    return {
        score,
        communication,
        answerQuality,
        technicalKnowledge,
        confidence,
        feedback,
    };
}


/* =========================================
   SCORE COMPLETE INTERVIEW
========================================= */

export function evaluateInterview(answers = []) {
    if (!answers.length) {
        return {
            overallScore: 0,
            communication: 0,
            answerQuality: 0,
            technicalKnowledge: 0,
            confidence: 0,
            evaluatedAnswers: [],
        };
    }

    const evaluatedAnswers = answers.map((item) => {
        const evaluation = calculateAnswerScore(item.answer);

        return {
            ...item,
            ...evaluation,
        };
    });

    const average = (key) =>
        Math.round(
            evaluatedAnswers.reduce(
                (total, answer) => total + answer[key],
                0
            ) / evaluatedAnswers.length
        );

    return {
        overallScore: average("score"),
        communication: average("communication"),
        answerQuality: average("answerQuality"),
        technicalKnowledge: average("technicalKnowledge"),
        confidence: average("confidence"),
        evaluatedAnswers,
    };
}