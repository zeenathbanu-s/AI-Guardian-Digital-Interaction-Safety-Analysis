# 🛡️ AI Guardian — Digital Interaction Safety Analysis

> AI-powered multilingual platform for real-time digital interaction safety analysis — detects toxicity, analyzes sentiment, and moderates content across 10 Indian and global languages.

---

## 🚀 Quick Start

```bash
# Terminal 1 — Backend
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver

# Terminal 2 — Frontend
cd frontend
npm install
npm start
```

Or just double-click **`RUN_APPLICATION.bat`** on Windows.

---

## 🔗 Access Links (once running)

| What | URL | Description |
|------|-----|-------------|
| 🌐 **Main App** | http://localhost:3000 | Full React frontend |
| 📱 **Social Feed** | http://localhost:3000/social-feed | Posts, comments, AI analysis |
| 📊 **Analytics** | http://localhost:3000/analytics | Charts and KPI dashboard |
| 🔍 **Analyze** | http://localhost:3000/analyze | Single comment analyzer |
| 📦 **Bulk Analysis** | http://localhost:3000/bulk-analysis | CSV upload analyzer |
| 📜 **History** | http://localhost:3000/history | Past analysis records |
| ⚙️ **Backend API** | http://localhost:8000 | API root (JSON) |
| 🔧 **Django Admin** | http://localhost:8000/admin/ | Database admin panel |

---

## 🧪 Test the Project (Live API Tests)

Run this to test all endpoints at once:

```bash
cd backend
python test_endpoints.py
```

**Expected output (all 200/201):**
```
[200] GET  /api/posts/              posts in DB = 20
[201] POST /api/posts/              created id=22  risk_level=safe
[200] GET  /api/comments/22/        comments = 0
[201] POST /api/comments/create/    sentiment=positive  risk=0   action=allow
[201] POST /api/comments/create/    sentiment=negative  risk=55  action=warn
[201] POST /api/comments/create/    sentiment=negative  risk=100 action=block
[201] POST /api/comments/create/    sentiment=positive  risk=0   lang=['hindi']
[200] POST /api/analyze-comment/    sentiment=positive  risk=0
[200] GET  /api/analytics/          total_comments=194
[200] GET  /api/history/            records=50
```

### Manual Browser Tests

Open these URLs directly in your browser to test the API:

```
GET  http://localhost:8000/api/posts/
GET  http://localhost:8000/api/comments/1/
GET  http://localhost:8000/api/analytics/
GET  http://localhost:8000/api/history/
```

### Test with curl

```bash
# Get all posts
curl http://localhost:8000/api/posts/

# Create a post
curl -X POST http://localhost:8000/api/posts/ \
  -H "Content-Type: application/json" \
  -d "{\"content\": \"Hello World!\", \"username\": \"testuser\", \"preferred_language\": \"auto\"}"

# Add a comment (replace 1 with actual post id)
curl -X POST http://localhost:8000/api/comments/create/ \
  -H "Content-Type: application/json" \
  -d "{\"post_id\": 1, \"text\": \"Great post!\", \"username\": \"testuser\", \"preferred_language\": \"auto\"}"

# Analyze a single comment
curl -X POST http://localhost:8000/api/analyze-comment/ \
  -H "Content-Type: application/json" \
  -d "{\"text\": \"This is amazing!\"}"

# Get analytics
curl http://localhost:8000/api/analytics/
```

### Test Multilingual Comments

```bash
# Hindi
curl -X POST http://localhost:8000/api/comments/create/ \
  -H "Content-Type: application/json" \
  -d "{\"post_id\": 1, \"text\": \"यह बहुत अच्छा है!\", \"username\": \"hindi_user\", \"preferred_language\": \"hindi\"}"

# Kannada
curl -X POST http://localhost:8000/api/comments/create/ \
  -H "Content-Type: application/json" \
  -d "{\"post_id\": 1, \"text\": \"ಇದು ತುಂಬಾ ಒಳ್ಳೆಯದು!\", \"username\": \"kannada_user\", \"preferred_language\": \"kannada\"}"

# Tamil
curl -X POST http://localhost:8000/api/comments/create/ \
  -H "Content-Type: application/json" \
  -d "{\"post_id\": 1, \"text\": \"இது மிகவும் நல்லது!\", \"username\": \"tamil_user\", \"preferred_language\": \"tamil\"}"
```

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────┐
│           USER (Browser)                    │
│         localhost:3000                      │
│                                             │
│  Social Feed · Analytics · Analyze · History│
└──────────────────┬──────────────────────────┘
                   │  REST API (HTTP/JSON)
                   ▼
