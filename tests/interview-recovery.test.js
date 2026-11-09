import test from "node:test";
import assert from "node:assert/strict";
import interview from "../api/interview.js";
import localEvaluate from "../api/local-evaluate.js";
import { getMcqsForInterview } from "../api/_mcqBank.js";
import {
    saveLocalInterviewHistory,
    loadLocalInterviewHistory,
    saveUnsavedInterviewHistory,
    loadUnsavedInterviewHistory,
    clearUnsavedInterviewHistory,
} from "../src/interviewHistoryCache.js";

const mockResponse = () => ({
    statusCode: 200, headers: {},
    status(code) { this.statusCode = code; return this; },
    setHeader(key, value) { this.headers[key] = value; return this; },
    end(value) { this.body = JSON.parse(value); return this; },
});

function memoryStorage() {
    const records = new Map();
    return {
        setItem: (key, value) => records.set(key, value),
        getItem: (key) => records.get(key) ?? null,
        removeItem: (key) => records.delete(key),
    };
}

test("full-answer pending reviews are held per account in session storage, not persistent local storage", () => {
    const oldLocal = globalThis.localStorage;
    const oldSession = globalThis.sessionStorage;
    globalThis.localStorage = memoryStorage();
    globalThis.sessionStorage = memoryStorage();
    try {
        const pending = {
            id: "local-test-1", userId: "alice",
            jobRole: "Engineer", evaluatedAnswers: [{ question: "Private question", answer: "Private answer" }],
            mcqResults: [{ question: "Private MCQ" }],
            analysis: { performanceSummary: "Private evaluation" },
            interviewConfig: { jobRole: "Engineer", resumeText: "Private resume" },
        };
        const persisted = { ...pending, id: "db-test-1" };
        saveLocalInterviewHistory("alice", [pending, persisted]);
        assert.equal(loadLocalInterviewHistory("alice").length, 1);
        const stored = globalThis.localStorage.getItem("aiMockHR_interviewHistory_alice");
        for (const secret of ["Private question", "Private answer", "Private MCQ", "Private evaluation", "Private resume"]) {
            assert.ok(!stored.includes(secret), secret);
        }
        saveUnsavedInterviewHistory("alice", [pending]);
        assert.equal(loadUnsavedInterviewHistory("alice")[0].evaluatedAnswers[0].answer, "Private answer");
        assert.deepEqual(loadUnsavedInterviewHistory("bob"), []);
        clearUnsavedInterviewHistory("alice");
        assert.deepEqual(loadUnsavedInterviewHistory("alice"), []);
    } finally {
        globalThis.localStorage = oldLocal;
        globalThis.sessionStorage = oldSession;
    }
});

test("AI endpoints reject malformed JSON bodies after successful authentication", async () => {
    const oldFetch = globalThis.fetch;
    const oldUrl = process.env.SUPABASE_URL;
    const oldKey = process.env.SUPABASE_PUBLISHABLE_KEY;
    try {
        process.env.SUPABASE_URL = "https://example.supabase.co";
        process.env.SUPABASE_PUBLISHABLE_KEY = "fake-key";
        globalThis.fetch = async () => new Response(JSON.stringify({ id: "test-user" }), { status: 200 });
        for (const handler of [interview, localEvaluate]) {
            const res = mockResponse();
            await handler({
                method: "POST", headers: { authorization: "Bearer fake-token" }, body: "{oops",
            }, res);
            assert.equal(res.statusCode, 400);
            assert.match(res.body.error, /valid JSON/i);
        }
    } finally {
        globalThis.fetch = oldFetch;
        if (oldUrl === undefined) delete process.env.SUPABASE_URL;
        else process.env.SUPABASE_URL = oldUrl;
        if (oldKey === undefined) delete process.env.SUPABASE_PUBLISHABLE_KEY;
        else process.env.SUPABASE_PUBLISHABLE_KEY = oldKey;
    }
});

