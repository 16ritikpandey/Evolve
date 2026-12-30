process.env.GEMINI_API_KEY = "test-key";
const test = require("node:test");
const assert = require("node:assert/strict");
const { generateMatchReasons } = require("../services/gemini");

test("match reasons use low thinking, and a second model when the first is busy", async (t) => {
  const reasons = [{ userId: "1", reason: "Knows Node.js" }];
  let sent;
  let busy = false;
  const models = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    sent = JSON.parse(options.body);
    models.push(String(url).match(/models\/([^:]+)/)[1]);
    if (busy && models.at(-1) === "gemini-3.8-flash") return new Response("{}", { status: 503 });
    const reply = { candidates: [{ content: { parts: [{ text: JSON.stringify(reasons) }] } }] };
    return new Response(JSON.stringify(reply), { status: 200 });
  });

  const candidates = [{ user: { _id: "1", name: "Asha", skills: ["Node.js"] } }];
  assert.deepEqual(await generateMatchReasons({ title: "NoteBridge" }, candidates, "mentor"), reasons);
  assert.equal(sent.generationConfig.thinkingConfig.thinkingLevel, "low");
  assert.equal(sent.generationConfig.responseMimeType, "application/json");

  busy = true;
  models.length = 0;
  assert.deepEqual(await generateMatchReasons({ title: "NoteBridge" }, candidates, "mentor"), reasons);
  assert.deepEqual(models, ["gemini-3.8-flash", "gemini-3.5-flash-lite"]);
});
