const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const { app } = require("./setup");
const User = require("../models/User");
const Project = require("../models/Project");

let users;
let projects;

const createProject = (visibility) =>
  Project.create({
    title: `${visibility} robot`,
    tagline: "Tagline",
    description: "Description",
    category: "Web Dev",
    stage: "mvp",
    lookingFor: ["investor"],
    creator: users.owner._id,
    visibility,
  });

const as = (name, method, path) => {
  const req = request(app)[method](`/api${path}`);
  if (name === "guest") return req;
  const token = jwt.sign({ userId: users[name]._id }, process.env.JWT_SECRET);
  return req.set("Authorization", `Bearer ${token}`);
};

beforeEach(async () => {
  users = {};
  for (const [name, role] of [["owner", "student"], ["student", "student"], ["mentor", "mentor"], ["investor", "investor"]]) {
    users[name] = await User.create({ name, role, email: `${name}@example.com`, password: "hashed-value" });
  }
  projects = {
    public: await createProject("public"),
    mentor_investor: await createProject("mentor_investor"),
    private: await createProject("private"),
  };
});

const allowed = {
  guest: ["public"],
  student: ["public"],
  mentor: ["mentor_investor", "public"],
  investor: ["mentor_investor", "public"],
  owner: ["mentor_investor", "private", "public"],
};

for (const [name, expected] of Object.entries(allowed)) {
  test(`${name} sees only ${expected.join(", ")} projects in every list`, async () => {
    const lists = ["/projects", "/projects?search=robot", "/projects?tab=trending", "/projects/search?search=robot", `/users/${users.owner._id}/projects`];
    if (name !== "guest") lists.push("/projects/pipeline");

    for (const path of lists) {
      const { status, body } = await as(name, "get", path);
      assert.equal(status, 200, path);
      const seen = (body.projects || body).map((p) => p.visibility).sort();
      assert.deepEqual(seen, expected, path);
    }
  });

  test(`${name} can open only ${expected.join(", ")} projects`, async () => {
    for (const [visibility, project] of Object.entries(projects)) {
      const status = expected.includes(visibility) ? 200 : 403;
      for (const path of [`/projects/${project._id}`, `/projects/${project._id}/comments`, `/feedback/project/${project._id}`]) {
        const res = await as(name, "get", path);
        assert.equal(res.status, status, `${visibility} ${path}`);
        if (status === 403) assert.equal(res.body.title, undefined);
      }
    }
  });
}

test("a missing or invalid project id is a 404", async () => {
  assert.equal((await as("guest", "get", "/projects/6b34f57ac59a5a1dac330095")).status, 404);
  assert.equal((await as("guest", "get", "/projects/not-an-id")).status, 404);
});

test("an investor's saved project disappears once it is made private", async () => {
  const id = projects.public._id;
  assert.equal((await as("investor", "post", `/watchlist/${projects.private._id}`)).status, 403);
  assert.equal((await as("investor", "post", `/watchlist/${id}`)).status, 201);
  assert.equal((await as("investor", "get", "/watchlist")).body.length, 1);

  await Project.updateOne({ _id: id }, { visibility: "private" });
  assert.equal((await as("investor", "get", "/watchlist")).body.length, 0);
});

test("only the owner can change visibility", async () => {
  const path = `/projects/${projects.private._id}/visibility`;
  assert.equal((await as("student", "patch", path).send({ visibility: "public" })).status, 403);
  assert.equal((await as("owner", "patch", path).send({ visibility: "public" })).status, 200);
  assert.equal((await as("guest", "get", `/projects/${projects.private._id}`)).status, 200);
});

test("an owner cannot mark their own project as mentor validated", async () => {
  const id = projects.private._id;
  const res = await as("owner", "put", `/projects/${id}`).send({ title: "New title", isMentorValidated: true, readinessScore: 100 });

  assert.equal(res.status, 200);
  const saved = await Project.findById(id).lean();
  assert.equal(saved.title, "New title");
  assert.equal(saved.isMentorValidated, false);
  assert.equal(saved.readinessScore, 0);
});
