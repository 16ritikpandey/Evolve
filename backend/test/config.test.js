const { test } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const path = require("node:path");

// Settings are read when the app loads, so each case needs its own process
const run = (env, script) =>
  execFileSync(process.execPath, ["-e", script], {
    cwd: path.join(__dirname, ".."),
    encoding: "utf8",
    env: {
      PATH: process.env.PATH,
      MONGO_URI: "unused-in-tests",
      JWT_SECRET: "test-secret",
      GOOGLE_CLIENT_ID: "",
      GITHUB_CLIENT_ID: "",
      ...env,
    },
  }).trim().split("\n").pop();

test("server starts without social login and answers 503 for it", () => {
  const out = run({}, `
    const request = require("supertest");
    const { app, io } = require("./server");
    request(app).get("/api/auth/google").then((res) => {
      console.log(res.status);
      io.close();
      process.exit(0);
    });
  `);

  assert.equal(out, "503");
});

test("CORS allows only the configured frontend", () => {
  const out = run({ FRONTEND_URL: "https://evolve.example.com" }, `
    const request = require("supertest");
    const { app } = require("./server");
    const from = (origin) => request(app).get("/api/health").set("Origin", origin)
      .then((res) => res.headers["access-control-allow-origin"] || "none");
    (async () => {
      console.log([await from("https://evolve.example.com"), await from("https://other.example.com")].join(" "));
      process.exit(0);
    })();
  `);

  assert.equal(out, "https://evolve.example.com none");
});

test("social login returns to this server's public address", () => {
  const out = run(
    {
      GOOGLE_CLIENT_ID: "id",
      GOOGLE_CLIENT_SECRET: "secret",
      RENDER_EXTERNAL_URL: "https://api.example.com",
    },
    `
    const request = require("supertest");
    const { app } = require("./server");
    request(app).get("/api/auth/google").then((res) => {
      console.log(new URL(res.headers.location).searchParams.get("redirect_uri"));
      process.exit(0);
    });
  `);

  assert.equal(out, "https://api.example.com/api/auth/google/callback");
});
