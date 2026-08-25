# 🛡️ Clickbait & Trust Scorecard

An AI-powered Full-Stack Web Application designed to analyze news headlines, quantify credibility vs. sensationalism, extract psychological clickbait triggers, and provide automated journalistic neutral rewrites in real-time.

---

## 🌟 Key Features

- **⚡ Real-Time NLP Credibility Engine**: TF-IDF vectorization paired with a Multinomial Naive Bayes classifier outputting a calibrated 0–100% clickbait probability score.
- **🎨 Dynamic Speedometer Gauge**: Color-coded credibility visualizer (Green: 0–40% Reliable, Yellow: 41–70% Sensational, Red: 71–100% Clickbait).
- **🔍 Lexical Trigger Highlighting**: Highlights psychological triggers and curiosity-gap markers directly in the original headline text.
- **📊 Multi-Dimensional Trust Breakdown**: Deconstructs headlines across Sensationalism Index, Curiosity Gap Risk, and Urgency / Panic levels.
- **✍️ AI Journalistic Rewriter**: Automatically synthesizes neutral, objective headline alternatives with a 1-click test button.
- **⚖️ A/B Comparison Studio**: Head-to-head testing environment to compare two headline drafts side-by-side with delta score analytics.
- **🗄️ Deduplicated Scan History**: Local SQLite storage (`history.db`) with case-insensitive upserts, search filtering, and deletion.

---

## 🛠️ Tech Stack

- **Frontend**: React 18 (Vite), Tailwind CSS, Lucide Icons, Canvas Confetti
- **Backend API**: FastAPI (Python), Uvicorn, Pydantic
- **Machine Learning**: scikit-learn (TF-IDF Vectorizer + Multinomial Naive Bayes), Joblib
- **Database**: SQLite3

---

## 🚀 Quickstart (Run Locally)

### 1. 1-Click Launch (Windows)
Double-click `start_app.bat` to launch both the backend and frontend, and open Google Chrome automatically to `http://localhost:5173`.

### 2. Manual Setup

#### Backend:
```bash
cd backend
pip install -r requirements.txt
python train_model.py
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

#### Frontend:
```bash
cd client
npm install
npm run dev
```

Visit **http://localhost:5173** in your browser.

---

## 📖 API Documentation

FastAPI provides an interactive OpenAPI / Swagger documentation interface at:
- **`http://localhost:8000/docs`**

---

## 📄 License
MIT License
