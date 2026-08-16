import { useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext.jsx";

// Fires a browser notification once per day at the user's configured reminder time,
// as long as the app tab is open. This covers the common case without needing a
// service worker / push backend — noted as a possible extension in the README.
export default function ReminderScheduler() {
  const { user } = useAuth();
  const firedToday = useRef(null);

  useEffect(() => {
    if (!user?.reminders?.enabled) return;
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    const interval = setInterval(() => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const todayKey = now.toDateString();

      if (hhmm === user.reminders.timeOfDay && firedToday.current !== todayKey) {
        firedToday.current = todayKey;
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("Aquamark", { body: "Don't forget to log today's water usage." });
        }
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [user]);

  return null;
}
