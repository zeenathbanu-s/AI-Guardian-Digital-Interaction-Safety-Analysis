# 🛡️ AI Guardian — Digital Interaction Safety Analysis

> AI-powered multilingual platform for real-time digital interaction safety analysis.
> Detects toxicity, analyzes sentiment, moderates content across 10 languages,
> with JWT authentication, role-based access control, and advanced analytics.

---

## 🆕 What's New (Upgraded Features)

| # | Feature | Status |
|---|---------|--------|
| 1 | **JWT Authentication** — Register / Login / Secure API | ✅ Done |
| 2 | **Role-Based Access** — Admin vs User permissions | ✅ Done |
| 3 | **Language Distribution Chart** — Analytics dashboard | ✅ Done |
| 4 | **AI Auto-Reply** — Multilingual reply suggestions | ✅ Done |
| 5 | **Dark/Light Mode + Mobile Responsive UI** | ✅ Done |

---

## 🖥️ How to Run in VS Code (Step by Step)

### Prerequisites — Install These First

| Tool | Download | Check if installed |
|------|----------|--------------------|
| Python 3.8+ | https://python.org/downloads | `python --version` |
| Node.js 16+ | https://nodejs.org | `node --version` |
| VS Code | https://code.visualstudio.com | — |

---

### Step 1 — Open Project in VS Code

1. Open **VS Code**
2. Click **File → Open Folder**
3. Select the `AISocialGuard` folder
4. You will see the project files in the Explorer panel

---

### Step 2 — Open Two Terminals in VS Code

Press **`` Ctrl + ` ``** to open the terminal.

Click the **`+`** button (top right of terminal panel) to open a **second terminal**.

You need **Terminal 1** for backend and **Terminal 2** for frontend.

---

### Step 3 — Run Backend (Terminal 1)

Copy and paste these commands one by one:

```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

✅ You should see:
```
Starting development server at http://127.0.0.1:8000/
```

> **If you get an error about `accounts` module** — make sure you are inside the `backend` folder.

---

### Step 4 — Run Frontend (Terminal 2)

In the **second terminal**, copy and paste:

```bash
cd frontend
npm install
npm start
```

✅ You should see:
```
Compiled successfully!
Local: http://localhost:3000
```

> **If port 3000 is busy** — type `Y` when asked to use another port.

---

### Step 5 — Open the App

Open your browser and go to:

```
http://localhost:3000
```

You will be redirected to the **Login page** automatically.

---

## 🔑 First Time Setup — Create Your Account

1. Go to **http://localhost:3000/auth**
2. Click **Register** tab
3. Fill in:
   - Username: `admin` (or any name)
   - Password: `admin123` (min 6 chars)
   - Role: **Admin** (to access all features)
4. Click **Create Account**
5. You are logged in automatically

> Create a second account with **User** role to test role-based access.

---

## 🔗 All Access Links

| Page | URL | Who can access |
|------|-----|----------------|
| 🌐 Main App | http://localhost:3000 | Everyone (redirects to login) |
| 🔑 Login / Register | http://localhost:3000/auth | Everyone |
| 🏠 Dashboard | http://localhost:3000/ | All logged-in users |
| 📱 Social Feed | http://localhost:3000/social-feed | All logged-in users |
| 🔍 Analyze | http://localhost:3000/analyze | All logged-in users |
| 📊 Analytics | http://localhost:3000/analytics | **Admin only** |
| 📦 Bulk Analysis | http://localhost:3000/bulk-analysis | All logged-in users |
| 📜 History | http://localhost:3000/history | All logged-in users |
| ⚙️ Settings | http://localhost:3000/settings | All logged-in users |
| 🔧 Django Admin | http://localhost:8000/admin/ | Django superuser |
| ⚙️ API Root | http://localhost:8000 | Everyone |

---

## 🧪 Test All Features

Run this to verify everything works:

```bash
cd backend
python test_upgrade.py
```

