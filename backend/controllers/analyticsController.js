const WaterLog = require("../models/WaterLog");
const Alert = require("../models/Alert");
const User = require("../models/User");
const { toDailyTotals, toHourlyProfile, toWeeklyTotals, toMonthlyTotals } = require("../utils/aggregate");
const { detectAnomalies } = require("../utils/anomalyDetection");
const { generateRecommendations } = require("../utils/recommendations");

// Returns daily, weekly and monthly rollups plus the hourly usage profile.
async function getSummary(req, res) {
  const logs = await WaterLog.find({ user: req.userId }).sort({ date: 1, hour: 1 });
  const dailyTotals = toDailyTotals(logs);

  res.json({
    daily: dailyTotals,
    weekly: toWeeklyTotals(dailyTotals),
    monthly: toMonthlyTotals(dailyTotals),
    hourlyProfile: toHourlyProfile(logs),
    totalLogs: logs.length
  });
}

// Focused monthly view: current month total, previous month total, % change, daily average.
async function getMonthlyAnalysis(req, res) {
  const logs = await WaterLog.find({ user: req.userId }).sort({ date: 1 });
  const dailyTotals = toDailyTotals(logs);
  const monthly = toMonthlyTotals(dailyTotals);
  const months = Object.keys(monthly).sort();

  const current = months[months.length - 1];
  const previous = months[months.length - 2];
  const currentTotal = current ? monthly[current] : 0;
  const previousTotal = previous ? monthly[previous] : null;
  const percentChange =
    previousTotal && previousTotal > 0 ? +(((currentTotal - previousTotal) / previousTotal) * 100).toFixed(1) : null;

  const daysInCurrentMonth = Object.keys(dailyTotals).filter((d) => d.startsWith(current)).length;
  const avgDaily = daysInCurrentMonth ? +(currentTotal / daysInCurrentMonth).toFixed(1) : 0;

  res.json({ months: monthly, currentMonth: current, currentTotal, previousMonth: previous, previousTotal, percentChange, avgDaily });
}

// Runs the anomaly/leak detectors over the user's history and syncs unresolved alerts to the DB.
async function getAlerts(req, res) {
  const logs = await WaterLog.find({ user: req.userId });
  const detected = detectAnomalies(logs);

  for (const a of detected) {
    await Alert.updateOne(
      { user: req.userId, type: a.type, date: a.date },
      { $setOnInsert: { user: req.userId, ...a } },
      { upsert: true }
    );
  }

  const alerts = await Alert.find({ user: req.userId, resolved: false }).sort({ date: -1 });
  res.json(alerts);
}

async function resolveAlert(req, res) {
  const alert = await Alert.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    { resolved: true },
    { new: true }
  );
  if (!alert) return res.status(404).json({ message: "Alert not found" });
  res.json(alert);
}

// Combines rule-based analysis with an optional Claude-generated narrative.
async function getRecommendations(req, res) {
  const [logs, user] = await Promise.all([WaterLog.find({ user: req.userId }), User.findById(req.userId)]);
  const alerts = await Alert.find({ user: req.userId, resolved: false });

  const result = await generateRecommendations({
    logs,
    dailyGoalLiters: user.dailyGoalLiters,
    alerts
  });

  res.json(result);
}

module.exports = { getSummary, getMonthlyAnalysis, getAlerts, resolveAlert, getRecommendations };
