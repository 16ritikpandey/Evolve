const { test, mock } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const { app } = require("./setup");
const User = require("../models/User");
const Project = require("../models/Project");

mock.method(global, "fetch", async () =>
  Response.json({ embedding: { values: [1, 0, 0] } }),
);

const createUser = (name, role) =>
  User.create({ name, role, email: `${name}@example.com`, password: "hashed-value" });

async function createProject() {
  const owner = await createUser("owner", "student");
  const project = await Project.create({
    title: "Evolve",
    tagline: "Find a team",
    description: "A place to build",
    category: "Web Dev",
    creator: owner._id,
  });
  const token = jwt.sign({ userId: owner._id }, process.env.JWT_SECRET);
  return { project, token };
}

for (const [route, role] of [["suggest-teammates", "student"], ["suggest-mentors", "mentor"]]) {
  test(`${route} needs a login`, async () => {
    const { project } = await createProject();
    const res = await request(app).post(`/api/ai/${route}/${project._id}`);
    assert.equal(res.status, 401);
  });

  test(`${route} does not return private fields`, async () => {
    const { project, token } = await createProject();
    await createUser("candidate", role);

    const res = await request(app)
      .post(`/api/ai/${route}/${project._id}`)
      .set("Authorization", `Bearer ${token}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.suggestions.length, 1);
    assert.equal(res.body.suggestions[0].user.name, "candidate");
    assert.equal(res.body.suggestions[0].user.password, undefined);
    assert.equal(res.body.suggestions[0].user.email, undefined);
  });
}

test("public user pages do not return email or password", async () => {
  const mentor = await createUser("mentor", "mentor");
  await createUser("investor", "investor");

  const lists = ["search?role=mentor", "mentors", "investors", "investors?sector=AI"];
  for (const path of lists) {
    const res = await request(app).get(`/api/users/${path}`);
    assert.equal(res.status, 200, path);
    for (const user of res.body) {
      assert.equal(user.email, undefined, path);
      assert.equal(user.password, undefined, path);
    }
  }

  const res = await request(app).get(`/api/users/${mentor._id}`);
  assert.equal(res.body.name, "mentor");
  assert.equal(res.body.email, undefined);
  assert.equal(res.body.password, undefined);
});
