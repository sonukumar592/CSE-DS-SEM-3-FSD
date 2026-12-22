# 🎬 Movie Review Collector

A full-stack web project where users **sign up, sign in, add movies** (name, release date, genre, cover picture) and **review any movie** with a rating (0–10). Every movie's headline rating is the **cumulative average of all users' ratings**, and movies are organised **from highest average rating to lowest**, so visitors instantly see the best movies to watch.

**Stack:** React + Tailwind CSS (frontend) · Express + Node.js (backend) · **MongoDB with Mongoose** (database) · JWT login with bcrypt-hashed passwords.

## Features

- **Sign up / Sign in** pages with secure passwords (bcrypt) and JWT sessions
- Add a movie with name, release date, genre, cover picture upload **or** image URL, and your rating + review
- **Every signed-in user can review any movie** — one review per user per movie (posting again updates your review)
- Movie rating = **cumulative average** of all reviews; sorting/filtering use that average
- Search by title, genre filter, minimum-rating filter, 5 sorting options
- Edit/delete your own movies (including changing the cover photo later); delete your own review
- **Dashboard**: movies you added + reviews you wrote
- Header stats: total movies, average rating, top movie
- Gradient cover fallback when a movie has no cover picture

## Setup (one time)

1. Create a free MongoDB Atlas cluster at https://www.mongodb.com/atlas
   (Database Access → add a user; Network Access → allow your IP / `0.0.0.0/0` for testing).
2. In the `server/` folder, copy `.env.example` to `.env` and replace the placeholders:
   - `MONGODB_URI=` your Atlas connection string
     (`mongodb+srv://<username>:<password>@<cluster>.mongodb.net/movie-review-collector?...`)
   - `JWT_SECRET=` any long random text
3. Install and run:

```bash
npm install
npm run dev
```

Frontend: http://localhost:5173 · Backend: http://localhost:5000 · Health check: http://localhost:5000/api/health

**Mock data is automatic:** on the first run, if MongoDB has no movies yet,
`server/seed.js` uploads 4 demo users and 8 movies with reviews by itself
(demo login `sonu@demo.com` / `demo1234`). Later restarts skip it, so data is
never duplicated. Set `AUTO_SEED=false` in `server/.env` to turn it off.
To refresh the demo movies manually any time:

```bash
npm run seed --workspace=server
```

> Until `MONGODB_URI` is set, the site opens but APIs reply
> "Database not connected…" — that is the placeholder doing its job.

## Project structure

```
movie-review-collector/
├── client/                  ← FRONTEND (React + Tailwind CSS)
│   └── src/
│       ├── App.jsx          ← header, navigation, routes
│       ├── api.js           ← all backend calls + login token
│       ├── context/AuthContext.jsx ← signed-in user state
│       ├── pages/           ← Home, AuthPage (login/signup), Dashboard
│       └── components/      ← MovieForm, MovieCard, ReviewSection
└── server/                  ← BACKEND (Express + Node.js + MongoDB)
    ├── index.js             ← starts server + connects MongoDB
    ├── app.js               ← Express app, routes, production static files
    ├── config/db.js         ← MongoDB connection (MONGODB_URI)
    ├── models/              ← User.js, Movie.js (reviews inside movie)
    ├── middleware/auth.js   ← JWT sign-in check
    ├── routes/              ← auth.js, movies.js, users.js (dashboard)
    ├── seed.js              ← optional demo data
    ├── .env.example         ← placeholder for MongoDB URI + JWT secret
    └── uploads/             ← uploaded cover pictures
```

## API routes

| Method | Route | Login? | What it does |
|---|---|---|---|
| GET | `/api/health` | No | Server + database status |
| POST | `/api/auth/signup` | No | Create account `{name, email, password}` → token |
| POST | `/api/auth/login` | No | Sign in `{email, password}` → token |
| GET | `/api/auth/me` | Yes | My profile |
| GET | `/api/movies?sort=&search=&minRating=&genre=` | No | List movies (rating = cumulative average) |
| GET | `/api/movies/:id` | No | One movie with all reviews |
| POST | `/api/movies` | Yes | Add movie (form-data, cover file or URL) |
| PUT | `/api/movies/:id` | Yes, owner | Edit movie / change cover |
| DELETE | `/api/movies/:id` | Yes, owner | Delete movie + cover file |
| GET | `/api/movies/:id/reviews` | No | Reviews + average rating |
| POST | `/api/movies/:id/reviews` | Yes | Add or update my review `{rating, review}` |
| DELETE | `/api/movies/:id/reviews/me` | Yes | Delete my review |
| GET | `/api/users/me/movies` | Yes | Dashboard: movies I added |
| GET | `/api/users/me/reviews` | Yes | Dashboard: reviews I wrote |

Protected requests send the header `Authorization: Bearer <token>`.

## Deployment (Render)

The project is deploy-ready: in production Express serves the built React app,
so one link runs everything (`render.yaml` is included).

1. Push this project to GitHub (`.env` is git-ignored — never commit it).
2. On https://render.com → New → Blueprint → connect the repo.
3. In Render → Environment, set `MONGODB_URI` (Atlas string) and `JWT_SECRET`.
4. Deploy. Build: `npm install && npm run build` · Start: `npm start`.

Note: uploaded cover files on free hosting are not permanent; image-URL covers
always work. For permanent uploads, use a storage service like Cloudinary later.

## Future scope

- Admin panel, password reset by email
- Permanent cover storage (Cloudinary)
- Movie detail page, watchlist, comments on reviews
