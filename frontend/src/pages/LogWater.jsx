import { useEffect, useState } from "react";
import api from "../api/axios.js";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

const SOURCES = ["shower", "kitchen", "laundry", "garden", "other"];

export default function LogWater() {
  const [form, setForm] = useState({
    date: todayKey(),
    hour: new Date().getHours(),
    liters: "",
    source: "other",
    note: ""
  });
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState("");

  function loadRecent() {
    const from = new Date();
    from.setDate(from.getDate() - 2);
    api.get("/water", { params: { from: from.toISOString().slice(0, 10) } }).then((res) => {
      setLogs(res.data.slice().reverse());
    });
  }

  useEffect(() => {
    loadRecent();
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setStatus("");
    try {
      await api.post("/water", { ...form, liters: Number(form.liters) });
      setStatus("Logged.");
      setForm({ ...form, liters: "", note: "" });
      loadRecent();
    } catch (err) {
      setStatus(err.response?.data?.message || "Couldn't save that entry.");
    }
  }

  async function onDelete(id) {
    await api.delete(`/water/${id}`);
    loadRecent();
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10 space-y-8">
      <div>
        <h1 className="text-3xl">Log water usage</h1>
        <p className="text-muted text-sm mt-1">Add an entry for a specific hour and source.</p>
      </div>

      <form onSubmit={onSubmit} className="bg-surface border border-white/5 rounded-xl p-6 grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-muted">Date</label>
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="mt-1 w-full bg-ink border border-white/10 rounded-md px-3 py-2 text-sm focus:border-teal outline-none"
          />
        </div>
        <div>
          <label className="text-xs text-muted">Hour (0–23)</label>
          <input
            type="number"
            min={0}
            max={23}
            value={form.hour}
            onChange={(e) => setForm({ ...form, hour: Number(e.target.value) })}
            className="mt-1 w-full bg-ink border border-white/10 rounded-md px-3 py-2 text-sm focus:border-teal outline-none"
          />
        </div>
        <div>
          <label className="text-xs text-muted">Liters used</label>
          <input
            type="number"
            min={0}
            step="0.1"
            required
            value={form.liters}
            onChange={(e) => setForm({ ...form, liters: e.target.value })}
            className="mt-1 w-full bg-ink border border-white/10 rounded-md px-3 py-2 text-sm focus:border-teal outline-none"
          />
        </div>
        <div>
          <label className="text-xs text-muted">Source</label>
          <select
            value={form.source}
            onChange={(e) => setForm({ ...form, source: e.target.value })}
            className="mt-1 w-full bg-ink border border-white/10 rounded-md px-3 py-2 text-sm focus:border-teal outline-none"
          >
            {SOURCES.map((s) => (
              <option key={s} value={s}>
                {s[0].toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs text-muted">Note (optional)</label>
          <input
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            className="mt-1 w-full bg-ink border border-white/10 rounded-md px-3 py-2 text-sm focus:border-teal outline-none"
          />
        </div>

        <div className="sm:col-span-2 flex items-center gap-4">
          <button type="submit" className="bg-teal text-ink font-medium rounded-md px-5 py-2 text-sm hover:brightness-110 transition">
            Save entry
          </button>
          {status && <span className="text-sm text-muted">{status}</span>}
        </div>
      </form>

      <div>
        <h2 className="text-sm text-muted mb-3">Recent entries</h2>
        <ul className="divide-y divide-white/5 bg-surface border border-white/5 rounded-xl overflow-hidden">
          {logs.length === 0 && <li className="px-4 py-3 text-sm text-muted">No entries yet.</li>}
          {logs.map((log) => (
            <li key={log._id} className="px-4 py-3 flex items-center justify-between text-sm">
              <div>
                <span className="data-num">{log.liters}L</span>{" "}
                <span className="text-muted">
                  · {log.date} {String(log.hour).padStart(2, "0")}:00 · {log.source}
                </span>
                {log.note && <span className="text-muted"> · {log.note}</span>}
              </div>
              <button onClick={() => onDelete(log._id)} className="text-muted hover:text-coral text-xs">
                Remove
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
