/**
 * Seeds realistic-looking water usage data for an existing user, so the
 * dashboard, analytics, alerts and insights pages have something to show
 * without manually logging dozens of entries by hand.
 *
 * Usage:
 *   node scripts/seedData.js user@example.com
 *   node scripts/seedData.js user@example.com --days=45
 *   node scripts/seedData.js user@example.com --reset      (clears that user's existing logs first)
 *
 * The user must already have registered through the app (this script does not
 * create accounts, only usage logs for one).
 */
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const WaterLog = require("../models/WaterLog");

const SOURCES_BY_HOUR = (hour) => {
  if (hour >= 6 && hour <= 9) return "shower";
  if (hour >= 12 && hour <= 14) return "kitchen";
  if (hour >= 18 && hour <= 21) return "kitchen";
  if (hour === 10 || hour === 16) return "laundry";
  if (hour === 17) return "garden";
  return "other";
};

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function dateKey(d) {
  return d.toISOString().slice(0, 10);
}

/**
 * Builds a plausible day of usage: a handful of entries clustered around
 * typical household activity (morning shower, meals, occasional laundry/garden),
 * rather than a flat random number for every single hour.
 */
function buildDayLogs(date, { forceLeak = false, forceSpike = false } = {}) {
  const entries = [];
  const activeHours = [7, 8, 12, 13, 18, 19, 20];
  const extraHours = [10, 16, 17, 21].filter(() => Math.random() < 0.4);
  const hours = [...new Set([...activeHours, ...extraHours])];

  for (const hour of hours) {
    const base = SOURCES_BY_HOUR(hour) === "shower" ? randInt(20, 45) : randInt(3, 18);
    entries.push({ date: dateKey(date), hour, liters: base, source: SOURCES_BY_HOUR(hour) });
  }

  if (forceSpike) {
    entries.push({ date: dateKey(date), hour: 15, liters: randInt(80, 130), source: "garden", note: "seeded spike" });
  }

  if (forceLeak) {
    // Continuous low-level flow overnight - the leak detector looks for 3+ night hours above ~4L.
    for (const hour of [1, 2, 3]) {
      entries.push({ date: dateKey(date), hour, liters: randInt(5, 9), source: "other", note: "seeded leak" });
    }
  }

  return entries;
}

async function main() {
  const [, , emailArg, ...flags] = process.argv;
  if (!emailArg) {
    console.error("Usage: node scripts/seedData.js <email> [--days=30] [--reset]");
    process.exit(1);
  }

  const daysFlag = flags.find((f) => f.startsWith("--days="));
  const days = daysFlag ? parseInt(daysFlag.split("=")[1], 10) : 30;
  const reset = flags.includes("--reset");

  await connectDB();

  const user = await User.findOne({ email: emailArg.toLowerCase() });
  if (!user) {
    console.error(`No user found with email ${emailArg}. Register in the app first, then re-run this script.`);
    await mongoose.disconnect();
    process.exit(1);
  }

  if (reset) {
    const { deletedCount } = await WaterLog.deleteMany({ user: user._id });
    console.log(`Cleared ${deletedCount} existing log entries for ${user.email}.`);
  }

  const today = new Date();
  const allEntries = [];

  // Pick one day for a simulated leak and one for a simulated usage spike,
  // somewhere in the recent past, so the Alerts page has something to show.
  const leakDayOffset = randInt(3, Math.max(4, days - 3));
  const spikeDayOffset = randInt(1, Math.max(2, days - 1));

  for (let offset = days - 1; offset >= 0; offset--) {
    const date = new Date(today);
    date.setDate(date.getDate() - offset);

    const dayLogs = buildDayLogs(date, {
      forceLeak: offset === leakDayOffset,
      forceSpike: offset === spikeDayOffset
    });

    for (const log of dayLogs) {
      allEntries.push({ ...log, user: user._id, note: log.note || "" });
    }
  }

  await WaterLog.insertMany(allEntries);

  console.log(`Seeded ${allEntries.length} log entries across ${days} days for ${user.email}.`);
  console.log("Refresh the app - Dashboard, Analytics, Alerts and Insights should now be populated.");

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error("Seed script failed:", err);
  await mongoose.disconnect();
  process.exit(1);
});
