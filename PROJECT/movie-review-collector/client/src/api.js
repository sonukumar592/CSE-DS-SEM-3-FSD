// All backend calls live here. The login token is kept in localStorage and
// sent as "Authorization: Bearer <token>" on protected requests.

const TOKEN_KEY = "mrc_token";
const USER_KEY = "mrc_user";

export function getToken() { return localStorage.getItem(TOKEN_KEY); }
export function getSavedUser() {
  try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
}
export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}
export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function request(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Is the server running?");
  return data;
}

const json = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

// ---- Auth ----
export const signup = (name, email, password) => request("/api/auth/signup", json("POST", { name, email, password }));
export const login = (email, password) => request("/api/auth/login", json("POST", { email, password }));
export const fetchMe = () => request("/api/auth/me");

// ---- Movies ----
export function fetchMovies({ sort = "rating_desc", search = "", minRating = 0, genre = "" } = {}) {
  const params = new URLSearchParams({ sort, search, minRating, genre });
  return request(`/api/movies?${params}`);
}
export const fetchMovie = (id) => request(`/api/movies/${id}`);
export const addMovie = (formData) => request("/api/movies", { method: "POST", body: formData });
export const updateMovie = (id, formData) => request(`/api/movies/${id}`, { method: "PUT", body: formData });
export const deleteMovie = (id) => request(`/api/movies/${id}`, { method: "DELETE" });

// ---- Reviews (rating shown on a movie = cumulative average of all reviews) ----
export const fetchReviews = (movieId) => request(`/api/movies/${movieId}/reviews`);
export const addReview = (movieId, rating, review) =>
  request(`/api/movies/${movieId}/reviews`, json("POST", { rating, review }));
export const deleteMyReview = (movieId) =>
  request(`/api/movies/${movieId}/reviews/me`, { method: "DELETE" });

// ---- Dashboard ----
export const fetchMyMovies = () => request("/api/users/me/movies");
export const fetchMyReviews = () => request("/api/users/me/reviews");
