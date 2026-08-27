# 🚀 Agentflow_AI Deployment Guide

This guide walks you step-by-step through deploying your full-stack application:
- **Backend (Node.js/Express + WebSockets)** $\rightarrow$ **Render** (Free)
- **Frontend (Next.js)** $\rightarrow$ **Vercel** (Free)
- **Database (MongoDB)** $\rightarrow$ **MongoDB Atlas** (Cloud)

---

## 📋 Prerequisites
Before starting, ensure you have free accounts on:
1. [GitHub](https://github.com/)
2. [Render](https://render.com/) (Sign in with your GitHub account)
3. [Vercel](https://vercel.com/) (Sign in with your GitHub account)
4. [MongoDB Atlas](https://cloud.mongodb.com/) (Ensure your Network Access has `0.0.0.0/0` enabled)

---

## Step 1: Push Your Project to GitHub

All `.gitignore` files are already configured to protect your `.env` secrets, API keys, and `node_modules`.

1. Open your terminal in the root folder (`nxt wavw`):
   ```bash
   # Initialize Git
   git init

   # Stage all files
   git add .

   # Verify .env is NOT staged (it should not appear in the list)
   git status

   # Commit
   git commit -m "Initial commit for deployment"

   # Rename branch to main
   git branch -M main
   ```

2. Create a new repository on [GitHub](https://github.com/new):
   - Set Repository Name (e.g. `agentflow-ai`)
   - Choose **Public** or **Private**
   - Click **Create repository**

3. Link and push to GitHub:
   ```bash
   git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/<YOUR_REPO_NAME>.git
   git push -u origin main
   ```

---

## Step 2: Deploy the Backend on Render

1. Go to [Render Dashboard](https://dashboard.render.com/).
2. Click **New +** $\rightarrow$ select **Web Service**.
3. Choose **Build and deploy from a Git repository** and connect your `agentflow-ai` repository.
4. Fill in the following deployment settings:
   - **Name**: `agentflow-backend` (or your choice)
   - **Region**: Closest to you (e.g. Frankfurt, Oregon, Singapore)
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`

5. Scroll down to **Environment Variables** and add the following keys:

   | Key | Value | Notes |
   |---|---|---|
   | `NODE_ENV` | `production` | Production environment |
   | `PORT` | `5000` | Backend port |
   | `MONGODB_URI` | `mongodb+srv://rachanagowri0804_db_user:a4lITQcqaQP46YC7@cluster0.orozza7.mongodb.net/agentflow?appName=Cluster0` | Your MongoDB Atlas connection URI |
   | `JWT_SECRET` | `agentflow_jwt_secure_secret_development_key_2026!` | Authentication secret |
   | `CREDENTIAL_ENCRYPTION_KEY` | `agentflow-32-byte-secret-encryption-key-dev!` | 32-byte credential key |
   | `GEMINI_API_KEY` | <your--api-key|
   | `CLIENT_URL` | `http://localhost:3000` | *We will update this with your Vercel URL in Step 4* |

6. Click **Create Web Service**.
7. Wait 2–3 minutes for Render to finish building.
8. Once deployed, copy your backend URL from the top of the page:
   ```text
   https://agentflow-backend-xxxx.onrender.com
   ```

---

## Step 3: Deploy the Frontend on Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard).
2. Click **Add New…** $\rightarrow$ **Project**.
3. Find your `agentflow-ai` repository and click **Import**.
4. Configure Project settings:
   - **Framework Preset**: `Next.js` (automatically detected)
   - **Root Directory**: Click **Edit** $\rightarrow$ select **`frontend`** $\rightarrow$ click **Continue**.
5. Expand the **Environment Variables** section and add:

   | Key | Value |
   |---|---|
   | `NEXT_PUBLIC_API_URL` | `https://agentflow-backend-xxxx.onrender.com/api` |
   | `NEXT_PUBLIC_SOCKET_URL` | `https://agentflow-backend-xxxx.onrender.com` |

   > ⚠️ **Replace `https://agentflow-backend-xxxx.onrender.com` with your real Render URL from Step 2.**

6. Click **Deploy**.
7. Vercel will build your Next.js frontend in ~1 minute and give you a live production URL:
   ```text
   https://agentflow-frontend-xxxx.vercel.app
   ```

---

## Step 4: Link Frontend & Backend (CORS Configuration)

1. Open your **Render Dashboard** $\rightarrow$ select `agentflow-backend`.
2. Go to **Environment** in the left sidebar.
3. Update the `CLIENT_URL` variable to your live Vercel URL:
   ```text
   CLIENT_URL = https://agentflow-frontend-xxxx.vercel.app
   ```
4. Click **Save Changes**. Render will automatically redeploy the backend in ~30 seconds.

---

## 🔍 Verification & Testing

Once both services are deployed:
1. Open your live Vercel frontend: `https://agentflow-frontend-xxxx.vercel.app`
2. **Register a new account** $\rightarrow$ checks Auth API & MongoDB cloud storage.
3. **Open Health API** in browser: `https://agentflow-backend-xxxx.onrender.com/api/health`
   - It should return `"status": "healthy"` and `"database": "mongodb-connected"`.
4. **Create a Workflow & Execute** $\rightarrow$ tests real-time WebSocket execution streams.

---

## 💡 Important Tips
- **Free Tier Cold Starts**: Render's free tier spins down backend instances after 15 minutes of inactivity. The first request after sleep may take ~30–45 seconds to wake up.
- **MongoDB Atlas Access**: Ensure **Network Access** in MongoDB Atlas is set to `0.0.0.0/0` so Render's dynamic cloud IP addresses can connect without interruption.
