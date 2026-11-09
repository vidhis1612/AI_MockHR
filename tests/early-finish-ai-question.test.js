import test from "node:test";
import assert from "node:assert/strict";
import interview from "../api/interview.js";
import localEvaluate from "../api/local-evaluate.js";
import { getMcqsForInterview } from "../api/_mcqBank.js";

const makeResponse = () => ({
    statusCode: 200,
    headers: {},
    status(code) { this.statusCode = code; return this; },
    setHeader(name, value) { this.headers[name.toLowerCase()] = value; return this; },
    end(payload) { this.body = JSON.parse(payload); return this; },
});

const config = { jobRole: "Software Developer", interviewType: "Technical Interview", difficulty: "Medium" };
const keys = ["SUPABASE_URL", "SUPABASE_PROJECT_URL", "SUPABASE_PUBLISHABLE_KEY", "OPENAI_API_KEY"];
const withMockEnvironment = async (testFn, { enableAI = false } = {}) => {
    const originals = new Map(keys.map((key) => [key, process.env[key]]));
    const originalFetch = globalThis.fetch;
    try {
        for (const key of keys) delete process.env[key];
        process.env.SUPABASE_URL = "https://example.supabase.co";
        process.env.SUPABASE_PUBLISHABLE_KEY = "test-public-key";
        if (enableAI) process.env.OPENAI_API_KEY = "test-provider-key";
        return await testFn();
    } finally {
        globalThis.fetch = originalFetch;
        for (const [key, value] of originals) {
            if (value === undefined) delete process.env[key];
            else process.env[key] = value;
        }
    }
};

const request = (body) => ({
    method: "POST",
    headers: { authorization: "Bearer example-user-token" },
    body,
});

test("an early MCQ finish scores only submitted selections without calling the AI", async () => {
    await withMockEnvironment(async () => {
        const questions = getMcqsForInterview(config);
        assert.ok(questions.length >= 2);
        const correct = questions[0];
        const originalFetch = globalThis.fetch;
        globalThis.fetch = async (url, options) => {
            assert.equal(String(url), "https://example.supabase.co/auth/v1/user");
            assert.equal(options.headers.Authorization, "Bearer example-user-token");
            return new Response(JSON.stringify({ id: "user-123" }), { status: 200 });
        };
        const response = makeResponse();
        await interview(request({
            action: "evaluate",
            config,
            answers: [{
                type: "mcqSubmission",
                mcqAnswers: [{ id: correct.id, selectedIndex: correct.correctIndex }],
            }],
        }), response);
        assert.equal(response.statusCode, 200);
        assert.equal(response.body.analysisMode, "mcq-only");
        assert.equal(response.body.totalQuestions, 1);
        assert.equal(response.body.mcqQuestions, 1);
        assert.equal(response.body.mcqResults.length, 1);
        assert.equal(response.body.overallScore, 100);
        assert.deepEqual(response.body.evaluatedAnswers, []);
        assert.equal(globalThis.fetch === originalFetch, false);
    });
});

test("question generation reserves enough output tokens for structured responses", async () => {
    await withMockEnvironment(async () => {
        let providerPayload = null;
        globalThis.fetch = async (url, options) => {
            if (String(url).endsWith("/auth/v1/user")) {
                return new Response(JSON.stringify({ id: "user-123" }), { status: 200 });
            }
            assert.equal(String(url), "https://api.openai.com/v1/responses");
            providerPayload = JSON.parse(options.body);
            return new Response(JSON.stringify({
                status: "completed",
                output: [{ content: [{ type: "output_text", text: '{"question":"How would you optimize a slow application?"}' }] }],
            }), { status: 200 });
        };
        const response = makeResponse();
        await interview(request({ config, questionNumber: 5, maxQuestions: 6, history: [] }), response);
        assert.equal(response.statusCode, 200);
        assert.match(response.body.question, /optimize a slow application/);
        assert.ok(providerPayload.max_output_tokens >= 1000);
        assert.equal(providerPayload.text.format.type, "json_schema");
    }, { enableAI: true });
});

test("incomplete question JSON gets a specific recoverable error, never an analysis-error label", async () => {
    await withMockEnvironment(async () => {
        globalThis.fetch = async (url) => {
            if (String(url).endsWith("/auth/v1/user")) {
                return new Response(JSON.stringify({ id: "user-123" }), { status: 200 });
            }
            return new Response(JSON.stringify({
                status: "incomplete",
                incomplete_details: { reason: "max_output_tokens" },
                output_text: '{"question":',
            }), { status: 200 });
        };
        const response = makeResponse();
        await interview(request({ config, questionNumber: 5 }), response);
        assert.equal(response.statusCode, 502);
        assert.equal(response.body.code, "AI_QUESTION_INCOMPLETE");
        assert.doesNotMatch(response.body.error, /analysis data/i);
    }, { enableAI: true });
});

test("local analysis counts only selected MCQs when finished early", async () => {
    await withMockEnvironment(async () => {
        globalThis.fetch = async (url) => {
            assert.equal(String(url), "https://example.supabase.co/auth/v1/user");
            return new Response(JSON.stringify({ id: "user-123" }), { status: 200 });
        };
        const questions = getMcqsForInterview(config);
        const incorrectIndex = (questions[0].correctIndex + 1) % questions[0].options.length;
        const response = makeResponse();
        await localEvaluate(request({
            config,
            answers: [{ type: "mcqSubmission", mcqAnswers: [{ id: questions[0].id, selectedIndex: incorrectIndex }] }],
        }), response);
        assert.equal(response.statusCode, 200);
        assert.equal(response.body.totalQuestions, 1);
        assert.equal(response.body.mcqQuestions, 1);
        assert.equal(response.body.mcqResults.length, 1);
        assert.equal(response.body.mcqScore, 0);
    });
});
