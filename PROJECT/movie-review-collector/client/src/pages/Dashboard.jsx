import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import MovieCard from "../components/MovieCard.jsx";
import { deleteMovie, fetchMyMovies, fetchMyReviews } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const [myMovies, setMyMovies] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [error, setError] = useState("");

  async function load() {
    try {
      const [movies, reviews] = await Promise.all([fetchMyMovies(), fetchMyReviews()]);
      setMyMovies(movies);
      setMyReviews(reviews);
    } catch (err) { setError(err.message); }
  }

  useEffect(() => { if (user) load(); }, [user]);

  if (!user) return <Navigate to="/login" replace />;

  async function handleDelete(movie) {
    if (!window.confirm(`Delete "${movie.title}"?`)) return;
    await deleteMovie(movie.id);
    load();
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold text-zinc-50">👋 {user.name}'s Dashboard</h1>
      <p className="mt-1 text-zinc-400">{user.email}</p>
      {error && <p className="mt-4 rounded-lg bg-red-500/10 px-4 py-3 text-red-400">{error}</p>}

      <section className="mt-8 grid grid-cols-2 gap-3 text-center sm:max-w-md">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <p className="text-2xl font-bold text-zinc-50">{myMovies.length}</p>
          <p className="text-sm text-zinc-400">Movies I added</p>
        </div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <p className="text-2xl font-bold text-amber-400">{myReviews.length}</p>
          <p className="text-sm text-zinc-400">Reviews I wrote</p>
        </div>
      </section>

      <h2 className="mb-4 mt-10 text-xl font-semibold text-zinc-50">My Movies</h2>
      {myMovies.length === 0 ? (
        <p className="text-zinc-400">You have not added any movie yet. <Link to="/" className="text-amber-400 hover:text-amber-300">Add one →</Link></p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {myMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} rank={null} onDelete={handleDelete} onChanged={load} />
          ))}
        </div>
      )}

      <h2 className="mb-4 mt-10 text-xl font-semibold text-zinc-50">My Reviews</h2>
      {myReviews.length === 0 ? (
        <p className="text-zinc-400">You have not reviewed any movie yet.</p>
      ) : (
        <div className="space-y-3">
          {myReviews.map((r) => (
            <div key={r.movieId} className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
              <p className="font-semibold text-zinc-50">{r.movieTitle}{" "}
                <span className="text-amber-400">★ {r.rating}</span>{" "}
                <span className="text-sm font-normal text-zinc-500">(movie average ★ {r.averageRating})</span>
              </p>
              {r.review && <p className="mt-1 text-sm text-zinc-300">{r.review}</p>}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
