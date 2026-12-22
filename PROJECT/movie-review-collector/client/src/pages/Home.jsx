import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import MovieCard from "../components/MovieCard.jsx";
import MovieForm from "../components/MovieForm.jsx";
import { addMovie, deleteMovie, fetchMovies } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

const GENRES = ["", "Action", "Comedy", "Drama", "Horror", "Romance", "Sci-Fi", "Thriller", "Animation", "Other"];
const controlClass =
  "rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 outline-none focus:border-amber-400";

export default function Home() {
  const { user } = useAuth();
  const [movies, setMovies] = useState([]);
  const [sort, setSort] = useState("rating_desc");
  const [search, setSearch] = useState("");
  const [minRating, setMinRating] = useState(0);
  const [genre, setGenre] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMovies = useCallback(async () => {
    try {
      setError("");
      setMovies(await fetchMovies({ sort, search, minRating, genre }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [sort, search, minRating, genre]);

  useEffect(() => { loadMovies(); }, [loadMovies]);

  async function handleAdd(formData) {
    await addMovie(formData);
    loadMovies();
  }

  async function handleDelete(movie) {
    if (!window.confirm(`Delete "${movie.title}"?`)) return;
    await deleteMovie(movie.id);
    loadMovies();
  }

  const average = movies.length
    ? (movies.reduce((sum, m) => sum + m.rating, 0) / movies.length).toFixed(1)
    : "—";
  const top = movies.length ? [...movies].sort((a, b) => b.rating - a.rating)[0] : null;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <section className="mb-8 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <p className="text-2xl font-bold text-zinc-50">{movies.length}</p>
          <p className="text-sm text-zinc-400">Movies</p>
        </div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <p className="text-2xl font-bold text-amber-400">★ {average}</p>
          <p className="text-sm text-zinc-400">Average rating</p>
        </div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <p className="truncate text-2xl font-bold text-zinc-50">{top ? top.title : "—"}</p>
          <p className="text-sm text-zinc-400">Top movie</p>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
        <aside className="h-fit rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
          <h2 className="mb-4 text-xl font-semibold text-zinc-50">Add a Movie</h2>
          {user ? (
            <MovieForm onSubmit={handleAdd} />
          ) : (
            <p className="text-sm text-zinc-400">
              <Link to="/login" className="font-medium text-amber-400 hover:text-amber-300">Sign in</Link> or{" "}
              <Link to="/signup" className="font-medium text-amber-400 hover:text-amber-300">create an account</Link>{" "}
              to add movies and reviews.
            </p>
          )}
        </aside>

        <section>
          <div className="mb-5 flex flex-wrap gap-3">
            <input className={`${controlClass} min-w-44 flex-1`} placeholder="🔍 Search movies…"
              value={search} onChange={(e) => setSearch(e.target.value)} />
            <select className={controlClass} value={genre} onChange={(e) => setGenre(e.target.value)}>
              {GENRES.map((g) => <option key={g} value={g}>{g || "All genres"}</option>)}
            </select>
            <select className={controlClass} value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="rating_desc">Rating: High → Low</option>
              <option value="rating_asc">Rating: Low → High</option>
              <option value="newest">Release: Newest</option>
              <option value="oldest">Release: Oldest</option>
              <option value="title">Title: A–Z</option>
            </select>
            <label className="flex items-center gap-2 text-sm text-zinc-300">
              Min ★
              <input type="number" min="0" max="10" step="0.5" className={`${controlClass} w-20`}
                value={minRating} onChange={(e) => setMinRating(e.target.value)} />
            </label>
          </div>

          {error && <p className="mb-4 rounded-lg bg-red-500/10 px-4 py-3 text-red-400">{error}</p>}
          {loading ? (
            <p className="text-zinc-400">Loading movies…</p>
          ) : movies.length === 0 ? (
            <p className="text-zinc-400">No movies found. Add the first one!</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {movies.map((movie, index) => (
                <MovieCard key={movie.id} movie={movie}
                  rank={sort === "rating_desc" ? index + 1 : null}
                  onDelete={handleDelete} onChanged={loadMovies} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
