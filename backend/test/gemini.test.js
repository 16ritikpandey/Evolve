process.env.GEMINI_API_KEY = "test-key";
const test = require("node:test");
const assert = require("node:assert/strict");
const { generateMatchReasons } = require("../services/gemini");

test("match reasons are requested as JSON with low thinking", async (t) => {
  const reasons = [{ userId: "1", reason: "Knows Node.js" }];
  let sent;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    sent = JSON.parse(options.body);
    const reply = { candidates: [{ content: { parts: [{ text: JSON.stringify(reasons) }] } }] };
    return new Response(JSON.stringify(reply), { status: 200 });
  });

  const candidates = [{ user: { _id: "1", name: "Asha", skills: ["Node.js"] } }];
  assert.deepEqual(await generateMatchReasons({ title: "NoteBridge" }, candidates, "mentor"), reasons);
  assert.equal(sent.generationConfig.thinkingConfig.thinkingLevel, "low");
  assert.equal(sent.generationConfig.responseMimeType, "application/json");
});
