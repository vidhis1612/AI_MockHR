import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import localEvaluate from '../api/local-evaluate.js';

test('client AI timeout reaches protected local evaluation with honest labels and no repeated AI call', async () => {
    const source = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
    const functions = source.slice(source.indexOf('async function getSessionToken()'), source.indexOf('function createLocalInterview('));
    const aiBudget = Number(source.match(/const ANALYSIS_TIMEOUT_MS = (\d+)/)[1]);
    const localBudget = Number(source.match(/const LOCAL_ANALYSIS_TIMEOUT_MS = (\d+)/)[1]);
    assert.ok(aiBudget + localBudget + 1200 < 60000, 'combined timeout budget leaves recovery time');
    const originalFetch = globalThis.fetch;
    const originalUrl = process.env.SUPABASE_URL;
    const originalKey = process.env.SUPABASE_PUBLISHABLE_KEY;
    process.env.SUPABASE_URL = 'https://qa.example.supabase.co';
    process.env.SUPABASE_PUBLISHABLE_KEY = 'qa-publishable-key';
    let aiCalls = 0;
    let localCalls = 0;
    const budgets = [];
    try {
        globalThis.fetch = async (url) => {
            assert.equal(String(url), 'https://qa.example.supabase.co/auth/v1/user');
            return new Response(JSON.stringify({ id: 'qa-timeout-user' }));
        };
        const clientFetch = async (url, options) => {
            assert.equal(options.headers.Authorization, 'Bearer qa-token');
            if (url === '/api/interview') {
                aiCalls += 1;
                return new Promise((resolve, reject) => options.signal.addEventListener('abort', () => reject(new DOMException('Simulated provider timeout', 'AbortError')), { once: true }));
            }
            assert.equal(url, '/api/local-evaluate');
            localCalls += 1;
            let status = 200;
            let payload;
            const res = {
                status(value) { status = value; return this; },
                setHeader() { return this; },
                end(value) { payload = value; },
            };
            await localEvaluate({ method: 'POST', headers: { authorization: options.headers.Authorization }, body: JSON.parse(options.body) }, res);
            return new Response(payload, { status });
        };
        const fastTimer = (callback, ms) => { budgets.push(ms); return setTimeout(callback, ms === aiBudget ? 10 : ms === localBudget ? 1000 : 1); };
        const requestAnalysis = new Function('supabase', 'fetch', 'setTimeout', 'clearTimeout', 'ANALYSIS_TIMEOUT_MS', 'LOCAL_ANALYSIS_TIMEOUT_MS', 'console', `${functions}\nreturn requestInterviewAnalysis;`)(
            { auth: { getSession: async () => ({ data: { session: { access_token: 'qa-token' } } }) } },
            clientFetch, fastTimer, clearTimeout, aiBudget, localBudget, { error() {}, warn() {} },
        );
        const result = await requestAnalysis({ jobRole: 'Software Developer', experience: 'Fresher' }, [{ question: 'How do you debug?', answer: 'I reproduce the issue, inspect logs, form a hypothesis, and add a regression test after fixing it.' }]);
        assert.equal(aiCalls, 1);
        assert.equal(localCalls, 1);
        assert.equal(result.analysisMode, 'local-fallback');
        assert.match(result.analysisWarning, /local transcript assessment/i);
        assert.equal(result.evaluatedAnswers.length, 1);
        assert.ok(budgets.includes(aiBudget));
        assert.ok(budgets.includes(localBudget));
    } finally {
        globalThis.fetch = originalFetch;
        if (originalUrl === undefined) delete process.env.SUPABASE_URL; else process.env.SUPABASE_URL = originalUrl;
        if (originalKey === undefined) delete process.env.SUPABASE_PUBLISHABLE_KEY; else process.env.SUPABASE_PUBLISHABLE_KEY = originalKey;
    }
});
