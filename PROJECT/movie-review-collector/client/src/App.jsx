import { Link, Route, Routes, useNavigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import { useAuth } from "./context/AuthContext.jsx";

export default function App() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-900/60">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link to="/" className="text-2xl font-bold text-zinc-50">🎬 Movie Review Collector</Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link to="/" className="text-zinc-300 hover:text-amber-400">Movies</Link>
            {user ? (
              <>
                <Link to="/dashboard" className="text-zinc-300 hover:text-amber-400">Dashboard</Link>
                <span className="text-zinc-400">Hi, {user.name}</span>
                <button onClick={handleLogout}
                  className="rounded-lg border border-zinc-700 px-3 py-1.5 text-zinc-200 hover:border-red-400 hover:text-red-400">
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-zinc-300 hover:text-amber-400">Sign In</Link>
                <Link to="/signup" className="rounded-lg bg-amber-400 px-3 py-1.5 font-semibold text-zinc-900 hover:bg-amber-300">Sign Up</Link>
              </>
            )}
          </nav>
        </div>
        <p className="mx-auto max-w-6xl px-4 pb-4 text-sm text-zinc-400">
          Sign in, add movies, and review any movie — every rating counts toward the movie's average, best first.
        </p>
      </header>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>

      <footer className="border-t border-zinc-800 py-6 text-center text-sm text-zinc-500">
        Built with React + Tailwind CSS + Express + Node.js + MongoDB
      </footer>
    </div>
  );
}
