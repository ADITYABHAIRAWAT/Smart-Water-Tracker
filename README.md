# Aquamark — Smart Water Tracker

A full-stack MERN web app for tracking household water consumption, catching leaks early,
and getting personalized recommendations to cut usage. Built as a from-scratch rewrite of an
earlier Python/pandas script, extended into a multi-user web product.

## Features

- **Auth** — JWT-based registration/login, passwords hashed with bcrypt.
- **Usage logging** — log liters used per hour, tagged by source (shower, kitchen, laundry, garden, other).
- **Goal tracking** — set a daily liter goal; the dashboard shows live progress toward it.
- **Analytics** — daily, weekly and monthly rollups, an hour-of-day usage profile, and a month-over-month
  comparison, all charted with Recharts.
- **Leak & anomaly detection** — a rule-based engine flags two patterns from your logs:
  - sustained flow across several night-time hours (a common leak signature)
  - days whose total is a statistical outlier vs. your own history (z-score based)
- **AI-generated insights** — a recommendations engine that always works via a deterministic
  rule-based model, and upgrades to Claude-generated, personalized narrative tips automatically
  when an `ANTHROPIC_API_KEY` is configured on the backend.
- **Reminders** — an optional daily browser notification nudging you to log usage.

## Tech stack

- **Frontend:** React 18, Vite, React Router, Tailwind CSS, Recharts, Axios
- **Backend:** Node.js, Express, MongoDB + Mongoose, JWT, bcrypt
- **Optional AI:** Anthropic Claude API (`@anthropic-ai/sdk`) for the insights engine

## Project structure

```
smart-water-tracker/
├── backend/
│   ├── config/db.js              MongoDB connection
│   ├── models/                   User, WaterLog, Alert schemas
│   ├── controllers/               auth, water log, analytics logic
│   ├── routes/                    /api/auth, /api/water, /api/analytics
│   ├── middleware/auth.js        JWT auth guard
│   ├── utils/
│   │   ├── aggregate.js          daily/weekly/monthly rollups
│   │   ├── anomalyDetection.js   leak + usage-spike detection
│   │   └── recommendations.js    rule-based + optional Claude insights
│   └── server.js
└── frontend/
    └── src/
        ├── pages/                 Login, Register, Dashboard, LogWater,
        │                          Analytics, Alerts, Insights, Settings
        ├── components/            Navbar, GoalRing, ReminderScheduler, ProtectedRoute
        ├── context/AuthContext.jsx
        └── api/axios.js
```

## Running it locally

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env     # then fill in MONGO_URI and JWT_SECRET
npm run dev               # starts on http://localhost:5000
```

You need a MongoDB instance — either install MongoDB locally, run it via Docker
(`docker run -d -p 27017:27017 mongo`), or use a free MongoDB Atlas cluster and paste its
connection string into `MONGO_URI`.

`ANTHROPIC_API_KEY` in `.env` is optional. Without it, the Insights page still works using the
built-in rule-based engine — it just won't have Claude-generated phrasing.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                # starts on http://localhost:5173, proxies /api to :5000
```

Open `http://localhost:5173`, register an account, and start logging usage.

### 3. (Optional) Seed demo data

Manually logging enough entries to see the charts, alerts and insights populate is slow.
`scripts/seedData.js` generates ~30 days of realistic usage for an account that already exists,
including one simulated leak night and one simulated usage spike so the Alerts page has
something to show right away:

```bash
cd backend
npm run seed -- youremail@example.com          # 30 days, keeps any existing logs
npm run seed -- youremail@example.com --days=45 # custom range
npm run seed -- youremail@example.com --reset   # wipes that user's existing logs first
```

Register the account in the app first — the script only adds logs to an existing user, it
doesn't create accounts. Refresh the app after running it.

## Notes on the anomaly detection

The leak detector looks for at least three night-time hours (12am–4am) with continuous flow
above a small threshold — a pattern normal usage rarely produces but a running tap or a leaking
pipe does. The spike detector flags any day whose total usage is roughly 1.75 standard
deviations above your personal average, which adapts to each household's own baseline rather
than a fixed number. Both are intentionally simple, explainable rules rather than a black-box
model — easy to justify and tune in an interview.

## Possible extensions

- True push notifications (service worker + web-push) instead of in-tab browser notifications
- Email/SMS alerts for critical leak detections
- CSV export / import from the original Python version's `water_usage.csv`
- Household sharing (multiple users viewing one home's data)
