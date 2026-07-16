# EDUBRIDGE - A Community Education Platform

A full-stack MERN web platform where young volunteers (20–25) can register, find children from lower-middle class families who need educational help, and coordinate tutoring, resources, and donations — all in one place.

Built based on the project notes: **MongoDB + Express + React + Node**.

---

## 📁 Project Structure

```
cep/
├── backend/     → Node.js + Express + MongoDB API
└── frontend/    → React + Redux Toolkit + Tailwind CSS
```

## 🧱 Tech Stack (as planned)

**Frontend:** React JS, React Router v6, Redux Toolkit, Axios, Tailwind CSS, Recharts, React Hook Form
**Backend:** Node.js, Express.js, JWT + Bcrypt, Multer + Cloudinary (file/PDF uploads), Express Validator
**Database:** MongoDB + Mongoose
**Dev Tools:** Postman, dotenv, Nodemon, Git + GitHub

## 🗂️ Models
User, Child, Session, Resource, Post, Donation

## ✨ Features
- Authentication (JWT-based register/login, volunteer & admin roles)
- Children registration
- Volunteer–Child matching
- Session tracking (schedule, complete, feedback)
- Resource sharing (PDF/file uploads stored on Cloudinary)
- Community feed (posts, likes, comments)
- Donation tracking (money, books, stationery, etc.)

---

## 🚀 Getting Started

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and fill in:
- `MONGO_URI` — your MongoDB connection string (local or MongoDB Atlas)
- `JWT_SECRET` — any long random string
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — from your [Cloudinary dashboard](https://cloudinary.com/console) (needed for resource file uploads)

Then run:

```bash
npm run dev
```

The API will start on `http://localhost:5000`. Check `http://localhost:5000/api/health` to confirm it's running.

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The app will start on `http://localhost:5173` (Vite already proxies `/api` to the backend, so `VITE_API_URL` in `.env` is optional for local dev).

### 3. MongoDB

Install MongoDB locally, or use a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster and paste the connection string into `MONGO_URI`.

---

## 🔌 API Overview

| Route | Description |
|---|---|
| `POST /api/auth/register` | Register a volunteer |
| `POST /api/auth/login` | Login |
| `GET /api/auth/me` | Get logged-in profile |
| `GET/POST /api/children` | List / register children |
| `POST /api/children/:id/match` | Match a volunteer to a child |
| `GET/POST /api/sessions` | List / schedule tutoring sessions |
| `PUT /api/sessions/:id` | Update / mark session complete |
| `GET/POST /api/resources` | List / upload learning resources (multipart file upload) |
| `GET/POST /api/posts` | Community feed |
| `PUT /api/posts/:id/like` | Like/unlike a post |
| `POST /api/posts/:id/comments` | Comment on a post |
| `GET/POST /api/donations` | List / record donations |

All routes except register/login require a `Authorization: Bearer <token>` header.

## 📝 Notes
- Set an existing user's `role` to `"admin"` directly in MongoDB to unlock admin-only actions (viewing all volunteers, matching, deleting children).
- File uploads (resources) require valid Cloudinary credentials in `backend/.env`.