test("null and malformed MCQ selections are never interpreted as option A", async () => {
    const oldFetch = globalThis.fetch;
    const oldUrl = process.env.SUPABASE_URL;
    const oldKey = process.env.SUPABASE_PUBLISHABLE_KEY;
    try {
        process.env.SUPABASE_URL = "https://example.supabase.co";
        process.env.SUPABASE_PUBLISHABLE_KEY = "fake-key";
        globalThis.fetch = async () => new Response(JSON.stringify({ id: "test-user" }), { status: 200 });
        const config = { jobRole: "Software Developer", interviewType: "Technical Interview" };
        const question = getMcqsForInterview(config).find((item) => item.correctIndex === 0) || getMcqsForInterview(config)[0];
        for (const handler of [interview, localEvaluate]) {
            const res = mockResponse();
            const submission = { type: "mcqSubmission", mcqAnswers: [{ id: question.id, selectedIndex: null }] };
            await handler({
                method: "POST", headers: { authorization: "Bearer fake-token" },
                body: { action: "evaluate", config, answers: [submission] },
            }, res);
            assert.equal(res.statusCode, 200);
            assert.equal(res.body.mcqResults[0].selectedIndex, -1);
            assert.equal(res.body.mcqResults[0].isCorrect, false);
        }
    } finally {
        globalThis.fetch = oldFetch;
        if (oldUrl === undefined) delete process.env.SUPABASE_URL;
        else process.env.SUPABASE_URL = oldUrl;
        if (oldKey === undefined) delete process.env.SUPABASE_PUBLISHABLE_KEY;
        else process.env.SUPABASE_PUBLISHABLE_KEY = oldKey;
    }
});

test("incomplete AI evaluations return an explicit error instead of truncated scores", async () => {
    const oldFetch = globalThis.fetch;
    const originals = new Map(["SUPABASE_URL","SUPABASE_PUBLISHABLE_KEY","OPENAI_API_KEY"].map(k=>[k,process.env[k]]));
    try {
        process.env.SUPABASE_URL = "https://example.supabase.co";
        process.env.SUPABASE_PUBLISHABLE_KEY = "fake-key";
        process.env.OPENAI_API_KEY = "fake-ai-key";
        let payload;
        globalThis.fetch = async (url, options) => {
            if (String(url).endsWith("/auth/v1/user")) return new Response(JSON.stringify({ id: "test-user" }), { status: 200 });
            payload = JSON.parse(options.body);
            return new Response(JSON.stringify({ status: "incomplete", incomplete_details: { reason: "max_output_tokens" }, output_text: '{"overallScore":50}' }), { status: 200 });
        };
        const res = mockResponse();
        await interview({
            method: "POST", headers: { authorization: "Bearer fake-token" },
            body: { action: "evaluate", config: { jobRole: "Software Developer" }, answers: [{ question: "Question?", answer: "An answer." }] },
        }, res);
        assert.equal(res.statusCode, 500);
        assert.match(res.body.error, /output budget/i);
        assert.ok(payload.max_output_tokens >= 3500);
    } finally {
        globalThis.fetch = oldFetch;
        for (const [key, value] of originals) {
            if (value === undefined) delete process.env[key];
            else process.env[key] = value;
        }
    }
});

test("room progress restores only within the same tab, user, configuration and expiry", async () => {
    const { loadRoomProgress, saveRoomProgress, clearRoomProgress } = await import("../src/roomProgress.js");
    const oldSession = globalThis.sessionStorage;
    const oldLocal = globalThis.localStorage;
    globalThis.sessionStorage = memoryStorage();
    globalThis.localStorage = memoryStorage();
    const config = { jobRole: "Software Developer", interviewType: "Technical Interview", difficulty: "Medium" };
    const progress = {
        phase: "mcq",
        mcqs: [{ id: "first", question: "What is a test?", options: ["A", "B", "C", "D"] }],
        currentMcq: 0, selectedOption: 1, mcqAnswers: [], currentQuestion: 0,
        question: "", answer: "", answers: [],
    };
    try {
        saveRoomProgress("alice", config, progress);
        assert.equal(loadRoomProgress("alice", config)?.selectedOption, 1);
        assert.equal(loadRoomProgress("alice", { ...config, difficulty: "Hard" }), null);
        assert.equal(loadRoomProgress("bob", config), null);
        assert.equal(globalThis.localStorage.getItem("aiMockHR_roomProgress_alice"), null);
        const key = "aiMockHR_roomProgress_alice";
        const stale = JSON.parse(globalThis.sessionStorage.getItem(key));
        stale.savedAt = Date.now() - 4 * 60 * 60 * 1000;
        globalThis.sessionStorage.setItem(key, JSON.stringify(stale));
        assert.equal(loadRoomProgress("alice", config), null);
        saveRoomProgress("alice", config, progress);
        clearRoomProgress("alice");
        assert.equal(loadRoomProgress("alice", config), null);
    } finally {
        globalThis.localStorage = oldLocal;
        globalThis.sessionStorage = oldSession;
    }
});
