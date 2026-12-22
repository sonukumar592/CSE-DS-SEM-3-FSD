function movieResponse(movie) {
  const obj = movie.toObject ? movie.toObject() : movie;
  const reviews = obj.reviews || [];
  const total = reviews.reduce((sum, r) => sum + r.rating, 0);
  const average = reviews.length ? total / reviews.length : 0;
  return {
    id: obj._id.toString(),
    title: obj.title,
    releaseDate: obj.releaseDate,
    genre: obj.genre || "",
    cover: obj.cover || "",
    addedBy: obj.addedBy ? obj.addedBy.toString() : null,
    addedByName: obj.addedByName || "",
    rating: Math.round(average * 10) / 10, // cumulative average rating
    reviewCount: reviews.length,
    reviews: reviews.map((r) => ({
      id: r._id.toString(),
      user: r.user ? r.user.toString() : null,
      userName: r.userName,
      rating: r.rating,
      review: r.review,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    })),
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

module.exports = { movieResponse };
