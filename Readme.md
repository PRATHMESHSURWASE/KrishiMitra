<p align="center">
  <strong>🌱 KrishiMitra</strong><br>
  <em>Smarter Farming. Stronger Communities. Better Futures.</em>
</p>

<p align="center">
  A Gemini-powered multilingual agricultural platform built to empower Indian farmers through AI-driven insights, accessible farming guidance, and community collaboration.
</p>

<p align="center">
  <a href="https://krishimitra-nu-one.vercel.app/">Live Demo</a>
</p>

---

## 📌 About the Project

Agriculture is the backbone of India, yet millions of farmers face challenges such as crop diseases, limited access to reliable agricultural information, fluctuating mandi prices, and difficulty identifying profitable markets.

**KrishiMitra** aims to bridge this gap by bringing intelligent agricultural assistance and community support into one accessible platform.

Powered by Google's Gemini AI, KrishiMitra helps farmers identify potential crop diseases, receive farming guidance in regional languages, compare agricultural market prices, estimate profits, and connect with other farmers.

Our vision is to make AI-powered agricultural knowledge accessible to every farmer, regardless of language or technical experience.

live link: https://krishimitra-nu-one.vercel.app/

## 🎥 Application Screenshots

The screenshots below show the current KrishiMitra interface. Images are stored in `docs/screenshots/` and displayed at a consistent width for easier viewing.

### 1. Farmer Dashboard
<p align="center">
  <img src="docs/screenshots/01-dashboard.webp" width="100%" alt="KrishiMitra farmer dashboard">
</p>

### 2. AI Mandi & Profit Optimizer
<p align="center">
  <img src="docs/screenshots/02-profit-optimizer.webp" width="100%" alt="AI mandi and profit optimizer form">
</p>

### 3. AI Crop Recommendation
<p align="center">
  <img src="docs/screenshots/03-crop-advisor.webp" width="100%" alt="AI crop recommendation engine">
</p>

### 4. Weather & Agromet Intelligence
<p align="center">
  <img src="docs/screenshots/04-weather-intelligence.webp" width="100%" alt="Weather forecast and agromet intelligence">
</p>

### 5. AI Crop Disease Detection
<p align="center">
  <img src="docs/screenshots/05-crop-doctor.webp" width="100%" alt="AI crop disease detection interface">
</p>

### 6. Agricultural Expense & Profit Tracker
<p align="center">
  <img src="docs/screenshots/06-expense-tracker.webp" width="100%" alt="Agricultural expense and profit tracker">
</p>

### 7. Government Schemes & Verified News
<p align="center">
  <img src="docs/screenshots/07-government-schemes.webp" width="100%" alt="Government agricultural schemes and verified news">
</p>

## 🎯 Problem Statement

Indian farmers often struggle with:

- Identifying crop diseases at an early stage.
- Finding reliable agricultural advice and solutions.
- Accessing agricultural information in their preferred language.
- Comparing mandi prices across different markets.
- Understanding transportation expenses and actual selling profits.
- Connecting with other farmers to share experiences and knowledge.

These challenges can lead to financial losses and make informed farming decisions difficult.

## 💡 Our Solution

KrishiMitra provides an integrated agricultural assistance platform that combines AI intelligence, market insights, and community-driven support.

Instead of relying on multiple disconnected sources, farmers can access essential farming tools through a single, user-friendly application.

## 🚀 Key Features

### 1. 🔬 AI Crop Doctor
- Upload a photograph of an affected crop or leaf.
- Uses Gemini's multimodal capabilities to analyze the image.
- Identifies possible crop diseases and visible symptoms.
- Provides suggested preventive measures and treatment guidance.
- Helps farmers understand the results in simple language.

### 2. 🌐 Multilingual AI Farmer Assistant
- Interact with an AI agricultural assistant.
- Ask farming-related questions in supported regional languages.
- Receive simple, contextual, and understandable responses.
- Get assistance with crop cultivation, fertilizers, irrigation, and common agricultural problems.

### 3. 📊 Smart Mandi Intelligence
- Compare agricultural commodity prices across different markets.
- Access available minimum, maximum, and modal price information.
- Understand market price differences.
- Make more informed decisions about where to sell agricultural produce.

### 4. 💰 AI-Powered Profit Optimizer
- Compare potential earnings across different mandis.
- Enter crop quantity and selling price.
- Include transportation and other selling expenses.
- Calculate estimated gross revenue and net profit.
- Identify potentially more profitable markets.

### 5. 🌱 AI Crop Recommendation
- Provide location, season, soil, water availability, and weather-related inputs.
- Generate crop recommendations ranked by agronomic suitability and expected profitability.
- Use the recommendations as decision support, alongside local agricultural expertise.

