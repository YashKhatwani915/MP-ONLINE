# MP Online AI/ML Portfolio & Capstone Repository

An end-to-end suite of Artificial Intelligence, Machine Learning, Deep Learning, and real-time data applications.

---

## 📌 Repository Overview

This repository contains 7 production-grade AI/ML applications developed for real-world computer vision, natural language processing, predictive modeling, and web deployment.

---

## 📁 Projects & Architecture

| # | Project Name | Description | Key Technologies |
|---|---|---|---|
| **1** | **FinPulse AI (Capstone)** | Real-time stock market dashboard with live Yahoo Finance data, interactive Chart.js price charts, AI-powered market analyst chat, auto-refreshing watchlist, and movers panel | FastAPI, Groq LLaMA-3.3-70B, yfinance, Chart.js, Glassmorphic Dark UI |
| **2** | **End-to-End Render Deployment** | Car Valuation regression system with interactive unit conversions, gradient boosting, and live prediction range | Flask, Scikit-Learn, HTML5, Modern Dark CSS |
| **3** | **Adult Census Income Classification** | Predictive model classifying income (>$50K) from census demographic data | Scikit-Learn, Pandas, Seaborn |
| **4** | **Cancer Detection using MRI Images** | Multi-Instance Learning (MIL) pipeline for cancer tissue detection in MRI scans | PyTorch, ResNet, Computer Vision |
| **5** | **CIFAR-10 Image Classification** | Convolutional Neural Network (CNN) multi-class image recognition system | TensorFlow 2.x, Keras, CNN |
| **6** | **Wild Life Face Recognition** | LFW benchmark face identification system using deep CNN architectures | OpenCV, YOLOv8, PyTorch |
| **7** | **Movie Recommendation System** | Hybrid recommendation engine using collaborative and content-based filtering | Django, SQLite, Python |

---

## 🎨 Theme & UI Enhancements

All web applications in this repository feature upgraded, high-end themes:
- **Futuristic Glassmorphic Dark UI**: Deep navy ambient glow, glass blur cards, and neon accent highlights (green `#38d9a9`, blue `#4dabf7`, gold `#ffd43b`).
- **Interactive Watchlist & Chart Panels**: FinPulse AI includes live ticker cards, Chart.js price history charts, AI analyst chips, and a top movers panel.
- **Responsive Layouts & Typography**: Styled with modern Google Fonts (`Outfit` & `Inter`), live clock, and auto-refresh countdown.

---

## 🚀 Step-by-Step Deployment Guide

### Option 1: Deploying FinPulse AI on Render.com (Backend Web Service)

1. **Push Code to GitHub**: Ensure the `MP-ONLINE` folder is committed to a GitHub repository.
2. **Log into Render**: Go to [Render Dashboard](https://dashboard.render.com/) and click **New +** $\rightarrow$ **Web Service**.
3. **Connect Repository**: Select your repository.
4. **Configure Settings**:
   - **Root Directory**: `FinPulse AI (Capstone Project) - Render`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. **Environment Variables** (optional — for AI Analyst):
   - Add Key: `GROQ_API_KEY` | Value: `<your_groq_api_key>`
6. **Deploy**: Click **Create Web Service**. Your app will be live at `https://your-app.onrender.com`.

---

### Option 2: Deploying FinPulse AI Frontend on Vercel

1. Log into [Vercel](https://vercel.com/) and click **Add New** $\rightarrow$ **Project**.
2. Select your repository.
3. Set **Root Directory** to `FinPulse AI (Capstone Project) - Render/public`.
4. In `public/config.js`, set your deployed Render backend URL:
   ```javascript
   const API_BASE_URL = "https://your-app.onrender.com";
   ```
5. Click **Deploy**. Your frontend UI will be live instantly with global CDN caching.
   - Live Demo: [FinPulse AI Frontend](https://public-theta-eight-16.vercel.app)

---

### Option 3: Deploying using Docker Container

1. Navigate to the FinPulse AI project folder:
   ```bash
   cd "FinPulse AI (Capstone Project) - Render"
   ```
2. Build and run the containerized application:
   ```bash
   docker-compose up --build
   ```
3. Open `http://localhost:8000` in your web browser.

---

### Option 4: Local Development Setup

1. **Clone & Navigate**:
   ```bash
   git clone <repository_url> MP-ONLINE
   cd MP-ONLINE
   ```
2. **Set Up Python Virtual Environment**:
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. **Run FinPulse AI Backend & UI**:
   ```bash
   cd "FinPulse AI (Capstone Project) - Render"
   pip install -r requirements.txt
   export GROQ_API_KEY="your_groq_api_key"
   python main.py
   ```
4. **Run End-to-End Car Valuation App**:
   ```bash
   cd "../End to End Render Deployment Project"
   pip install -r requirements.txt
   python app.py
   ```

---

## ⚙️ Tech Stack & Badges

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![TensorFlow](https://img.shields.io/badge/TensorFlow-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)
![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Render](https://img.shields.io/badge/Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

---

## 📄 License & Anonymity

This portfolio repository is open-source and maintained for educational and commercial demonstration purposes. All personal identifiers have been anonymized.
