const { toDailyTotals, toHourlyProfile, mean } = require("./aggregate");

/**
 * Builds a compact, deterministic set of recommendations from usage stats.
 * This is the always-available fallback (no external API needed).
 */
function ruleBasedRecommendations({ logs, dailyGoalLiters, alerts }) {
  const tips = [];
  const dailyTotals = toDailyTotals(logs);
  const totals = Object.values(dailyTotals);
  const avgDaily = mean(totals);
  const hourlyProfile = toHourlyProfile(logs);
  const peakHour = hourlyProfile.indexOf(Math.max(...hourlyProfile));

  if (!totals.length) {
    return ["Log a few days of usage and this panel will start suggesting ways to cut consumption."];
  }

  if (avgDaily > dailyGoalLiters) {
    const over = Math.round(avgDaily - dailyGoalLiters);
    tips.push(
      `You're averaging ${Math.round(avgDaily)} L/day, about ${over} L over your ${dailyGoalLiters} L goal. Shaving a few minutes off showers or running full laundry/dishwasher loads is usually the fastest way to close that gap.`
    );
  } else {
    tips.push(
      `You're averaging ${Math.round(avgDaily)} L/day, under your ${dailyGoalLiters} L goal — nice work. Keep an eye on weekends, when usage typically climbs.`
    );
  }

  tips.push(
    `Your heaviest usage hour is ${peakHour}:00. If that lines up with showers or dishwashing, a low-flow fixture or a shorter cycle there has the biggest impact on your total.`
  );

  const leakAlerts = alerts.filter((a) => a.type === "leak_suspected");
  if (leakAlerts.length) {
    tips.push(
      `${leakAlerts.length} night-time flow alert(s) were detected. Check taps, toilet flappers, and irrigation valves for a slow leak — even a small one adds up over a month.`
    );
  }

  const spikeAlerts = alerts.filter((a) => a.type === "usage_spike");
  if (spikeAlerts.length) {
    tips.push(
      `${spikeAlerts.length} day(s) spiked well above your normal usage. Reviewing what happened on those dates can reveal a one-off (guests, gardening) or a recurring habit worth adjusting.`
    );
  }

  return tips;
}

/**
 * Optional: if ANTHROPIC_API_KEY is set, ask Claude to turn the same stats into
 * a short, personalized narrative. Falls back to the rule-based tips on any error
 * or if no key is configured, so the feature always degrades gracefully.
 */
async function generateRecommendations({ logs, dailyGoalLiters, alerts }) {
  const fallback = ruleBasedRecommendations({ logs, dailyGoalLiters, alerts });

  if (!process.env.ANTHROPIC_API_KEY) {
    return { tips: fallback, source: "rule_based" };
  }

  try {
    const Anthropic = require("@anthropic-ai/sdk");
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const dailyTotals = toDailyTotals(logs);
    const summary = {
      dailyGoalLiters,
      last14Days: dailyTotals,
      hourlyProfile: toHourlyProfile(logs),
      openAlerts: alerts.map((a) => ({ type: a.type, date: a.date, message: a.message }))
    };

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 400,
      messages: [
        {
          role: "user",
          content:
            "You are a water-conservation assistant inside a household water tracking app. " +
            "Given this usage JSON, return 3-5 short, specific, encouraging recommendations as a JSON array of strings only, no preamble:\n\n" +
            JSON.stringify(summary)
        }
      ]
    });

    const text = response.content.find((b) => b.type === "text")?.text || "[]";
    const cleaned = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    if (Array.isArray(parsed) && parsed.length) {
      return { tips: parsed, source: "claude" };
    }
    return { tips: fallback, source: "rule_based" };
  } catch (err) {
    console.error("Claude recommendation generation failed, using fallback:", err.message);
    return { tips: fallback, source: "rule_based" };
  }
}

module.exports = { generateRecommendations, ruleBasedRecommendations };