Expected output:
```
1. AUTHENTICATION (JWT)
   [201] Register Admin  → user=test_admin role=admin
   [201] Register User   → user=test_user  role=user
   [200] Login           → token=eyJhbGci...

2. ROLE-BASED ACCESS CONTROL
   [200] Admin → GET /api/auth/users/   total_users=43  ✅
   [403] User  → GET /api/auth/users/   error=Admin access required.  ✅
   [200] User  → GET /api/auth/profile/ role=user  ✅
   [200] No token → GET /api/posts/     posts=20   ✅ Public endpoints work

3. ADVANCED ANALYTICS — Language Distribution
   [200] language_stats={'english': 20, 'hindi': 2, 'kannada': 1}

4. AI ENHANCEMENT — Auto-Reply Suggestions
   [200] positive  → sentiment=positive  reply="Thank you for your positive..."
   [200] negative  → sentiment=negative  reply="Let's keep our conversation..."
   [200] hindi     → sentiment=positive  reply="हमारे समुदाय में आपके सकारात्मक..."
   [200] kannada   → sentiment=positive  reply="ನಮ್ಮ ಸಮುದಾಯಕ್ಕೆ ನಿಮ್ಮ ಧನಾತ್ಮಕ..."

5. UI IMPROVEMENTS
   ✅ Dark/Light mode toggle
   ✅ Mobile responsive sidebar
   ✅ Role badges (Admin=purple, User=blue)
   ✅ Protected routes
   ✅ Login/Register page

ALL 5 FEATURES VERIFIED ✅
```

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────┐
│           USER (Browser)                    │
│         localhost:3000                      │
│                                             │
│  /auth → Login/Register                     │
│  /     → Dashboard (protected)             │
│  /social-feed → Posts & Comments           │
│  /analytics   → Admin only                 │
└──────────────────┬──────────────────────────┘
                   │  REST API + JWT Bearer Token
                   ▼
┌─────────────────────────────────────────────┐
│           BACKEND (Django)                  │
│         localhost:8000                      │
│                                             │
│  /api/auth/register/  → Create account     │
│  /api/auth/login/     → Get JWT token      │
│  /api/auth/profile/   → User info          │
│  /api/auth/users/     → Admin only         │
│  /api/posts/          → CRUD posts         │
│  /api/comments/       → CRUD comments      │
│  /api/analyze-comment/→ Single analysis    │
│  /api/analytics/      → Dashboard stats    │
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
│  User · UserProfile (role: admin/user)      │
│  Post · Comment · PostAnalysis              │
│  CommentAnalysis · UserModerationStats      │
└─────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
AISocialGuard/
│
├── RUN_APPLICATION.bat          ← Windows quick-start (double-click)
├── README.md                    ← This file
├── sample_comments.csv          ← 99 test comments for bulk analysis
│
├── backend/                     ← Django REST API
│   ├── accounts/                ← NEW: Authentication & roles
│   │   ├── models.py            ← UserProfile (role: admin/user)
│   │   ├── views.py             ← register, login, profile, users
│   │   ├── serializers.py       ← RegisterSerializer
│   │   └── urls.py              ← /api/auth/ endpoints
│   │
│   ├── core/
│   │   ├── settings.py          ← Django config + JWT settings
│   │   └── urls.py              ← Root URL routing
│   │
│   ├── posts/                   ← Post management
│   ├── comments/                ← Comment management
│   ├── analysis/                ← AI engine
│   │   ├── enhanced_ai_analyzer.py   ← Main analyzer
│   │   ├── multilingual_analyzer.py  ← 10-language NLP
│   │   └── views.py             ← Analytics with language_stats
│   │
│   ├── feed/                    ← User stats
│   ├── test_endpoints.py        ← Test all API endpoints
│   ├── test_upgrade.py          ← Test all 5 upgrade features
│   ├── manage.py
│   └── requirements.txt
│
└── frontend/                    ← React.js SPA
    └── src/
        ├── context/
        │   ├── AuthContext.js   ← NEW: JWT auth state
        │   └── ThemeContext.js  ← NEW: Dark/light mode
        ├── pages/
        │   ├── AuthPage.js      ← NEW: Login + Register UI
        │   ├── SocialFeedPage.js
        │   ├── AnalyticsPage.js ← UPDATED: Language chart
        │   └── ...
        ├── components/
        │   ├── Header.js        ← UPDATED: User info + dark mode
        │   ├── Sidebar.js       ← UPDATED: Role-based nav + mobile
        │   ├── CommentModal.js  ← Full-screen AI analysis
        │   ├── PostCard.js
        │   └── ...
        └── App.js               ← UPDATED: Auth routing + protected routes
```

---

## 🔐 Authentication Flow

```
User visits app
      │
      ▼
Not logged in? → Redirect to /auth
      │
      ▼
Register or Login
      │
      ▼
JWT token stored in localStorage
      │
      ▼
Token sent with every API request (Authorization: Bearer <token>)
      │
      ├── role = admin → Full access (analytics, user management)
      └── role = user  → Post, comment, view feed only
