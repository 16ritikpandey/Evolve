process.env.MONGO_URI = "unused-in-tests";
process.env.JWT_SECRET = "test-secret";
process.env.GOOGLE_CLIENT_ID = "test";
process.env.GOOGLE_CLIENT_SECRET = "test";
process.env.GITHUB_CLIENT_ID = "test";
process.env.GITHUB_CLIENT_SECRET = "test";
process.env.GEMINI_API_KEY = "test";

const { before, after, beforeEach } = require("node:test");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const { app, io } = require("../server");

let mongo;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

beforeEach(async () => {
  await mongoose.connection.dropDatabase();
});

after(async () => {
  io.close();
  await mongoose.disconnect();
  await mongo.stop();
});

module.exports = { app };
