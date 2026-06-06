# 🌍 AI-Powered Disaster Alert & Management System

An intelligent, real-time **Disaster Alert & Management System** that uses **AI (Gemini)**, **News APIs**, **RSS feeds**, and **Weather data** to automatically detect disasters and display live alerts on an interactive map.

This system helps authorities, responders, and citizens stay informed during emergencies through **real-time alerts, visualization, and AI-driven analysis**.

---

## 📌 Problem Statement

Natural disasters such as floods, earthquakes, fires, cyclones, and landslides cause massive loss of life and property every year.  
Existing alert systems often suffer from:

- Delayed notifications  
- Manual monitoring of news  
- Lack of AI-based understanding  
- No unified real-time visualization  

There is a need for a **centralized, automated, AI-powered disaster monitoring and alert system**.

---

## 🎯 Objectives

- Detect disasters in real time from multiple data sources  
- Use **AI (Gemini)** to understand news context and severity  
- Automatically generate disaster alerts  
- Display alerts live on an interactive map  
- Support SOS and emergency reporting  
- Provide a presentable, scalable disaster management platform  

---

## 🚀 Features

- 🧠 **AI-powered disaster detection** using Gemini API  
- 📰 **NewsAPI & RSS feed ingestion** (NDTV, India Today, TOI)  
- 🗺 **Interactive live map** using Leaflet.js  
- 🔴 **Real-time alerts** via Socket.io  
- 🌦 Weather-based alert visualization  
- 🚨 SOS alert handling  
- 💬 Built-in **chatbot assistant**  
- 🔐 Secure internal ingestion using secret key  
- 🗄 MongoDB database for alert storage  

---

## 🏗 System Architecture

Data Sources (NewsAPI, RSS, Weather)
↓
AI Classifier (Gemini)
↓
Ingestion Engine
↓
Backend API
↓
MongoDB Atlas
↓
Socket.io (Real-time)
↓
Frontend (Leaflet Map)


---

## 🧠 Methodology

1. **Data Collection**
   - Fetches live news headlines from NewsAPI
   - Reads RSS feeds from major Indian news portals

2. **AI Analysis**
   - Gemini AI analyzes headlines & descriptions
   - Detects:
     - Disaster Type
     - Severity
     - Location
     - Summary

3. **Alert Generation**
   - AI-generated alerts are sent securely to backend
   - Alerts stored in MongoDB

4. **Visualization**
   - Alerts appear instantly on map with markers
   - Popup shows full alert details

5. **Real-Time Updates**
   - Socket.io pushes alerts live without page refresh

---

## 🛠 Tech Stack

### Frontend
- HTML, CSS, JavaScript
- Leaflet.js (maps)
- Socket.io-client

### Backend
- Node.js
- Express.js
- Socket.io
- MongoDB Atlas
- Mongoose

### AI & APIs
- **Gemini AI API**
- NewsAPI
- RSS Feeds
- OpenWeather API (optional)

---

## 📂 Project Structure

MINIPROJECT/
│
├── disaster-alert-system/ # Backend
│ ├── controllers/
│ ├── ingestors/
│ ├── models/
│ ├── routes/
│ ├── middleware/
│ ├── server.js
│ └── .env
│
├── frontend/ # Frontend
│ ├── dashboard.html
│ ├── style.css
│ └── script.js
│
├── .gitignore
└── README.md

# Create a .env file inside disaster-alert-system:

PORT=5000
MONGO_URI=your_mongodb_uri
NEWS_API_KEY=your_newsapi_key
GEMINI_API_KEY=your_gemini_api_key
INTERNAL_SECRET=AutoKey12345
INGEST_INTERVAL=60000
RSS_INTERVAL=90000

▶️ Running the Project
Start Backend
npm run dev

Start AI Ingestion Engine
cd ingestors
node ingestRunner.js

Open Frontend

Open frontend/dashboard.html in browser.