┌─────────────────────────────────────────────┐
│           BACKEND (Django)                  │
│         localhost:8000                      │
│                                             │
│  /api/posts/    → Create / List / Delete    │
│  /api/comments/ → Create / List / Delete    │
│  /api/analyze-comment/ → Single analysis   │
│  /api/analytics/       → Dashboard stats   │
└──────────────────┬──────────────────────────┘
                   │  Calls AI Engine
                   ▼
┌─────────────────────────────────────────────┐
│           AI ENGINE (Python)                │
│                                             │
│  1. Detect Language  (EN/HI/KN/TA/TE/BN…)  │
│  2. Scan Toxicity    (keywords per lang)    │
│  3. Score Sentiment  (positive/neutral/neg) │
│  4. Calculate Risk   (0 – 100)              │
│  5. Decide Action    (ALLOW / WARN / BLOCK) │
│  6. Suggest Reply    (in detected language) │
└──────────────────┬──────────────────────────┘
                   │  Save results
                   ▼
┌─────────────────────────────────────────────┐
│           DATABASE (SQLite)                 │
│                                             │
│  Post · Comment · PostAnalysis              │
│  CommentAnalysis · UserModerationStats      │
└─────────────────────────────────────────────┘
```

> **To regenerate this diagram** paste this prompt into any AI (ChatGPT, Claude, Kiro):
> ```
> Generate a simple ASCII architecture diagram for this project:
> - React.js frontend (localhost:3000) with pages: Social Feed, Analytics, Analyze, History
> - Django REST backend (localhost:8000) with endpoints: /api/posts/, /api/comments/, /api/analyze-comment/, /api/analytics/
> - Custom Python AI engine that does: language detection (9 Indian languages), toxicity scanning, sentiment analysis, risk scoring (0-100), action decision (ALLOW/WARN/BLOCK), reply suggestion
> - SQLite database storing: Post, Comment, PostAnalysis, CommentAnalysis
> Keep it simple, 3-4 boxes with arrows, no more than 40 chars wide per box.
> ```

---

## 📁 Project Structure

```
AISocialGuard/
│
├── RUN_APPLICATION.bat          ← Windows quick-start script
├── README.md                    ← This file
│
├── backend/                     ← Django REST API
│   ├── core/
│   │   ├── settings.py          ← Django config, DB, CORS
│   │   └── urls.py              ← Root URL routing
│   │
│   ├── posts/                   ← Post management
│   │   ├── models.py            ← Post model (content, media, safety)
│   │   └── views.py             ← GET/POST/DELETE endpoints
│   │
│   ├── comments/                ← Comment management
│   │   ├── models.py            ← Comment model (text, sentiment, action)
│   │   └── views.py             ← GET/POST/DELETE + AI trigger
│   │
│   ├── analysis/                ← AI engine
│   │   ├── enhanced_ai_analyzer.py   ← Main analyzer (post + comment)
│   │   ├── multilingual_analyzer.py  ← 9-language NLP engine
│   │   ├── models.py            ← PostAnalysis, CommentAnalysis
│   │   └── views.py             ← Analyze, analytics, history, bulk
│   │
│   ├── feed/                    ← User stats & feed models
│   ├── manage.py
│   └── requirements.txt
│
└── frontend/                    ← React.js SPA
    └── src/
        ├── App.js               ← Routes
        ├── pages/
        │   ├── SocialFeedPage.js     ← Main feed (login, stories, posts)
        │   ├── AnalyticsPage.js      ← Charts and KPIs
        │   ├── AnalyzePage.js        ← Single comment analyzer
        │   ├── BulkAnalysisPage.js   ← CSV bulk analysis
        │   ├── HistoryPage.js        ← Analysis history
        │   └── Dashboard.js          ← Overview dashboard
        └── components/
            ├── CommentModal.js       ← Full-screen comments + AI analysis
            ├── PostCard.js           ← Post display with AI scores
            ├── CreatePost.js         ← Post creation form
            ├── Header.js             ← Navigation
            └── ...
