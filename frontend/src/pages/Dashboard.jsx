import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import GoalRing from "../components/GoalRing.jsx";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/analytics/summary"), api.get("/analytics/alerts")])
      .then(([s, a]) => {
        setSummary(s.data);
        setAlerts(a.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-muted px-6 py-10">Loading dashboard…</div>;

  const todayUsage = summary?.daily?.[todayKey()] || 0;
  const last7 = Object.entries(summary?.daily || {})
    .slice(-7)
    .map(([date, liters]) => ({ date: date.slice(5), liters }));

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-10">
      <div>
        <h1 className="text-3xl">Today</h1>
        <p className="text-muted text-sm mt-1">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-surface border border-white/5 rounded-xl p-6 flex flex-col items-center justify-center">
          <GoalRing usedLiters={todayUsage} goalLiters={user?.dailyGoalLiters || 150} />
          <Link to="/log" className="mt-4 text-sm text-teal hover:underline">
            + Log usage
          </Link>
        </div>

        <div className="md:col-span-2 bg-surface border border-white/5 rounded-xl p-6">
          <h2 className="text-sm text-muted mb-4">Last 7 days</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={last7}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="date" stroke="#7C97A0" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#7C97A0" fontSize={12} tickLine={false} axisLine={false} width={32} />
              <Tooltip
                contentStyle={{ background: "#152F3E", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8 }}
                labelStyle={{ color: "#E7F1EE" }}
              />
              <Line type="monotone" dataKey="liters" stroke="#1FB8A6" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-surface border border-white/5 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm text-muted">Open alerts</h2>
          <Link to="/alerts" className="text-xs text-teal hover:underline">
            View all
          </Link>
        </div>
        {alerts.length === 0 ? (
          <p className="text-sm text-muted">No active alerts — usage looks normal.</p>
        ) : (
          <ul className="space-y-2">
            {alerts.slice(0, 3).map((a) => (
              <li key={a._id} className="flex items-start gap-3 text-sm">
                <span
                  className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    a.severity === "critical" ? "bg-coral" : "bg-amber"
                  }`}
                />
                <span className="text-offwhite/90">{a.message}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
