const express = require("express");
const protect = require("../middleware/auth");
const { addLog, getLogs, deleteLog } = require("../controllers/waterController");

const router = express.Router();

router.use(protect);
router.post("/", addLog);
router.get("/", getLogs);
router.delete("/:id", deleteLog);

module.exports = router;
