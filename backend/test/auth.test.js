const { test } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const { app } = require("./setup");
const User = require("../models/User");

const ritik = { name: "Ritik", email: "ritik@example.com", password: "secret123" };
const register = (body = ritik) => request(app).post("/api/auth/register").send(body);
const login = (body) => request(app).post("/api/auth/login").send(body);

test("register stores a hash and never returns the password", async () => {
  const res = await register();

  assert.equal(res.status, 201);
  assert.ok(res.body.token);
  assert.equal(res.body.user.password, undefined);

  const saved = await User.findOne({ email: ritik.email });
  assert.notEqual(saved.password, ritik.password);
  assert.match(saved.password, /^\$2/);
});

test("register rejects an email that is already used", async () => {
  await register();
  const res = await register();

  assert.equal(res.status, 400);
  assert.equal(await User.countDocuments(), 1);
});

test("login works with the right password and fails with a wrong one", async () => {
  await register();

  const good = await login({ email: ritik.email, password: ritik.password });
  assert.equal(good.status, 200);
  assert.ok(good.body.token);
  assert.equal(good.body.user.password, undefined);

  const bad = await login({ email: ritik.email, password: "wrong-password" });
  assert.equal(bad.status, 400);
  assert.equal(bad.body.token, undefined);
});

test("login does not accept a query object in place of an email", async () => {
  await register();
  const res = await login({ email: { $ne: null }, password: ritik.password });

  assert.notEqual(res.status, 200);
  assert.equal(res.body.token, undefined);
});

test("/me needs a valid token", async () => {
  const { body } = await register();
  const me = (token) => {
    const req = request(app).get("/api/auth/me");
    return token ? req.set("Authorization", `Bearer ${token}`) : req;
  };

  assert.equal((await me()).status, 401);
  assert.equal((await me(jwt.sign({ userId: body.user.id }, "wrong-secret"))).status, 401);

  const ok = await me(body.token);
  assert.equal(ok.status, 200);
  assert.equal(ok.body.email, ritik.email);
  assert.equal(ok.body.password, undefined);
});

test("login is blocked after 10 attempts", async () => {
  const statuses = [];
  for (let i = 0; i < 11; i++) {
    statuses.push((await login({ email: "nobody@example.com", password: "x" })).status);
  }
  assert.equal(statuses.at(-1), 429);
});
