const Task = require("../models/Task");

function validateStatus(status) {
  const allowedStatuses = ["pending", "completed"];
  if (!status) {
    return null;
  }

  if (!allowedStatuses.includes(status)) {
    const error = new Error("Invalid task filter.");
    error.statusCode = 400;
    throw error;
  }

  return status;
}

async function getTasksForUser(userId, status) {
  const validatedStatus = validateStatus(status);
  const query = {
    user: userId,
    status: validatedStatus || { $ne: "deleted" }
  };

  return Task.find(query).sort({ createdAt: -1 });
}

async function createTaskForUser(userId, { title, description }) {
  const normalizedTitle = (title || "").trim();
  const normalizedDescription = (description || "").trim();

  if (!normalizedTitle) {
    const error = new Error("Task title is required.");
    error.statusCode = 400;
    throw error;
  }

  return Task.create({
    title: normalizedTitle,
    description: normalizedDescription,
    user: userId
  });
}

async function updateTaskStatus(userId, taskId, status) {
  const task = await Task.findOne({ _id: taskId, user: userId });

  if (!task) {
    const error = new Error("Task not found.");
    error.statusCode = 404;
    throw error;
  }

  task.status = status;
  await task.save();
  return task;
}

module.exports = {
  getTasksForUser,
  createTaskForUser,
  updateTaskStatus
};
