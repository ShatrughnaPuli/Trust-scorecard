# Trust Scorecard: Local Run & Cloud Deployment Guide

This guide explains how to:
1. **Open and run the project locally in Chrome anytime with a single click** (no need to ask for links or run manual commands).
2. **Deploy the project to the cloud for free** (getting a permanent public link accessible on any device 24/7).

---

## ⚡ Part 1: 1-Click Local Run (Google Chrome)

We have created an automated launcher script in your project folder: [`start_app.bat`](file:///c:/Users/anany/antigravity/Trust%20scorecard/start_app.bat).

### Method A: Double-Click the Launcher
1. Open the folder: `c:\Users\anany\antigravity\Trust scorecard`
2. **Double-click `start_app.bat`**.
3. It will automatically:
   - Start the FastAPI backend on port `8000`
   - Start the React frontend on port `5173`
   - **Instantly open Google Chrome to `http://localhost:5173`**

### Method B: Create a Desktop Shortcut (Instant Access)
1. Right-click on [`start_app.bat`](file:///c:/Users/anany/antigravity/Trust%20scorecard/start_app.bat) -> **Show more options** -> **Send to** -> **Desktop (create shortcut)**.
2. Rename the shortcut on your desktop to **"Trust Scorecard"**.
3. Whenever you want to use the app, just double-click that desktop icon!

### Method C: Manual Terminal Commands (Alternative)
If you prefer running commands manually in VS Code / PowerShell:
- **Terminal 1 (Backend)**:
  ```bash
  cd "Trust scorecard\backend"
  python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
  ```
- **Terminal 2 (Frontend)**:
  ```bash
  cd "Trust scorecard\client"
  npm run dev
  ```
- **Browser URL**: Open [http://localhost:5173](http://localhost:5173) in Google Chrome and bookmark it (`Ctrl + D`).

---

## 🌐 Permanent Local URLs to Bookmark in Chrome

| Service | Permanent URL | Description |
| :--- | :--- | :--- |
| **Frontend Web App** | [http://localhost:5173](http://localhost:5173) | Main UI (Speedometer, Analyzer, A/B Studio) |
| **Backend API** | [http://localhost:8000](http://localhost:8000) | FastAPI REST Server |
| **API Interactive Docs** | [http://localhost:8000/docs](http://localhost:8000/docs) | Interactive Swagger API Testing |

---

## 🚀 Part 2: How to Deploy to Cloud for Free (Permanent Public Link)

Deploying online gives you a permanent link (e.g., `https://trust-scorecard.vercel.app`) that works on any phone, laptop, or browser without needing your computer turned on.

### Step 1: Push Code to GitHub
1. Initialize git and commit your files:
   ```bash
   cd "c:\Users\anany\antigravity\Trust scorecard"
   git init
   git add .
   git commit -m "Initial commit of Trust Scorecard"
   ```
2. Create a new repository on [github.com](https://github.com/new) named `trust-scorecard`.
3. Push your repository:
   ```bash
   git remote add origin https://github.com/<YOUR_USERNAME>/trust-scorecard.git
   git branch -M main
   git push -u origin main
   ```

---

### Step 2: Deploy Backend to Render (Free)
1. Go to [render.com](https://render.com) and create a free account.
2. Click **New +** -> **Web Service**.
3. Connect your GitHub repository `trust-scorecard`.
4. Configure the service:
   - **Root Directory**: `backend`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt && python train_model.py`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Click **Deploy Web Service**.
6. Render will generate your backend URL (e.g., `https://trust-scorecard-backend.onrender.com`).

---

### Step 3: Deploy Frontend to Vercel (Free)
1. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New...** -> **Project**.
3. Select your `trust-scorecard` repository.
4. Configure settings:
   - **Root Directory**: Select `client`
   - **Framework Preset**: `Vite`
   - **Environment Variables**: Add `VITE_API_URL` with your Render backend URL (e.g., `https://trust-scorecard-backend.onrender.com`).
5. Click **Deploy**.
6. Vercel will give you a permanent live public URL (e.g., `https://trust-scorecard.vercel.app`)!