### 6. 🌦️ Weather & Agromet Intelligence
- View location-specific weather information and forecasts.
- Access available severe-weather warnings.
- Receive spraying and irrigation advisories.

### 7. 🧾 Agricultural Expense & Profit Tracker
- Record cultivation expenses and crop-sale revenue.
- Track categories such as seeds, fertilizers, labour, irrigation, equipment, and transport.
- View estimated cultivation costs, revenue, and net farm profit.

### 8. 🏛️ Government Schemes & Verified News
- Explore central and state agricultural support schemes.
- Review scheme benefits and eligibility criteria.
- Access official application portal links where available.
- Verify eligibility and application requirements on the official portal.

### 9. 👨‍🌾 Farmer Community
- Create and share farming-related posts.
- Discuss crop diseases and agricultural challenges.
- Share experiences and practical knowledge.
- Connect with other farmers.
- Encourage collaborative problem-solving within the farming community.

## 🧠 Powered by Google Gemini

Google Gemini is at the core of KrishiMitra.

We use Gemini's capabilities for:

- **Multimodal AI:** Understanding uploaded crop images.
- **Natural Language Processing:** Understanding agriculture-related questions.
- **Multilingual Assistance:** Communicating with farmers in supported regional languages.
- **Contextual Responses:** Providing relevant farming guidance based on user queries.

Financial calculations are handled through application logic to ensure consistent and transparent results.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend development |
| TypeScript | Type safety |
| Tailwind CSS | Responsive UI styling |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Google Gemini API | AI and multimodal capabilities |
| Google Cloud Run | Application deployment |

*The final stack may vary depending on the implemented version.*

## 🏗️ Project Architecture

```text
                 ┌──────────────────────┐
                 │        Farmer        │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │    React Frontend    │
                 │    User Interface   │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │  Node.js + Express   │
                 │     Backend APIs     │
                 └──────┬───────────────┘
                        │
             ┌──────────┼───────────┐
             ▼          ▼           ▼
       ┌──────────┐ ┌─────────┐ ┌──────────┐
       │ Gemini   │ │ MongoDB │ │ Mandi &  │
       │ AI API   │ │Database │ │ Market   │
       └──────────┘ └─────────┘ │ Data     │
                                └──────────┘
```

## 🌍 Social Impact

KrishiMitra focuses on making agricultural technology more accessible and useful for farming communities.

Our expected impact includes:

- Improving access to agricultural knowledge.
- Helping farmers identify potential crop problems.
- Reducing language barriers through multilingual AI.
- Supporting informed market and selling decisions.
- Encouraging knowledge-sharing among farming communities.
- Promoting the use of AI for real-world agricultural challenges.

## 🔮 Future Scope

We aim to expand KrishiMitra with additional capabilities:

- Weather forecasts and crop-specific alerts.
- Soil health analysis and fertilizer recommendations.
- Government agricultural schemes and subsidy information.
- Crop calendars and farming reminders.
- ISRO Bhuvan-based land and water intelligence.
- Voice-based agricultural assistance.
- Offline and low-connectivity support.
- Advanced satellite-based crop monitoring.

## ⚙️ Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- MongoDB or MongoDB Atlas account
- Google Gemini API key

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/PRATHMESHSURWASE/KrishiMitra.git
```

**2. Navigate to the project directory**

```bash
cd KrishiMitra
```

**3. Install dependencies**

```bash
npm install
```

If the frontend and backend have separate directories, install their dependencies separately.

**4. Configure environment variables**

Create the required `.env` file(s) and configure the credentials used by your application. For example:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
```

Use the variable names expected by your backend and AI service configuration. Never commit `.env` files or expose API keys publicly.

**5. Start the application**

Use the appropriate development command defined in your project's `package.json`. For example:

```bash
npm run dev
```

## 🏆 Hackathon

- **Event:** GDG Pune – Build with Gemini: Pune Metro Edition 2026
- **Category:** Civic and Community Tools
- **Project:** KrishiMitra – AI-Powered Farming Companion

Our goal is to demonstrate how generative AI can address real-world agricultural challenges, improve digital accessibility, and empower India's farming communities.

## 👥 Team

**Team Name:** Team ApexGp

**Team Members:**
- Prathmesh Surwase
- Pranay Upalkar
- Rohan Dasari
- Yash Gajwani

## 📜 Disclaimer

KrishiMitra provides AI-generated agricultural information for assistance and educational purposes. Crop disease predictions and treatment suggestions should be verified with qualified agricultural experts before taking action. Market prices and profit estimates depend on the availability, accuracy, and freshness of source data. Actual results may vary. Government scheme information should always be checked on the relevant official portal.

---

<p align="center">
  <strong>🌱 KrishiMitra</strong><br>
  Empowering Farmers Through Artificial Intelligence.
</p>

