const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");

const gemini = require("../services/gemini");
let geminiWorks = true;
gemini.getEmbedding = async () => {
  if (!geminiWorks) throw new Error("401 Unauthorized");
  return [1, 0];
};
gemini.generateMatchReasons = async () => [];

const { app } = require("./setup");
const Project = require("../models/Project");
const User = require("../models/User");

let owner;
let project;
const match = (kind) =>
  request(app).post(`/api/ai/suggest-${kind}/${project._id}`).set("Authorization", `Bearer ${owner.token}`);

beforeEach(async () => {
  geminiWorks = true;
  owner = (await request(app).post("/api/auth/register")
    .send({ name: "Owner", email: "owner@example.com", password: "secret123" })).body;
  project = await Project.create({
    title: "Chat app", tagline: "t", description: "Realtime chat.", category: "Web Dev",
    tags: ["React", "Node.js"], creator: owner.user.id,
  });
  const person = (name, role, skills) => ({ name, role, skills, email: `${name}@example.com`, password: "secret123" });
  await User.create([
    person("Both", "mentor", ["Node.js", "React", "Go"]),
    person("One", "mentor", ["React"]),
    person("None", "mentor", ["Web design", "Java"]),
    person("Peer", "student", ["react"]),
  ]);
});

test("a working Gemini gives an AI result with a score", async () => {
  const { body } = await match("mentors");
  assert.equal(body.matchedBy, "ai");
  assert.equal(body.suggestions.length, 3);
  assert.equal(typeof body.suggestions[0].matchScore, "number");
});

test("without AI reasons, an AI match shows shared skills and never a made-up reason", async () => {
  const { body } = await match("mentors");
  const byName = Object.fromEntries(body.suggestions.map((s) => [s.user.name, s]));
  assert.equal(byName.Both.reasonBy, "skills");
  assert.match(byName.Both.reason, /Node\.js, React/);
  assert.equal(byName.None.reason, null);
});

test("when Gemini fails, mentors are ranked by shared skills and marked as such", async () => {
  geminiWorks = false;
  const res = await match("mentors");

  assert.equal(res.status, 200);
  assert.equal(res.body.matchedBy, "skills");
  assert.deepEqual(res.body.suggestions.map((s) => s.user.name), ["Both", "One"]);
  assert.equal(res.body.suggestions[0].matchScore, null);
  assert.match(res.body.suggestions[0].reason, /Node\.js, React/);
  assert.ok(!/"(email|password)"/.test(res.text));
});

test("the backup works for teammates too", async () => {
  geminiWorks = false;
  const { body } = await match("teammates");
  assert.equal(body.matchedBy, "skills");
  assert.deepEqual(body.suggestions.map((s) => s.user.name), ["Peer"]);
});
