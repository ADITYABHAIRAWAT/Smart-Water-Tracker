const mongoose = require("mongoose");

const waterLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: String, required: true }, // YYYY-MM-DD, stored as string for easy grouping
    hour: { type: Number, required: true, min: 0, max: 23 },
    liters: { type: Number, required: true, min: 0 },
    source: {
      type: String,
      enum: ["shower", "kitchen", "laundry", "garden", "other"],
      default: "other"
    },
    note: { type: String, default: "" }
  },
  { timestamps: true }
);

waterLogSchema.index({ user: 1, date: 1 });

module.exports = mongoose.model("WaterLog", waterLogSchema);
