const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["leak_suspected", "usage_spike", "goal_exceeded"], required: true },
    message: { type: String, required: true },
    date: { type: String, required: true }, // YYYY-MM-DD the alert relates to
    severity: { type: String, enum: ["info", "warning", "critical"], default: "warning" },
    resolved: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Alert", alertSchema);
