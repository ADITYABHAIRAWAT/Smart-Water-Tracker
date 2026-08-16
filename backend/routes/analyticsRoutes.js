const express = require("express");
const protect = require("../middleware/auth");
const {
  getSummary,
  getMonthlyAnalysis,
  getAlerts,
  resolveAlert,
  getRecommendations
} = require("../controllers/analyticsController");

const router = express.Router();

router.use(protect);
router.get("/summary", getSummary);
router.get("/monthly", getMonthlyAnalysis);
router.get("/alerts", getAlerts);
router.put("/alerts/:id/resolve", resolveAlert);
router.get("/recommendations", getRecommendations);

module.exports = router;
