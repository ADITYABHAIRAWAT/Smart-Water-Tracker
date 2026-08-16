import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await register(form.name, form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't create your account — try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="inline-block w-3 h-3 rounded-full bg-teal shadow-[0_0_10px_2px_rgba(31,184,166,0.6)] mb-3" />
          <h1 className="text-2xl font-display">Create your account</h1>
          <p className="text-muted text-sm mt-1">Start tracking your household's water use.</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 bg-surface border border-white/5 rounded-xl p-6">
          <div>
            <label className="text-xs text-muted">Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full bg-ink border border-white/10 rounded-md px-3 py-2 text-sm focus:border-teal outline-none"
            />
          </div>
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
              minLength={6}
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
            {busy ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="text-center text-sm text-muted mt-4">
          Already have an account?{" "}
          <Link to="/login" className="text-teal hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
