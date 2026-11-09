import test from "node:test";
import assert from "node:assert/strict";
import localEvaluate from "../api/local-evaluate.js";
import { getMcqsForInterview } from "../api/_mcqBank.js";

function mockResponse() {
    return {
        statusCode: 200,
        headers: {},
        status(code) { this.statusCode = code; return this; },
        setHeader(name, value) { this.headers[name.toLowerCase()] = value; return this; },
        end(json) { this.body = JSON.parse(json); return this; },
    };
}

test("review results preserve each MCQ question, choices, selected answer and correct answer", async () => {
    const originalFetch = globalThis.fetch;
    const savedUrl = process.env.SUPABASE_URL;
    const savedKey = process.env.SUPABASE_PUBLISHABLE_KEY;
    try {
        process.env.SUPABASE_URL = "https://example.supabase.co";
        process.env.SUPABASE_PUBLISHABLE_KEY = "test-key";
        globalThis.fetch = async (url, options) => {
            assert.equal(String(url), "https://example.supabase.co/auth/v1/user");
            assert.equal(options.headers.Authorization, "Bearer test-user-token");
            return new Response(JSON.stringify({ id: "test-user-id" }), { status: 200 });
        };
        const config = { jobRole: "Backend Developer", interviewType: "HR Interview" };
        const questions = getMcqsForInterview(config);
        const answers = questions.map((q, index) => ({ id: q.id, selectedIndex: index === 0 ? q.correctIndex : (q.correctIndex + 1) % 4 }));
        const res = mockResponse();
        await localEvaluate({
            method: "POST",
            headers: { authorization: "Bearer test-user-token" },
            body: { config, mcqAnswers: answers },
        }, res);
        assert.equal(res.statusCode, 200);
        assert.equal(res.body.mcqResults.length, 4);
        for (let i = 0; i < 4; i += 1) {
            const item = res.body.mcqResults[i];
            assert.equal(item.question, questions[i].question);
            assert.deepEqual(item.options, questions[i].options);
            assert.equal(item.correctIndex, questions[i].correctIndex);
            assert.equal(item.selectedIndex, answers[i].selectedIndex);
            assert.equal(item.isCorrect, i === 0);
        }
    } finally {
        globalThis.fetch = originalFetch;
        if (savedUrl === undefined) delete process.env.SUPABASE_URL;
        else process.env.SUPABASE_URL = savedUrl;
        if (savedKey === undefined) delete process.env.SUPABASE_PUBLISHABLE_KEY;
        else process.env.SUPABASE_PUBLISHABLE_KEY = savedKey;
    }
});
