const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 0, max: 10 },
    review: { type: String, default: "", trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    releaseDate: { type: String, required: true }, // YYYY-MM-DD
    genre: { type: String, default: "", trim: true, maxlength: 40 },
    cover: { type: String, default: "" }, // /uploads/<file> or image URL
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    addedByName: { type: String, default: "" },
    reviews: [reviewSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Movie", movieSchema);
