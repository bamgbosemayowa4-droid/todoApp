const logger = require("../config/logger");
const {
  getTasksForUser,
  createTaskForUser,
  updateTaskStatus
} = require("../services/taskService");

async function listTasks(req, res, next) {
  try {
    const tasks = await getTasksForUser(req.session.user.id, req.query.status);

    res.render("tasks/index", {
      pageTitle: "My Tasks",
      tasks,
      activeStatus: req.query.status || "all"
    });
  } catch (error) {
    next(error);
  }
}

async function createTask(req, res, next) {
  try {
    await createTaskForUser(req.session.user.id, req.body);
    req.session.successMessage = "Task created successfully.";
    logger.info("Task created", { username: req.session.user.username });
    res.redirect("/tasks");
  } catch (error) {
    logger.warn("Task creation failed", { message: error.message });
    if (error.statusCode && error.statusCode < 500) {
      req.session.errorMessage = error.message;
      return res.redirect("/tasks");
    }
    next(error);
  }
}

async function completeTask(req, res, next) {
  try {
    await updateTaskStatus(req.session.user.id, req.params.id, "completed");
    req.session.successMessage = "Task marked as completed.";
    res.redirect("/tasks");
  } catch (error) {
    if (error.statusCode && error.statusCode < 500) {
      req.session.errorMessage = error.message;
      return res.redirect("/tasks");
    }
    next(error);
  }
}

async function deleteTask(req, res, next) {
  try {
    await updateTaskStatus(req.session.user.id, req.params.id, "deleted");
    req.session.successMessage = "Task deleted.";
    res.redirect("/tasks");
  } catch (error) {
    if (error.statusCode && error.statusCode < 500) {
      req.session.errorMessage = error.message;
      return res.redirect("/tasks");
    }
    next(error);
  }
}

module.exports = {
  listTasks,
  createTask,
  completeTask,
  deleteTask
};
