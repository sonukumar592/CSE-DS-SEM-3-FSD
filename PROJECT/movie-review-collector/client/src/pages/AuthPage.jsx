import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const inputClass =
  "w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 outline-none focus:border-amber-400";
const labelClass = "mb-1 block text-sm font-medium text-zinc-300";

// One page component for both /login and /signup.
export default function AuthPage({ mode }) {
  const isSignup = mode === "signup";
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      if (isSignup) await signup(name, email, password);
      else await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-md flex-col px-4 py-16">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <h1 className="mb-1 text-2xl font-bold text-zinc-50">{isSignup ? "Create account" : "Welcome back"}</h1>
        <p className="mb-6 text-sm text-zinc-400">
          {isSignup ? "Sign up to add movies and reviews." : "Sign in to add movies and reviews."}
        </p>
        <form onSubmit={submit} className="space-y-4">
          {isSignup && (
            <div>
              <label className={labelClass}>Your name</label>
              <input className={inputClass} required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sonu Kumar" />
            </div>
          )}
          <div>
            <label className={labelClass}>Email</label>
            <input type="email" className={inputClass} required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div>
            <label className={labelClass}>Password</label>
            <input type="password" className={inputClass} required minLength={6} value={password}
              onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
          </div>
          {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>}
          <button disabled={busy}
            className="w-full rounded-lg bg-amber-400 px-4 py-2 font-semibold text-zinc-900 transition hover:bg-amber-300 disabled:opacity-50">
            {busy ? "Please wait…" : isSignup ? "Sign Up" : "Sign In"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-zinc-400">
          {isSignup ? (
            <>Already have an account? <Link to="/login" className="font-medium text-amber-400 hover:text-amber-300">Sign in</Link></>
          ) : (
            <>New here? <Link to="/signup" className="font-medium text-amber-400 hover:text-amber-300">Create an account</Link></>
          )}
        </p>
      </div>
    </main>
  );
}
