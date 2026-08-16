const WaterLog = require("../models/WaterLog");

async function addLog(req, res) {
  try {
    const { date, hour, liters, source, note } = req.body;
    if (!date || hour === undefined || liters === undefined) {
      return res.status(400).json({ message: "date, hour and liters are required" });
    }

    const log = await WaterLog.create({
      user: req.userId,
      date,
      hour,
      liters,
      source: source || "other",
      note: note || ""
    });

    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ message: "Could not save log", error: err.message });
  }
}

async function getLogs(req, res) {
  const { from, to } = req.query;
  const filter = { user: req.userId };
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = from;
    if (to) filter.date.$lte = to;
  }

  const logs = await WaterLog.find(filter).sort({ date: 1, hour: 1 });
  res.json(logs);
}

async function deleteLog(req, res) {
  const log = await WaterLog.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!log) return res.status(404).json({ message: "Log not found" });
  res.json({ message: "Log deleted" });
}

module.exports = { addLog, getLogs, deleteLog };
