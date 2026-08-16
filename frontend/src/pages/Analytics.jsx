import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line
} from "recharts";
import api from "../api/axios.js";

export default function Analytics() {
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/analytics/summary"), api.get("/analytics/monthly")])
      .then(([s, m]) => {
        setSummary(s.data);
        setMonthly(m.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-muted px-6 py-10">Crunching the numbers…</div>;

  const daily = Object.entries(summary.daily).map(([date, liters]) => ({ date: date.slice(5), liters }));
  const weekly = Object.entries(summary.weekly).map(([week, liters]) => ({ week, liters }));
  const hourly = summary.hourlyProfile.map((liters, hour) => ({ hour: `${hour}:00`, liters }));

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-10">
      <div>
        <h1 className="text-3xl">Analytics</h1>
        <p className="text-muted text-sm mt-1">Daily, weekly and monthly patterns from your logged usage.</p>
      </div>

      {monthly && (
        <div className="grid sm:grid-cols-3 gap-6">
          <StatCard label="This month" value={`${Math.round(monthly.currentTotal)} L`} />
          <StatCard
            label="vs. last month"
            value={monthly.percentChange === null ? "—" : `${monthly.percentChange > 0 ? "+" : ""}${monthly.percentChange}%`}
            accent={monthly.percentChange > 0 ? "coral" : "teal"}
          />
          <StatCard label="Daily average" value={`${monthly.avgDaily} L`} />
        </div>
      )}

      <ChartCard title="Daily total (Liters)">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={daily}>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="date" stroke="#7C97A0" fontSize={11} tickLine={false} axisLine={false} interval="preserveStartEnd" />
            <YAxis stroke="#7C97A0" fontSize={11} tickLine={false} axisLine={false} width={32} />
            <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "#E7F1EE" }} />
            <Bar dataKey="liters" fill="#1FB8A6" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="grid md:grid-cols-2 gap-6">
        <ChartCard title="Weekly total (Liters)">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weekly}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="week" stroke="#7C97A0" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="#7C97A0" fontSize={11} tickLine={false} axisLine={false} width={32} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "#E7F1EE" }} />
              <Bar dataKey="liters" fill="#E8A94C" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Average usage by hour of day">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={hourly}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="hour" stroke="#7C97A0" fontSize={10} tickLine={false} axisLine={false} interval={3} />
              <YAxis stroke="#7C97A0" fontSize={11} tickLine={false} axisLine={false} width={32} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "#E7F1EE" }} />
              <Line type="monotone" dataKey="liters" stroke="#E0715B" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

const tooltipStyle = { background: "#152F3E", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8 };

function ChartCard({ title, children }) {
  return (
    <div className="bg-surface border border-white/5 rounded-xl p-6">
      <h2 className="text-sm text-muted mb-4">{title}</h2>
      {children}
    </div>
  );
}

function StatCard({ label, value, accent }) {
  const color = accent === "coral" ? "text-coral" : accent === "teal" ? "text-teal" : "text-offwhite";
  return (
    <div className="bg-surface border border-white/5 rounded-xl p-6">
      <p className="text-xs text-muted">{label}</p>
      <p className={`data-num text-2xl mt-1 ${color}`}>{value}</p>
    </div>
  );
}
