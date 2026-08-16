import { useState } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Settings() {
  const { user, updateLocalUser } = useAuth();
  const [goal, setGoal] = useState(user?.dailyGoalLiters || 150);
  const [remindersEnabled, setRemindersEnabled] = useState(user?.reminders?.enabled || false);
  const [reminderTime, setReminderTime] = useState(user?.reminders?.timeOfDay || "20:00");
  const [status, setStatus] = useState("");

  async function onSave(e) {
    e.preventDefault();
    setStatus("");
    try {
      const res = await api.put("/auth/settings", {
        dailyGoalLiters: Number(goal),
        reminders: { enabled: remindersEnabled, timeOfDay: reminderTime }
      });
      updateLocalUser(res.data);
      if (remindersEnabled && "Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
      }
      setStatus("Saved.");
    } catch {
      setStatus("Couldn't save your settings.");
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10 space-y-8">
      <div>
        <h1 className="text-3xl">Settings</h1>
        <p className="text-muted text-sm mt-1">Set your daily goal and daily reminder.</p>
      </div>

      <form onSubmit={onSave} className="bg-surface border border-white/5 rounded-xl p-6 space-y-6">
        <div>
          <label className="text-xs text-muted">Daily goal (liters)</label>
          <input
            type="number"
            min={1}
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="mt-1 w-full bg-ink border border-white/10 rounded-md px-3 py-2 text-sm focus:border-teal outline-none"
          />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm">Daily logging reminder</p>
            <p className="text-xs text-muted">Sends a browser notification while the app is open.</p>
          </div>
          <button
            type="button"
            onClick={() => setRemindersEnabled((v) => !v)}
            className={`w-11 h-6 rounded-full transition relative ${remindersEnabled ? "bg-teal" : "bg-white/10"}`}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 rounded-full bg-ink transition-transform ${
                remindersEnabled ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        {remindersEnabled && (
          <div>
            <label className="text-xs text-muted">Reminder time</label>
            <input
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              className="mt-1 w-full bg-ink border border-white/10 rounded-md px-3 py-2 text-sm focus:border-teal outline-none"
            />
          </div>
        )}

        <div className="flex items-center gap-4">
          <button type="submit" className="bg-teal text-ink font-medium rounded-md px-5 py-2 text-sm hover:brightness-110 transition">
            Save settings
          </button>
          {status && <span className="text-sm text-muted">{status}</span>}
        </div>
      </form>
    </div>
  );
}
