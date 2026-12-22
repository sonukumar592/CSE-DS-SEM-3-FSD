const express = require("express");
const Movie = require("../models/Movie");
const { requireAuth } = require("../middleware/auth");
const { movieResponse } = require("../utils/movieResponse");

const router = express.Router();

// GET /api/users/me/movies — movies I added (dashboard)
router.get("/me/movies", requireAuth, async (req, res) => {
  const movies = await Movie.find({ addedBy: req.user._id }).sort({ createdAt: -1 });
  res.json(movies.map(movieResponse));
});

// GET /api/users/me/reviews — every review I wrote (dashboard)
router.get("/me/reviews", requireAuth, async (req, res) => {
  const movies = await Movie.find({ "reviews.user": req.user._id });
  const mine = [];
  for (const movie of movies) {
    const shaped = movieResponse(movie);
    const review = shaped.reviews.find((r) => r.user === req.user._id.toString());
    if (review) mine.push({ movieId: shaped.id, movieTitle: shaped.title, cover: shaped.cover, averageRating: shaped.rating, ...review });
  }
  res.json(mine);
});

module.exports = router;
