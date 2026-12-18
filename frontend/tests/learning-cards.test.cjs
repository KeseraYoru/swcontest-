/* eslint-disable @typescript-eslint/no-require-imports -- This CommonJS test harness installs an in-memory TypeScript require hook. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

// Transpile project modules in-memory; no generated artifacts or new test dependencies.
const root = path.resolve(__dirname, "..");
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...args) { return resolve.call(this, request.startsWith("@/") ? path.join(root, request.slice(2)) : request, ...args); };
for (const extension of [".ts", ".tsx"]) require.extensions[extension] = (module, filename) => {
  module._compile(ts.transpileModule(fs.readFileSync(filename, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, filename);
};

const { validateKnowledgeCards } = require("../utils/learning-card-types.ts");
const { buildDemoConceptCards } = require("../utils/demo-concept-cards.ts");
const { legacyDemoDecks } = require("../utils/demo-legacy-learning.ts");
const { createLearningAnswerSubmitter } = require("../utils/submit-learning-answer.ts");
const fixture = () => ({ id: "c1", concept: "命题", points: [{ id: "p1", text: "命题有确定的真假。" }, { id: "p2", text: "假命题也是命题。" }], example: "2 是偶数。", questions: [{ id: "q1", type: "fill_blank", prompt: "QUESTION_MUST_STAY_HIDDEN" }] });

test("every homepage entry resolves to matching overview and practice content", () => {
  const { demoHomeTasks } = require("../utils/demo-home-tasks.ts");
  const { getDemoTaskDetails, demoTaskIds } = require("../utils/demo-task-details.ts");
  for (const task of demoHomeTasks) {
    assert.ok(demoTaskIds.includes(task.id));
    const details = getDemoTaskDetails(task.id);
    assert.ok(details);
    assert.equal(details.task.title, task.title);
    assert.equal(details.deck.title, task.title);
    assert.equal(validateKnowledgeCards(buildDemoConceptCards(details.deck).cards), null);
  }
  assert.equal(getDemoTaskDetails("nonexistent-task"), null);
});

test("card contract enforces 2–3 points, one example and 1–2 questions", () => {
  assert.equal(validateKnowledgeCards([fixture()]), null);
  assert.ok(validateKnowledgeCards([{ ...fixture(), points: [{ id: "p1", text: "one" }] }]));
  assert.ok(validateKnowledgeCards([{ ...fixture(), example: "" }]));
  assert.ok(validateKnowledgeCards([{ ...fixture(), questions: Array.from({ length: 3 }, (_, index) => ({ id: `q${index}`, type: "true_false", prompt: "test" })) }]));
  assert.equal(validateKnowledgeCards([{ ...fixture(), questions: [fixture().questions[0], { id: "q2", type: "short_answer", prompt: "说明原因。" }] }]), null);
});

test("duplicate point IDs and malformed payloads fail without crashing", () => {
  assert.ok(validateKnowledgeCards([{ ...fixture(), points: [{ id: "p1", text: "one" }, { id: "p1", text: "two" }] }]));
  assert.ok(validateKnowledgeCards([{ ...fixture(), points: null }]));
  assert.ok(validateKnowledgeCards([null]));
  assert.ok(validateKnowledgeCards([]));
});

test("prototype cards use free recall or judgment, with no answer fields in public payload", async () => {
  for (const deck of legacyDemoDecks) {
    const { cards, submit } = buildDemoConceptCards(deck);
    assert.equal(validateKnowledgeCards(cards), null);
    assert.deepEqual(cards.map((card) => card.questions[0].type), ["short_answer", "true_false", "fill_blank"]);
    for (const [index, card] of cards.entries()) {
      assert.equal("answers" in card.questions[0], false);
      assert.equal("explanation" in card.questions[0], false);
      const questionId = card.questions[0].id;
      const response = await submit({ cardId: card.id, questionId, answer: index === 1 ? true : "invalid answer" }, new AbortController().signal);
      assert.equal(response.correct, false);
      assert.ok(response.relatedPointIds.every((id) => card.points.some((point) => point.id === id)));
    }
  }
});

test("previously completed cards still hide questions and explanations on initial render", () => {
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { KnowledgePractice } = require("../components/application/learning/learning-cards.tsx");
  const html = renderToStaticMarkup(React.createElement(KnowledgePractice, { title: "练习", cards: [fixture()], alreadyCompleted: true, submitAnswer: async () => { throw new Error("must not submit before a user action"); }, onComplete() {}, onFinish() {} }));
  assert.ok(html.includes("开始作答"));
  assert.ok(html.includes("命题有确定的真假"));
  assert.equal(html.includes("QUESTION_MUST_STAY_HIDDEN"), false);
  assert.equal(html.includes("card-question"), false);
  assert.equal(html.includes("再试一次"), false);
});

test("answer adapter sends judgment value and abort signal to the backend", async (context) => {
  const originalFetch = global.fetch;
  context.after(() => { global.fetch = originalFetch; });
  const controller = new AbortController();
  global.fetch = async (url, init) => {
    assert.equal(url, "/api/tasks/task%201/interactions");
    assert.equal(init.signal, controller.signal);
    assert.deepEqual(JSON.parse(init.body), { cardId: "c1", interactionId: "q1", answer: { value: false } });
    return { ok: true, json: async () => ({ questionId: "q1", correct: true, explanation: "explanation", relatedPointIds: ["p1"] }) };
  };
  const response = await createLearningAnswerSubmitter("task 1")({ cardId: "c1", questionId: "q1", answer: false }, controller.signal);
  assert.equal(response.correct, true);
});

test("submission errors never become a correct result", async (context) => {
  const originalFetch = global.fetch;
  context.after(() => { global.fetch = originalFetch; });
  global.fetch = async () => ({ ok: false, status: 401 });
  await assert.rejects(createLearningAnswerSubmitter("task")({ cardId: "c1", questionId: "q1", answer: "x" }, new AbortController().signal), /登录/);
});
