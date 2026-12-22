import { useState } from "react";

const GENRES = ["", "Action", "Comedy", "Drama", "Horror", "Romance", "Sci-Fi", "Thriller", "Animation", "Other"];
const inputClass =
  "w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 outline-none focus:border-amber-400";
const labelClass = "mb-1 block text-sm font-medium text-zinc-300";

// Used for both adding a movie and editing one you added.
// In edit mode the rating/review fields hide — your rating is your review,
// which you change from the reviews section on the card.
export default function MovieForm({ initial = null, onSubmit, submitLabel = "Add Movie" }) {
  const editing = Boolean(initial);
  const [form, setForm] = useState({
    title: initial?.title || "",
    releaseDate: initial?.releaseDate || "",
    genre: initial?.genre || "",
    rating: 8,
    review: "",
    coverUrl: "",
  });
  const [coverFile, setCoverFile] = useState(null);
  const [preview, setPreview] = useState(initial?.cover || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function onCoverFile(e) {
    const file = e.target.files[0];
    setCoverFile(file || null);
    if (file) setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const data = new FormData();
      data.append("title", form.title);
      data.append("releaseDate", form.releaseDate);
      data.append("genre", form.genre);
      if (!editing) {
        data.append("rating", form.rating);
        data.append("review", form.review);
      }
      if (coverFile) data.append("cover", coverFile);
      else if (form.coverUrl) data.append("coverUrl", form.coverUrl);
      await onSubmit(data);
      if (!editing) {
        setForm({ title: "", releaseDate: "", genre: "", rating: 8, review: "", coverUrl: "" });
        setCoverFile(null);
        setPreview("");
        e.target.reset();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={labelClass}>Movie name *</label>
        <input className={inputClass} required value={form.title}
          onChange={(e) => set("title", e.target.value)} placeholder="e.g. Interstellar" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Release date *</label>
          <input type="date" className={inputClass} required value={form.releaseDate}
            onChange={(e) => set("releaseDate", e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Genre</label>
          <select className={inputClass} value={form.genre} onChange={(e) => set("genre", e.target.value)}>
            {GENRES.map((g) => <option key={g} value={g}>{g || "Select genre"}</option>)}
          </select>
        </div>
      </div>

      {!editing && (
        <>
          <div>
            <label className={labelClass}>Your rating: <span className="text-amber-400">★ {form.rating}</span></label>
            <input type="range" min="0" max="10" step="0.1" className="w-full accent-amber-400"
              value={form.rating} onChange={(e) => set("rating", e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Your review (optional)</label>
            <textarea className={inputClass} rows="2" value={form.review}
              onChange={(e) => set("review", e.target.value)} placeholder="What did you think of this movie?" />
          </div>
        </>
      )}

      <div>
        <label className={labelClass}>Cover picture (upload)</label>
        <input type="file" accept="image/*" onChange={onCoverFile}
          className="w-full text-sm text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-700 file:px-3 file:py-2 file:text-zinc-100" />
      </div>
      <div>
        <label className={labelClass}>…or cover image URL</label>
        <input className={inputClass} value={form.coverUrl}
          onChange={(e) => { set("coverUrl", e.target.value); setPreview(e.target.value); }}
          placeholder="https://example.com/poster.jpg" />
      </div>
      {preview && <img src={preview} alt="Cover preview" className="h-40 rounded-lg object-cover" />}

      {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>}
      <button disabled={saving}
        className="w-full rounded-lg bg-amber-400 px-4 py-2 font-semibold text-zinc-900 transition hover:bg-amber-300 disabled:opacity-50">
        {saving ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
