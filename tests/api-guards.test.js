import test from "node:test";
import assert from "node:assert/strict";
import interview from "../api/interview.js";
import auth from "../api/auth.js";
import agent from "../api/agent.js";
import localEvaluate from "../api/local-evaluate.js";

function mockResponse() {
  return {
    statusCode: 200,
    headers: {},
    status(code) { this.statusCode = code; return this; },
    setHeader(name, value) { this.headers[name.toLowerCase()] = value; return this; },
    end(payload) { this.body = JSON.parse(payload); return this; },
  };
}

for (const [name, handler] of Object.entries({ interview, auth, agent, localEvaluate })) {
  test(name + " rejects GET requests without external calls", async () => {
    const res = mockResponse();
    await handler({ method: "GET", headers: {}, body: {} }, res);
    assert.equal(res.statusCode, 405);
    assert.equal(typeof res.body.error, "string");
  });
}

test("interviewer rejects unauthenticated requests", async () => {
  const res = mockResponse();
  await interview({ method: "POST", headers: {}, body: { action: "mcqs" } }, res);
  assert.equal(res.statusCode, 401);
});

test("fallback evaluator rejects unauthenticated requests", async () => {
  const res = mockResponse();
  await localEvaluate({ method: "POST", headers: {}, body: { answers: [{answer: "test"}] } }, res);
  assert.equal(res.statusCode, 401);
});
