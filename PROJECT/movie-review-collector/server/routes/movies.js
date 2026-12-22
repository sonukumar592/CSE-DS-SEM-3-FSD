const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const mongoose = require("mongoose");
const Movie = require("../models/Movie");
const { requireAuth } = require("../middleware/auth");
const { movieResponse } = require("../utils/movieResponse");

const router = express.Router();

// ---------- Cover image upload ----------
const uploadFolder = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadFolder, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadFolder,
    filename: (req, file, cb) => {
      const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueName + path.extname(file.originalname).toLowerCase());
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed for the movie cover."));
  },
});

function validRating(value) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 && n <= 10 ? n : null;
}

async function findMovie(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ error: "Movie not found." });
    return null;
  }
  const movie = await Movie.findById(req.params.id);
  if (!movie) res.status(404).json({ error: "Movie not found." });
  return movie;
}

function deleteCoverFile(cover) {
  if (cover && cover.startsWith("/uploads/")) {
    fs.unlink(path.join(uploadFolder, path.basename(cover)), () => {});
  }
}

// GET /api/movies?sort=rating_desc&search=dark&minRating=8&genre=Drama
// `rating` in every result is the cumulative average of all user ratings.
router.get("/", async (req, res) => {
  try {
    const { sort = "rating_desc", search = "", minRating = 0, genre = "" } = req.query;
    const query = {};
    if (search) query.title = { $regex: search, $options: "i" };
    if (genre) query.genre = { $regex: `^${genre}$`, $options: "i" };
    let movies = (await Movie.find(query)).map(movieResponse);
    movies = movies.filter((m) => m.rating >= Number(minRating || 0));
    const sorters = {
      rating_desc: (a, b) => b.rating - a.rating,
      rating_asc: (a, b) => a.rating - b.rating,
      newest: (a, b) => new Date(b.releaseDate) - new Date(a.releaseDate),
      oldest: (a, b) => new Date(a.releaseDate) - new Date(b.releaseDate),
      title: (a, b) => a.title.localeCompare(b.title),
    };
    movies.sort(sorters[sort] || sorters.rating_desc);
    res.json(movies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/movies/:id
router.get("/:id", async (req, res) => {
  const movie = await findMovie(req, res);
  if (movie) res.json(movieResponse(movie));
});

// POST /api/movies  (login required, form-data: title, releaseDate, genre,
// rating, review, cover file OR coverUrl) — your rating becomes review #1.
router.post("/", requireAuth, upload.single("cover"), async (req, res) => {
  try {
    const { title = "", releaseDate = "", genre = "", rating, review = "", coverUrl = "" } = req.body;
    if (!title.trim() || !releaseDate)
      return res.status(400).json({ error: "Movie name and release date are required." });
    const ratingNumber = validRating(rating);
    if (ratingNumber === null)
      return res.status(400).json({ error: "Rating must be a number between 0 and 10." });
    const movie = await Movie.create({
      title: title.trim(),
      releaseDate,
      genre: genre.trim(),
      cover: req.file ? `/uploads/${req.file.filename}` : coverUrl.trim(),
      addedBy: req.user._id,
      addedByName: req.user.name,
      reviews: [{ user: req.user._id, userName: req.user.name, rating: ratingNumber, review: review.trim() }],
    });
    res.status(201).json(movieResponse(movie));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/movies/:id  (login + owner only; update details and/or cover photo)
router.put("/:id", requireAuth, upload.single("cover"), async (req, res) => {
  try {
    const movie = await findMovie(req, res);
    if (!movie) return;
    if (movie.addedBy.toString() !== req.user._id.toString())
      return res.status(403).json({ error: "You can edit only movies you added." });
    const { title, releaseDate, genre, coverUrl } = req.body;
    if (title !== undefined) {
      if (!title.trim()) return res.status(400).json({ error: "Movie name cannot be empty." });
      movie.title = title.trim();
    }
    if (releaseDate) movie.releaseDate = releaseDate;
    if (genre !== undefined) movie.genre = genre.trim();
    if (req.file) {
      deleteCoverFile(movie.cover);
      movie.cover = `/uploads/${req.file.filename}`;
    } else if (coverUrl !== undefined && coverUrl.trim()) {
      deleteCoverFile(movie.cover);
      movie.cover = coverUrl.trim();
    }
    await movie.save();
    res.json(movieResponse(movie));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/movies/:id  (login + owner only)
router.delete("/:id", requireAuth, async (req, res) => {
  const movie = await findMovie(req, res);
  if (!movie) return;
  if (movie.addedBy.toString() !== req.user._id.toString())
    return res.status(403).json({ error: "You can delete only movies you added." });
  deleteCoverFile(movie.cover);
  await movie.deleteOne();
  res.json({ message: "Movie deleted." });
});

// POST /api/movies/:id/reviews  (login required, JSON: rating, review)
// One review per user per movie: posting again updates your own review,
// so the cumulative average always counts each user once.
router.post("/:id/reviews", requireAuth, async (req, res) => {
  try {
    const movie = await findMovie(req, res);
    if (!movie) return;
    const ratingNumber = validRating(req.body.rating);
    if (ratingNumber === null)
      return res.status(400).json({ error: "Rating must be a number between 0 and 10." });
    const reviewText = (req.body.review || "").trim();
    const mine = movie.reviews.find((r) => r.user.toString() === req.user._id.toString());
    if (mine) {
      mine.rating = ratingNumber;
      mine.review = reviewText;
      mine.userName = req.user.name;
    } else {
      movie.reviews.push({ user: req.user._id, userName: req.user.name, rating: ratingNumber, review: reviewText });
    }
    await movie.save();
    res.status(mine ? 200 : 201).json(movieResponse(movie));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/movies/:id/reviews
router.get("/:id/reviews", async (req, res) => {
  const movie = await findMovie(req, res);
  if (!movie) return;
  const shaped = movieResponse(movie);
  res.json({ rating: shaped.rating, reviewCount: shaped.reviewCount, reviews: shaped.reviews });
});

// DELETE /api/movies/:id/reviews/me  (delete your own review)
router.delete("/:id/reviews/me", requireAuth, async (req, res) => {
  const movie = await findMovie(req, res);
  if (!movie) return;
  const before = movie.reviews.length;
  movie.reviews = movie.reviews.filter((r) => r.user.toString() !== req.user._id.toString());
  if (movie.reviews.length === before)
    return res.status(404).json({ error: "You have not reviewed this movie." });
  await movie.save();
  res.json(movieResponse(movie));
});

module.exports = router;
