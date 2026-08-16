const { toDailyTotals, mean, stdDev } = require("./aggregate");

const NIGHT_HOURS = [0, 1, 2, 3, 4]; // hours where sustained flow strongly suggests a leak, not usage
const NIGHT_LEAK_THRESHOLD_LITERS = 4; // any single night hour above this is suspicious
const SPIKE_Z_SCORE = 1.75; // days this many std-deviations above the mean are flagged

/**
 * Scans a user's logs and returns a list of alert objects (not yet saved).
 * Two detectors run:
 *  1. Night-flow leak detector - continuous usage during typical sleeping hours.
 *  2. Daily spike detector - a day's total usage is a statistical outlier vs. the user's own history.
 */
function detectAnomalies(logs) {
  const alerts = [];
  if (!logs.length) return alerts;

  // --- Leak detector: sustained flow across >=3 consecutive night hours on the same day ---
  const byDate = {};
  for (const log of logs) {
    if (!byDate[log.date]) byDate[log.date] = {};
    byDate[log.date][log.hour] = (byDate[log.date][log.hour] || 0) + log.liters;
  }

  for (const [date, hours] of Object.entries(byDate)) {
    const suspiciousHours = NIGHT_HOURS.filter((h) => (hours[h] || 0) >= NIGHT_LEAK_THRESHOLD_LITERS);
    if (suspiciousHours.length >= 3) {
      alerts.push({
        type: "leak_suspected",
        date,
        severity: "critical",
        message: `Unusually steady water flow between ${Math.min(...suspiciousHours)}:00 and ${Math.max(
          ...suspiciousHours
        )}:00 on ${date} — this pattern often points to a running tap or a pipe leak rather than normal use.`
      });
    }
  }

  // --- Spike detector: a day's total is far above the user's typical daily total ---
  const dailyTotals = toDailyTotals(logs);
  const totalsArr = Object.values(dailyTotals);
  const avg = mean(totalsArr);
  const sd = stdDev(totalsArr);

  if (sd > 0) {
    for (const [date, total] of Object.entries(dailyTotals)) {
      const z = (total - avg) / sd;
      if (z >= SPIKE_Z_SCORE) {
        alerts.push({
          type: "usage_spike",
          date,
          severity: "warning",
          message: `${date} used ${Math.round(total)} L, about ${Math.round(
            (total / avg - 1) * 100
          )}% above your typical day (${Math.round(avg)} L average). Worth checking for a stuck valve or an unusually heavy laundry/garden day.`
        });
      }
    }
  }

  return alerts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

module.exports = { detectAnomalies };
