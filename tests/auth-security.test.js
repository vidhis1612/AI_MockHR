import test from "node:test";
import assert from "node:assert/strict";
import auth from "../api/auth.js";
import interview from "../api/interview.js";
import agent from "../api/agent.js";
import localEvaluate from "../api/local-evaluate.js";

function response() {
  return {
    statusCode: 200,
    headers: {},
    status(code) { this.statusCode = code; return this; },
    setHeader(name, value) { this.headers[name.toLowerCase()] = value; return this; },
    end(payload) { this.body = JSON.parse(payload); return this; },
  };
}

const makeRequest = (body, token) => ({
  method: "POST",
  headers: token ? { authorization: `Bearer ${token}` } : {},
  body,
});

async function isolatedEnvironment(fn) {
  const keys = [
    "SUPABASE_URL", "SUPABASE_PROJECT_URL", "VITE_SUPABASE_URL",
    "VITE_SUPABASE_PROJECT_URL", "SUPABASE_PUBLISHABLE_KEY",
    "SUPABASE_ANON_KEY", "SUPABASE_KEY", "VITE_SUPABASE_PUBLISHABLE_KEY",
    "VITE_SUPABASE_ANON_KEY", "VITE_SUPABASE_KEY",
    "OPENAI_API_KEY", "GEMINI_API_KEY",
  ];
  const oldValues = new Map(keys.map((key) => [key, process.env[key]]));
  const oldFetch = globalThis.fetch;
  try {
    for (const key of keys) delete process.env[key];
    process.env.SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_PUBLISHABLE_KEY = "test-publishable-key";
    process.env.OPENAI_API_KEY = "test-ai-key";
    return await fn();
  } finally {
    globalThis.fetch = oldFetch;
    for (const [key, value] of oldValues) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test("authentication fallback sends password only to configured Supabase project", async () => {
  await isolatedEnvironment(async () => {
    const calls = [];
    globalThis.fetch = async (url, options) => {
      calls.push({ url: String(url), options });
      return new Response(JSON.stringify({
        access_token: "access-test",
        refresh_token: "refresh-test",
        user: { id: "user-test" },
      }), { status: 200, headers: { "content-type": "application/json" } });
    };
    const res = response();
    await auth(makeRequest({
      action: "signIn", email: " Person@Example.Com ", password: "test-password",
    }), res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.headers["cache-control"], "no-store");
    assert.equal(res.body.access_token, "access-test");
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, "https://example.supabase.co/auth/v1/token?grant_type=password");
    assert.equal(calls[0].options.headers.apikey, "test-publishable-key");
    assert.deepEqual(JSON.parse(calls[0].options.body), {
      email: "person@example.com", password: "test-password",
    });
  });
});

test("authentication fallback rejects incomplete credentials without an upstream call", async () => {
  await isolatedEnvironment(async () => {
    globalThis.fetch = () => { throw new Error("Unexpected network request"); };
    const res = response();
    await auth(makeRequest({ action: "signIn", email: "person@example.com" }), res);
    assert.equal(res.statusCode, 400);
  });
});

test("authentication fallback propagates invalid-credential response without issuing tokens", async () => {
  await isolatedEnvironment(async () => {
    globalThis.fetch = async () => new Response(JSON.stringify({
      code: "invalid_credentials", message: "Invalid login credentials",
    }), { status: 400 });
    const res = response();
    await auth(makeRequest({
      action: "signIn", email: "person@example.com", password: "wrong",
    }), res);
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.code, "invalid_credentials");
    assert.equal(res.body.access_token, undefined);
  });
});

test("password update forwards token in Authorization rather than request URL", async () => {
  await isolatedEnvironment(async () => {
    let call;
    globalThis.fetch = async (url, options) => {
      call = { url: String(url), options };
      return new Response(JSON.stringify({ id: "user-test" }), { status: 200 });
    };
    const res = response();
    await auth(makeRequest({
      action: "updatePassword", accessToken: "recovery-token", password: "new-password",
    }), res);
    assert.equal(res.statusCode, 200);
    assert.equal(call.url, "https://example.supabase.co/auth/v1/user");
    assert.equal(call.options.method, "PUT");
    assert.equal(call.options.headers.Authorization, "Bearer recovery-token");
    assert.deepEqual(JSON.parse(call.options.body), { password: "new-password" });
  });
});

for (const [name, handler] of Object.entries({ interview, agent, localEvaluate })) {
  test(`${name} rejects an invalid user token before any AI call`, async () => {
    await isolatedEnvironment(async () => {
      const urls = [];
      globalThis.fetch = async (url, options) => {
        urls.push(String(url));
        assert.equal(options.headers.Authorization, "Bearer invalid-user-token");
        return new Response(JSON.stringify({ message: "Invalid JWT" }), { status: 401 });
      };
      const res = response();
      await handler(makeRequest({ action: "mcqs", config: {}, answers: [{ answer: "hello" }] }, "invalid-user-token"), res);
      assert.equal(res.statusCode, 401);
      assert.equal(urls.length, 1);
      assert.equal(urls[0], "https://example.supabase.co/auth/v1/user");
    });
  });
}

test("auth API rejects untrusted Supabase URLs before receiving credentials", async () => {
  await isolatedEnvironment(async () => {
    process.env.SUPABASE_URL = "https://example.supabase.co.attacker.test";
    globalThis.fetch = () => { throw new Error("Credentials must never leave the server"); };
    const res = response();
    await auth(makeRequest({
      action: "signIn", email: "person@example.com", password: "test-password",
    }), res);
    assert.equal(res.statusCode, 500);
    assert.match(res.body.error, /invalid/i);
  });
});
