import { useState } from "react";
import { Link } from "react-router-dom";
import { addReview, deleteMyReview } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

// All reviews of one movie + the form to add/update your own.
// The movie's headline rating is the cumulative average of these ratings.
export default function ReviewSection({ movie, onChanged }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const mine = user ? movie.reviews.find((r) => r.user === user.id) : null;
  const [rating, setRating] = useState(mine?.rating ?? 8);
  const [review, setReview] = useState(mine?.review ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      await addReview(movie.id, rating, review);
      onChanged();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function removeMine() {
    if (!window.confirm("Delete your review?")) return;
    setBusy(true); setError("");
    try { await deleteMyReview(movie.id); onChanged(); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <div className="mt-3 border-t border-zinc-800 pt-3">
      <button onClick={() => setOpen(!open)} className="text-sm font-medium text-amber-400 hover:text-amber-300">
        💬 {movie.reviewCount} {movie.reviewCount === 1 ? "review" : "reviews"} · avg ★ {movie.rating} {open ? "▲" : "▼"}
      </button>

      {open && (
        <div className="mt-3 space-y-3">
          {movie.reviews.length === 0 && <p className="text-sm text-zinc-500">No reviews yet. Be the first!</p>}
          {movie.reviews.map((r) => (
            <div key={r.id} className="rounded-lg bg-zinc-800/60 px-3 py-2">
              <p className="text-sm">
                <span className="font-semibold text-zinc-100">{r.userName}</span>{" "}
                <span className="text-amber-400">★ {r.rating}</span>
                {user && r.user === user.id && <span className="ml-2 text-xs text-zinc-500">(you)</span>}
              </p>
              {r.review && <p className="mt-1 text-sm text-zinc-300">{r.review}</p>}
            </div>
          ))}

          {user ? (
            <form onSubmit={submit} className="space-y-2 rounded-lg border border-zinc-800 p-3">
              <label className="block text-sm font-medium text-zinc-300">
                {mine ? "Update your review" : "Add your review"}: <span className="text-amber-400">★ {rating}</span>
              </label>
              <input type="range" min="0" max="10" step="0.1" className="w-full accent-amber-400"
                value={rating} onChange={(e) => setRating(e.target.value)} />
              <textarea rows="2" value={review} onChange={(e) => setReview(e.target.value)}
                placeholder="Write your review…"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-amber-400" />
              {error && <p className="text-sm text-red-400">{error}</p>}
              <div className="flex gap-2">
                <button disabled={busy}
                  className="rounded-lg bg-amber-400 px-3 py-1.5 text-sm font-semibold text-zinc-900 hover:bg-amber-300 disabled:opacity-50">
                  {busy ? "Saving…" : mine ? "Update Review" : "Add My Review"}
                </button>
                {mine && (
                  <button type="button" disabled={busy} onClick={removeMine}
                    className="rounded-lg border border-zinc-700 px-3 py-1.5 text-sm text-zinc-300 hover:border-red-400 hover:text-red-400">
                    Delete my review
                  </button>
                )}
              </div>
            </form>
          ) : (
            <p className="text-sm text-zinc-400">
              <Link to="/login" className="font-medium text-amber-400 hover:text-amber-300">Sign in</Link> to add your rating and review.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
