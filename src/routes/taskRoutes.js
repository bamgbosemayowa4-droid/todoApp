const express = require("express");

const taskController = require("../controllers/taskController");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(requireAuth);
router.get("/", taskController.listTasks);
router.post("/", taskController.createTask);
router.patch("/:id/complete", taskController.completeTask);
router.patch("/:id/delete", taskController.deleteTask);

module.exports = router;
