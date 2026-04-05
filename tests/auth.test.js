process.env.NODE_ENV = "test";
process.env.SESSION_SECRET = "test-secret";

const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

const { createApp } = require("../src/app");
const { connectToDatabase, disconnectFromDatabase } = require("../src/config/db");
const User = require("../src/models/User");

let mongod;
let app;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await connectToDatabase(mongod.getUri());
  app = createApp();
});

afterEach(async () => {
  await User.deleteMany({});
});

afterAll(async () => {
  await disconnectFromDatabase();
  if (mongod) {
    await mongod.stop();
  }
  await mongoose.connection.close();
});

describe("Authentication flow", () => {
  test("user can sign up successfully", async () => {
    const response = await request(app).post("/signup").type("form").send({
      username: "tester",
      password: "password123"
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe("/tasks");

    const user = await User.findOne({ username: "tester" });
    expect(user).not.toBeNull();
    expect(user.password).not.toBe("password123");
  });

  test("duplicate username is rejected", async () => {
    await request(app).post("/signup").type("form").send({
      username: "tester",
      password: "password123"
    });

    const response = await request(app).post("/signup").type("form").send({
      username: "tester",
      password: "password123"
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe("/signup");
  });

  test("user can log in with valid credentials", async () => {
    await request(app).post("/signup").type("form").send({
      username: "tester",
      password: "password123"
    });

    const response = await request(app).post("/login").type("form").send({
      username: "tester",
      password: "password123"
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe("/tasks");
  });

  test("protected route redirects unauthenticated users", async () => {
    const response = await request(app).get("/tasks");

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe("/login");
  });
});
