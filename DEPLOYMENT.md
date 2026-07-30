# 🚀 Complete Deployment Guide — MP-ONLINE Repository

Target Repository: [https://github.com/YashKhatwani915/MP-ONLINE](https://github.com/YashKhatwani915/MP-ONLINE)

This guide provides step-by-step instructions for pushing code to your GitHub repository and deploying all web applications and machine learning projects live.

---

## 📌 Phase 1: Pushing Code to Your GitHub Repository

Before deploying, push all local files and theme updates to your GitHub repository `https://github.com/YashKhatwani915/MP-ONLINE`.

Open terminal in the `MP-ONLINE` project folder and run:

```bash
# 1. Navigate to your project folder
cd /Users/yashkhatwani915/Downloads/MP-ONLINE

# 2. Update git remote origin to point to your repository
git remote set-url origin https://github.com/YashKhatwani915/MP-ONLINE.git

# 3. Stage all modified and new files
git add .

# 4. Commit changes
git commit -m "Upgrade web themes, RAG Chatbot UI/API, add deployment docs, and anonymize repo"

# 5. Push to GitHub (main branch)
git push -u origin main
```

---

## 🌐 Phase 2: Deploying Live Web Applications

---

### Project 1: RAG Chatbot — Capstone Project

The **RAG Chatbot** consists of a **FastAPI backend** connected to live NASA TAP database and a **Glassmorphic Frontend UI**.

#### A. Deploying Backend API on Render.com (Free Web Service)
1. Go to [Render Dashboard](https://dashboard.render.com/) and click **New +** $\rightarrow$ **Web Service**.
2. Connect your GitHub repository: `YashKhatwani915/MP-ONLINE`.
3. Configure the service:
   - **Name**: `rag-exoplanet-backend`
   - **Root Directory**: `Rag Chatbot (Capstone Project) - Render`
   - **Environment**: `Python 3`
   - **Region**: Select closest region (e.g., Singapore / Oregon)
   - **Branch**: `main`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Environment Variables:
   - Add Key: `GROQ_API_KEY` | Value: `<your_groq_api_key>`
5. Click **Create Web Service**. Render will deploy your API (e.g., `https://rag-exoplanet-backend.onrender.com`).

#### B. Deploying Frontend UI on Vercel
1. In your local project, open `Rag Chatbot (Capstone Project) - Render/public/config.js` and set your Render URL:
   ```javascript
   const API_BASE_URL = "https://rag-exoplanet-backend.onrender.com";
   ```
2. Commit and push `config.js` to GitHub:
   ```bash
   git add "Rag Chatbot (Capstone Project) - Render/public/config.js"
   git commit -m "Update API backend endpoint URL"
   git push origin main
   ```
3. Log into [Vercel](https://vercel.com/) $\rightarrow$ **Add New** $\rightarrow$ **Project**.
4. Select `YashKhatwani915/MP-ONLINE`.
5. Set **Root Directory** to `Rag Chatbot (Capstone Project) - Render/public`.
6. Click **Deploy**. Your UI is now live with instant global CDN speed!

#### C. Deploying via Docker (Alternative)
Run using Docker on any Linux VM or cloud server:
```bash
cd "Rag Chatbot (Capstone Project) - Render"
docker-compose up --build -d
```

---

### Project 2: Car Valuation Predictor (End to End Render Project)

A **Flask + Scikit-Learn** web application predicting car market resale value.

1. Go to [Render Dashboard](https://dashboard.render.com/) and click **New +** $\rightarrow$ **Web Service**.
2. Connect `YashKhatwani915/MP-ONLINE`.
3. Configure:
   - **Name**: `car-valuation-ai`
   - **Root Directory**: `End to End Render Deployment Project`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn app:app`
4. Click **Create Web Service**. Live URL: `https://car-valuation-ai.onrender.com`.

---

### Project 3: Movie Recommendation System

A **Django-powered** recommendation portal using collaborative & content filtering.

1. Create a **Web Service** on Render or Railway.
2. Configure:
   - **Root Directory**: `Movie Recommendation System/src`
   - **Build Command**: `pip install -r ../requirements.txt`
   - **Start Command**: `python manage.py migrate && gunicorn main.wsgi:application`

---

## 📊 Phase 3: Publishing Machine Learning & Deep Learning Projects

For non-web ML projects in this repository:
- **Adult Census Income Classification**: Upload `assignment.ipynb` to Google Colab or Kaggle.
- **CIFAR-10 Image Classification**: Run notebooks `tf2_cnn.ipynb` in Jupyter or Colab.
- **Cancer Detection (MRI)** & **Wildlife Face Recognition**: Deploy interactive demos on **HuggingFace Spaces** using Gradio (`pip install gradio`).

---

## 🛡️ Environment Variables Checklist

Ensure these variables are added to your deployment dashboards:

| Variable Name | App | Purpose | Where to get |
|---|---|---|---|
| `GROQ_API_KEY` | RAG Chatbot | LLaMA-3.3-70B Inference | [console.groq.com](https://console.groq.com/) |
| `PORT` | All Web Apps | Port binding | Set automatically by Render / Heroku |

---

## ✅ Deployment Summary Checklist

- [x] All personal names removed and anonymized
- [x] Code pushed to `https://github.com/YashKhatwani915/MP-ONLINE`
- [x] Render backend API deployed with `GROQ_API_KEY`
- [x] Vercel frontend UI connected with live API endpoint
- [x] Flask Car Value Estimator app deployed on Render
