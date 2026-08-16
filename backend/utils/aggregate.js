// Groups raw hourly logs into daily totals: { "2026-08-10": 182, ... }
function toDailyTotals(logs) {
  const byDate = {};
  for (const log of logs) {
    byDate[log.date] = (byDate[log.date] || 0) + log.liters;
  }
  return byDate;
}

// Groups raw hourly logs into per-hour averages across the whole range: [litersAtHour0, ... litersAtHour23]
function toHourlyProfile(logs) {
  const totals = new Array(24).fill(0);
  const counts = new Array(24).fill(0);
  for (const log of logs) {
    totals[log.hour] += log.liters;
    counts[log.hour] += 1;
  }
  return totals.map((t, i) => (counts[i] ? +(t / counts[i]).toFixed(2) : 0));
}

// Groups daily totals into ISO week buckets: { "2026-W32": 950, ... }
function toWeeklyTotals(dailyTotals) {
  const byWeek = {};
  for (const [date, liters] of Object.entries(dailyTotals)) {
    const week = isoWeekKey(date);
    byWeek[week] = (byWeek[week] || 0) + liters;
  }
  return byWeek;
}

// Groups daily totals into calendar month buckets: { "2026-08": 4200, ... }
function toMonthlyTotals(dailyTotals) {
  const byMonth = {};
  for (const [date, liters] of Object.entries(dailyTotals)) {
    const month = date.slice(0, 7);
    byMonth[month] = (byMonth[month] || 0) + liters;
  }
  return byMonth;
}

function isoWeekKey(dateStr) {
  const d = new Date(dateStr + "T00:00:00Z");
  const target = new Date(d.valueOf());
  const dayNr = (d.getUTCDay() + 6) % 7;
  target.setUTCDate(target.getUTCDate() - dayNr + 3);
  const firstThursday = new Date(Date.UTC(target.getUTCFullYear(), 0, 4));
  const weekNumber =
    1 + Math.round(((target - firstThursday) / 86400000 - 3 + ((firstThursday.getUTCDay() + 6) % 7)) / 7);
  return `${target.getUTCFullYear()}-W${String(weekNumber).padStart(2, "0")}`;
}

function mean(arr) {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function stdDev(arr) {
  if (arr.length < 2) return 0;
  const m = mean(arr);
  const variance = mean(arr.map((v) => (v - m) ** 2));
  return Math.sqrt(variance);
}

module.exports = { toDailyTotals, toHourlyProfile, toWeeklyTotals, toMonthlyTotals, mean, stdDev };