```

---

## 🌍 Supported Languages

| Language | Script | Flag |
|----------|--------|------|
| English | Latin | 🇺🇸 |
| Hindi | Devanagari | 🇮🇳 |
| Kannada | Kannada | 🇮🇳 |
| Tamil | Tamil | 🇮🇳 |
| Telugu | Telugu | 🇮🇳 |
| Bengali | Bengali | 🇧🇩 |
| Gujarati | Gujarati | 🇮🇳 |
| Marathi | Devanagari | 🇮🇳 |
| Punjabi | Gurmukhi | 🇮🇳 |
| Malayalam | Malayalam | 🇮🇳 |

---

## 🔌 API Reference

Base URL: `http://localhost:8000`

### Authentication (NEW)
| Method | Endpoint | Body | Auth Required |
|--------|----------|------|---------------|
| `POST` | `/api/auth/register/` | `{username, email, password, password2, role}` | No |
| `POST` | `/api/auth/login/` | `{username, password}` | No |
| `GET` | `/api/auth/profile/` | — | Yes (any user) |
| `GET` | `/api/auth/users/` | — | Yes (admin only) |

### Posts
| Method | Endpoint | Auth Required |
|--------|----------|---------------|
| `GET` | `/api/posts/` | No |
| `POST` | `/api/posts/` | No (username in body) |
| `DELETE` | `/api/posts/` | No (username in body) |

### Comments
| Method | Endpoint | Auth Required |
|--------|----------|---------------|
| `GET` | `/api/comments/{post_id}/` | No |
| `POST` | `/api/comments/create/` | No (username in body) |
| `DELETE` | `/api/comments/{post_id}/` | No (username in body) |

### Analysis
| Method | Endpoint | Auth Required |
|--------|----------|---------------|
| `POST` | `/api/analyze-comment/` | No |
| `GET` | `/api/analytics/` | No |
| `GET` | `/api/history/` | No |
| `POST` | `/api/bulk-analyze/` | No |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Axios, Tailwind CSS, Chart.js |
| Backend | Django 4.2, Django REST Framework |
| Authentication | JWT (djangorestframework-simplejwt) |
| Database | SQLite (dev) |
| AI Engine | Custom Python NLP (no external APIs) |
| Language Detection | Unicode regex patterns |

---

## 🔒 Moderation Rules

| Risk Score | Action | Visibility |
|-----------|--------|------------|
| 0 – 39 | ✅ ALLOW | Fully visible |
| 40 – 69 | ⚠️ WARN | Visible with warning badge |
| 70 – 100 | 🚫 BLOCK | Hidden (blurred) |

---

## ❗ Common Errors & Fixes

### Error: `No module named 'accounts'`
```bash
# Make sure you are in the backend folder
cd backend
python manage.py runserver
```

### Error: `Port 3000 already in use`
```bash
# Type Y when prompted, or kill the process
# Windows:
netstat -ano | findstr :3000
taskkill /F /PID <PID_NUMBER>
```

### Error: `Network error: Could not connect to server`
- Make sure backend is running: `cd backend && python manage.py runserver`
- Check http://localhost:8000 opens in browser

### Error: `npm install` fails
```bash
# Delete node_modules and reinstall
cd frontend
rmdir /s /q node_modules
npm install
```

### Error: `pip install` fails
```bash
# Upgrade pip first
python -m pip install --upgrade pip
pip install -r requirements.txt
```

---

## ⚡ Quick Commands Reference

```bash
# Backend
cd backend
pip install -r requirements.txt    # Install dependencies
python manage.py migrate            # Setup database
python manage.py runserver          # Start server (port 8000)
python manage.py createsuperuser    # Create Django admin user
python test_endpoints.py            # Test all API endpoints
python test_upgrade.py              # Test all 5 upgrade features

# Frontend
cd frontend
npm install                         # Install dependencies
npm start                           # Start dev server (port 3000)
npm run build                       # Build for production
```

---

## 🎯 Role Permissions Summary

| Feature | Admin | User |
|---------|-------|------|
| Login / Register | ✅ | ✅ |
| View Social Feed | ✅ | ✅ |
| Create Posts | ✅ | ✅ |
| Add Comments | ✅ | ✅ |
| Delete Own Posts/Comments | ✅ | ✅ |
| Analyze Comments | ✅ | ✅ |
| Bulk Analysis | ✅ | ✅ |
| View History | ✅ | ✅ |
| **Analytics Dashboard** | ✅ | ❌ |
| **View All Users** | ✅ | ❌ |
| **Django Admin Panel** | ✅ | ❌ |
# AI-Guardian-Digital-Interaction-Safety-Analysis 
