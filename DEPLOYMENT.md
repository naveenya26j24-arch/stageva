# Stageva Production Deployment Guide

Stageva is configured for full-stack production deployment across **Vercel** (React frontend), **Render** (Node.js/Express API), **MongoDB Atlas** (database), **Cloudinary** (profile image CDN), and **GitHub** (CI/source control).

## 1. MongoDB Atlas Setup
1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write access and allow network access from Render (`0.0.0.0/0` or Render outbound IPs).
3. Copy the connection string (`mongodb+srv://<user>:<password>@<cluster>.mongodb.net/stageva?retryWrites=true&w=majority`).

## 2. Cloudinary Setup
1. Create a free account in [Cloudinary](https://cloudinary.com/).
2. Copy `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` from the Programmable Media dashboard.

## 3. Render Backend Deployment (`render.yaml`)
1. Connect your GitHub repository (`naveenya26j24-arch/stageva`) in [Render](https://render.com/).
2. Select **Blueprint** (uses `render.yaml`) or create a Web Service pointing to `server/`.
3. Set environment variables:
   - `MONGO_URI`: MongoDB Atlas URI
   - `JWT_SECRET`: Strong random secret
   - `CLIENT_ORIGIN`: Your Vercel domain (e.g. `https://stageva.vercel.app`)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
4. Verify health at `https://<your-render-service>.onrender.com/api/health`.

## 4. Vercel Frontend Deployment (`vercel.json`)
1. Import the GitHub repository in [Vercel](https://vercel.com/).
2. Vercel automatically reads `vercel.json` (`client/dist` output + SPA rewrites).
3. Add environment variable:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
4. Deploy and test login, folk library, planner, charts, and notifications.

## 5. Security Checklist
- Passwords hashed via `bcryptjs` (salt rounds: 10).
- JWT authentication with expiration (`JWT_EXPIRES_IN`) and `protect` / `requireAdmin` middleware.
- HTTP security headers enabled (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `HSTS` in production, `x-powered-by` disabled).
- Secrets excluded from git via `.gitignore`.