```

---

## 🤖 AI Analysis Flow

```
Comment Text
     │
     ▼
Detect Language ──► EN / HI / KN / TA / TE / BN / GU / MR / PU / ML
     │
     ▼
Scan Toxicity ──► hate_speech · harassment · violence · spam
     │
     ▼
Score Sentiment ──► positive / neutral / negative
     │
     ▼
Calculate Risk ──► 0 (safe) ────────────────► 100 (toxic)
     │
     ▼
Decide Action ──► < 40 → ✅ ALLOW
                  40–69 → ⚠️  WARN
                  ≥ 70  → 🚫 BLOCK
     │
     ▼
Generate Reply ──► Language-appropriate suggestion
```

---

## 🌍 Supported Languages

| Language   | Script      | Detection |
|------------|-------------|-----------|
| English    | Latin       | `[a-zA-Z]` |
| Hindi      | Devanagari  | `\u0900-\u097F` |
| Kannada    | Kannada     | `\u0C80-\u0CFF` |
| Tamil      | Tamil       | `\u0B80-\u0BFF` |
| Telugu     | Telugu      | `\u0C00-\u0C7F` |
| Bengali    | Bengali     | `\u0980-\u09FF` |
| Gujarati   | Gujarati    | `\u0A80-\u0AFF` |
| Marathi    | Devanagari  | `\u0900-\u097F` |
| Punjabi    | Gurmukhi    | `\u0A00-\u0A7F` |
| Malayalam  | Malayalam   | `\u0D00-\u0D7F` |

---

## 🔌 API Reference

All endpoints verified live. Base URL: `http://localhost:8000`

### Posts
| Method | Endpoint | Body / Params | Response |
|--------|----------|---------------|----------|
| `GET` | `/api/posts/` | `?filter=all\|safe\|risky\|images\|videos` | `{posts: [...], total_count}` |
| `POST` | `/api/posts/` | `{content, username, preferred_language, image?, video?}` | `{id, content, user, ai_analysis, ...}` |
| `DELETE` | `/api/posts/` | `{post_id, username}` | `{success: true}` |

### Comments
| Method | Endpoint | Body / Params | Response |
|--------|----------|---------------|----------|
| `GET` | `/api/comments/{post_id}/` | `?show_blocked=true\|false` | `{comments: [...], total_count, blocked_count}` |
| `POST` | `/api/comments/create/` | `{post_id, text, username, preferred_language}` | `{id, sentiment, risk_score, action, ai_explanation, multilingual_info, ...}` |
| `DELETE` | `/api/comments/{post_id}/` | `{comment_id, username}` | `{success: true}` |

### Analysis
| Method | Endpoint | Body | Response |
|--------|----------|------|----------|
| `POST` | `/api/analyze-comment/` | `{text}` | `{sentiment, toxicity, risk_score, action, reply_suggestion}` |
| `GET` | `/api/analytics/` | — | `{total_comments, toxicity_stats, sentiment_stats, trend_data}` |
| `GET` | `/api/history/` | — | `[{id, text, sentiment, risk_score, action, created_at}, ...]` |
| `POST` | `/api/bulk-analyze/` | `file: CSV` | `{total_processed, results: [...]}` |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Axios, Tailwind CSS |
| Backend | Django 4.2, Django REST Framework |
| Database | SQLite (dev) |
| AI Engine | Custom Python NLP (no external APIs) |
| Language Detection | Unicode regex patterns |
| Sentiment Analysis | Multilingual word-list scoring |
| Toxicity Detection | Category-weighted keyword matching |

---

## ⚡ Performance

- AI analysis: **~0.001s** (pure Python, no external API calls)
- API response: **~200ms** (Django dev server + SQLite)
- Language detection: **instant** (regex-based)
- Supports **unlimited comments** per post

---

## 🔒 Moderation Rules

| Risk Score | Action | Visibility |
|-----------|--------|------------|
| 0 – 39 | ✅ ALLOW | Fully visible |
| 40 – 69 | ⚠️ WARN | Visible with warning badge |
| 70 – 100 | 🚫 BLOCK | Hidden (blurred) |
