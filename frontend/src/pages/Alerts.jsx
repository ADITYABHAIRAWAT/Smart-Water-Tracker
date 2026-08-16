import { useEffect, useState } from "react";
import api from "../api/axios.js";

const SEVERITY_STYLE = {
  critical: "border-coral/40 bg-coral/5 text-coral",
  warning: "border-amber/40 bg-amber/5 text-amber",
  info: "border-teal/40 bg-teal/5 text-teal"
};

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    api
      .get("/analytics/alerts")
      .then((res) => setAlerts(res.data))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function resolve(id) {
    await api.put(`/analytics/alerts/${id}/resolve`);
    setAlerts((prev) => prev.filter((a) => a._id !== id));
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
      <div>
        <h1 className="text-3xl">Alerts</h1>
        <p className="text-muted text-sm mt-1">
          Automatic leak and unusual-usage detection, run against your logged history.
        </p>
      </div>

      {loading ? (
        <p className="text-muted text-sm">Scanning usage history…</p>
      ) : alerts.length === 0 ? (
        <div className="bg-surface border border-white/5 rounded-xl p-8 text-center text-muted text-sm">
          Nothing flagged. Alerts appear here if night-time flow looks like a leak, or a day's usage
          spikes well above your normal pattern.
        </div>
      ) : (
        <ul className="space-y-3">
          {alerts.map((a) => (
            <li key={a._id} className={`border rounded-xl p-4 flex items-start justify-between gap-4 ${SEVERITY_STYLE[a.severity]}`}>
              <div>
                <p className="text-xs uppercase tracking-wide opacity-70 mb-1">
                  {a.type.replace("_", " ")} · {a.date}
                </p>
                <p className="text-sm text-offwhite/90">{a.message}</p>
              </div>
              <button
                onClick={() => resolve(a._id)}
                className="text-xs text-muted hover:text-offwhite border border-white/10 rounded-md px-2 py-1 flex-shrink-0"
              >
                Dismiss
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
