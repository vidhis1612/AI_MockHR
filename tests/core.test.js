import test from "node:test";
import assert from "node:assert/strict";
import { getMcqsForInterview } from "../api/_mcqBank.js";
import { evaluateInterview } from "../src/scoringEngine.js";
import questionBank from "../src/questionBank.js";

test("each interview mode returns four valid MCQs with unique IDs", () => {
  for (const jobRole of Object.keys(questionBank)) {
    for (const interviewType of ["HR Interview", "Technical Interview", "Mixed Interview"]) {
      const questions = getMcqsForInterview({ jobRole, interviewType });
      assert.equal(questions.length, 4, jobRole + ": " + interviewType);
      assert.equal(new Set(questions.map(q => q.id)).size, 4);
      for (const q of questions) {
        assert.equal(typeof q.question, "string");
        assert.equal(q.options.length, 4);
        assert.ok(Number.isInteger(q.correctIndex));
        assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
      }
    }
  }
});

test("unknown roles use a valid fallback question bank", () => {
  const questions = getMcqsForInterview({ jobRole: "Unknown Role", interviewType: "Technical Interview" });
  assert.equal(questions.length, 4);
});

test("empty interview has zero scores and no evaluated answers", () => {
  const result = evaluateInterview([]);
  for (const key of ["overallScore", "communication", "answerQuality", "technicalKnowledge", "confidence"]) {
    assert.equal(result[key], 0);
  }
  assert.deepEqual(result.evaluatedAnswers, []);
});

test("blank response never gets credit", () => {
  const result = evaluateInterview([{ question: "Why?", answer: "   " }]);
  assert.equal(result.overallScore, 0);
  assert.equal(result.evaluatedAnswers[0].score, 0);
});

test("nonempty answers receive bounded scores and preserve source questions", () => {
  const answers = [
    { question: "Tell me about yourself", answer: "I built a service because the customer needed a faster solution." },
    { question: "Explain your project", answer: "My project processed data. I implemented the algorithm and measured performance." },
  ];
  const result = evaluateInterview(answers);
  assert.equal(result.evaluatedAnswers.length, answers.length);
  assert.deepEqual(result.evaluatedAnswers.map(a => a.question), answers.map(a => a.question));
  for (const key of ["overallScore", "communication", "answerQuality", "technicalKnowledge", "confidence"]) {
    assert.ok(Number.isFinite(result[key]) && result[key] >= 0 && result[key] <= 100, key);
  }
});
