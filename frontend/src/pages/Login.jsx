import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't sign in — check your details and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="inline-block w-3 h-3 rounded-full bg-teal shadow-[0_0_10px_2px_rgba(31,184,166,0.6)] mb-3" />
          <h1 className="text-2xl font-display">Welcome back</h1>
          <p className="text-muted text-sm mt-1">Sign in to see today's usage.</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 bg-surface border border-white/5 rounded-xl p-6">
          <div>
            <label className="text-xs text-muted">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full bg-ink border border-white/10 rounded-md px-3 py-2 text-sm focus:border-teal outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-muted">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="mt-1 w-full bg-ink border border-white/10 rounded-md px-3 py-2 text-sm focus:border-teal outline-none"
            />
          </div>

          {error && <p className="text-coral text-sm">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-teal text-ink font-medium rounded-md py-2 text-sm hover:brightness-110 transition disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="text-center text-sm text-muted mt-4">
          New here?{" "}
          <Link to="/register" className="text-teal hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
