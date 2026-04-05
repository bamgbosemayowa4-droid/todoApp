process.env.NODE_ENV = "test";
process.env.SESSION_SECRET = "test-secret";

const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

const { createApp } = require("../src/app");
const { connectToDatabase, disconnectFromDatabase } = require("../src/config/db");
const Task = require("../src/models/Task");
const User = require("../src/models/User");

let mongod;
let app;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await connectToDatabase(mongod.getUri());
  app = createApp();
});

afterEach(async () => {
  await Task.deleteMany({});
  await User.deleteMany({});
});

afterAll(async () => {
  await disconnectFromDatabase();
  if (mongod) {
    await mongod.stop();
  }
  await mongoose.connection.close();
});

async function createAuthenticatedAgent() {
  const agent = request.agent(app);
  await agent.post("/signup").type("form").send({
    username: "owner",
    password: "password123"
  });
  return agent;
}

describe("Task flow", () => {
  test("authenticated user can create a task", async () => {
    const agent = await createAuthenticatedAgent();

    const response = await agent.post("/tasks").type("form").send({
      title: "Write tests",
      description: "Add integration coverage"
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe("/tasks");

    const task = await Task.findOne({ title: "Write tests" });
    expect(task).not.toBeNull();
    expect(task.status).toBe("pending");
  });

  test("user can complete and filter tasks", async () => {
    const agent = await createAuthenticatedAgent();

    await agent.post("/tasks").type("form").send({
      title: "Write docs",
      description: ""
    });

    const task = await Task.findOne({ title: "Write docs" });

    await agent.post(`/tasks/${task._id}/complete?_method=PATCH`).send();

    const completedView = await agent.get("/tasks?status=completed");

    expect(completedView.statusCode).toBe(200);
    expect(completedView.text).toContain("Write docs");
  });

  test("deleted tasks do not show in the default list", async () => {
    const agent = await createAuthenticatedAgent();

    await agent.post("/tasks").type("form").send({
      title: "Old task",
      description: ""
    });

    const task = await Task.findOne({ title: "Old task" });

    await agent.post(`/tasks/${task._id}/delete?_method=PATCH`).send();

    const response = await agent.get("/tasks");

    expect(response.statusCode).toBe(200);
    expect(response.text).not.toContain("Old task");
  });

  test("user cannot update another user's task", async () => {
    const ownerAgent = await createAuthenticatedAgent();
    await ownerAgent.post("/tasks").type("form").send({
      title: "Private task",
      description: ""
    });

    const task = await Task.findOne({ title: "Private task" });

    const secondAgent = request.agent(app);
    await secondAgent.post("/signup").type("form").send({
      username: "second-user",
      password: "password123"
    });

    const response = await secondAgent.post(`/tasks/${task._id}/complete?_method=PATCH`).send();

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe("/tasks");

    const untouchedTask = await Task.findById(task._id);
    expect(untouchedTask.status).toBe("pending");
  });
});
