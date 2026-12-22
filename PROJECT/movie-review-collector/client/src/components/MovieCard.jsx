import { useState } from "react";
import ReviewSection from "./ReviewSection.jsx";
import MovieForm from "./MovieForm.jsx";
import { updateMovie } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

function colourFromTitle(title) {
  let hash = 0;
  for (const ch of title) hash = (hash * 31 + ch.charCodeAt(0)) % 360;
  return hash;
}

function ratingColour(rating) {
  if (rating >= 8.5) return "bg-emerald-500";
  if (rating >= 7) return "bg-amber-400 text-zinc-900";
  if (rating >= 5) return "bg-orange-500";
  return "bg-red-500";
}

function formatDate(dateString) {
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function MovieCard({ movie, rank, onDelete, onChanged }) {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const hue = colourFromTitle(movie.title);
  const isOwner = user && movie.addedBy === user.id;

  async function saveEdit(formData) {
    await updateMovie(movie.id, formData);
    setEditing(false);
    onChanged();
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-lg transition hover:border-zinc-600">
      <div className="relative aspect-[2/3] overflow-hidden">
        {movie.cover ? (
          <img src={movie.cover} alt={`${movie.title} cover`} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-4 text-center"
            style={{ background: `linear-gradient(160deg, hsl(${hue} 70% 35%), hsl(${(hue + 60) % 360} 70% 18%))` }}>
            <span className="text-2xl font-bold text-white/90">🎬 {movie.title}</span>
          </div>
        )}
        {rank && (
          <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2.5 py-1 text-sm font-bold text-amber-400">#{rank}</span>
        )}
        <span className={`absolute right-2 top-2 rounded-full px-2.5 py-1 text-sm font-bold text-white ${ratingColour(movie.rating)}`}>
          ★ {movie.rating}
        </span>
      </div>

      <div className="p-4">
        <h3 className="text-lg font-semibold text-zinc-50">{movie.title}</h3>
        <p className="text-sm text-zinc-400">
          {formatDate(movie.releaseDate)}{movie.genre ? ` · ${movie.genre}` : ""}
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          Average of {movie.reviewCount} {movie.reviewCount === 1 ? "rating" : "ratings"}
          {movie.addedByName ? ` · added by ${movie.addedByName}` : ""}
        </p>

        <ReviewSection movie={movie} onChanged={onChanged} />

        {isOwner && !editing && (
          <div className="mt-3 flex gap-4">
            <button onClick={() => setEditing(true)} className="text-sm text-zinc-400 transition hover:text-amber-400">✏️ Edit</button>
            <button onClick={() => onDelete(movie)} className="text-sm text-zinc-400 transition hover:text-red-400">🗑 Delete</button>
          </div>
        )}
        {editing && (
          <div className="mt-4 border-t border-zinc-800 pt-4">
            <MovieForm initial={movie} onSubmit={saveEdit} submitLabel="Save Changes" />
            <button onClick={() => setEditing(false)} className="mt-2 w-full text-sm text-zinc-400 hover:text-zinc-200">Cancel</button>
          </div>
        )}
      </div>
    </article>
  );
}
