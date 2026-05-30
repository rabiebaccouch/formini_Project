# 🎓 Formini — Professional E-Learning Platform

> **Modern · Premium · Production-Ready**  
> Angular 17 + NestJS + MySQL

---

## 🚀 Quick Start (5 minutes)

### Prerequisites
- Node.js 20+ → https://nodejs.org
- MySQL 8.0+ or XAMPP/WAMP
- Git

---

## 1️⃣ Database Setup

### Via phpMyAdmin (recommended):
1. Open http://localhost/phpmyadmin
2. Click **New** → Name: `edunova_db` → Collation: `utf8mb4_unicode_ci` → Create
3. Click **Import** tab → Choose `database/schema.sql` → Go ✅

### Via MySQL CLI:
```bash
mysql -u root -p < database/schema.sql
```

---

## 2️⃣ Frontend Setup (Angular)

```bash
cd angular-client

# Install dependencies (~2 min)
npm install

# Start development server
npm start
# OR
npx ng serve --port 4200 --open
```

**Opens at:** http://localhost:4200

---

## 3️⃣ Backend Setup (NestJS API)

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your MySQL credentials

# Start API server
npm run start:dev
```

**API:** http://localhost:3000/api/v1  
**Swagger:** http://localhost:3000/api/docs

---

## 🎭 Demo Accounts

The frontend works in **demo mode** without the backend.

| Role | How to access |
|------|--------------|
| 🧑‍💻 **Candidate** | Login → select "Candidate" → any credentials |
| 👩‍🏫 **Trainer** | Login → select "Trainer" → any credentials |
| 🔒 **Admin** | Login page → click "Admin portal" link |

---

## 📱 Pages Reference

| Page | URL |
|------|-----|
| 🏠 Landing | `/` |
| 📚 Catalogue | `/catalogue` |
| 📖 Course Detail | `/cours/:slug` |
| 🔐 Login | `/auth/login` |
| 📝 Register | `/auth/register` |
| 🏠 Candidate Dashboard | `/candidat/dashboard` |
| 📚 My Courses | `/candidat/mes-cours` |
| ▶️ Lesson Player | `/candidat/lecon/:id` |
| 📝 Quiz | `/candidat/quiz/:id` |
| 📜 Certificates | `/candidat/certificats` |
| 💬 Messages | `/candidat/messages` |
| ⚙️ Settings + Themes | `/candidat/settings` |
| 🏠 Trainer Dashboard | `/formateur/dashboard` |
| ✏️ Create Course | `/formateur/creer-cours` |
| 👥 Students | `/formateur/etudiants` |
| 📊 Analytics | `/formateur/analytics` |
| 🔒 Admin Dashboard | `/admin/dashboard` |
| 👥 User Management | `/admin/users` |
| 📚 Course Management | `/admin/courses` |
| 🏷️ Categories | `/admin/categories` |
| 📊 Reports | `/admin/reports` |

---

## 🎨 Themes

3 built-in themes switchable from **Settings** or the navbar:

| Theme | Description |
|-------|-------------|
| 🌙 **Dark Mode** | Default futuristic dark |
| ☀️ **Light Mode** | Clean white & light gray |
| 🔵 **Blue & Navy** | Professional navy blue |

---

## 📂 Project Structure

```
formini/
├── angular-client/          # Angular 17 Frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/        # Services, guards, models
│   │   │   ├── features/    # All pages/features
│   │   │   │   ├── home/
│   │   │   │   ├── catalogue/
│   │   │   │   ├── cours-detail/
│   │   │   │   ├── auth/    # login, register, forgot-password
│   │   │   │   ├── candidat/ # dashboard, quiz, certs, messages
│   │   │   │   ├── formateur/ # dashboard, course builder
│   │   │   │   └── admin/   # dashboard, users, reports
│   │   │   └── shared/      # Navbar, sidebar, toasts
│   │   ├── assets/
│   │   │   └── formini-logo.png
│   │   └── styles.scss      # Design system + 3 themes
│   ├── package.json
│   ├── angular.json
│   └── tailwind.config.js
│
├── backend/                 # NestJS REST API
│   ├── src/
│   │   ├── main.ts
│   │   ├── app.module.ts
│   │   └── modules/
│   ├── package.json
│   └── .env.example
│
└── database/
    └── schema.sql           # Full MySQL schema + seeds
```

---

## ⚙️ Environment Variables (backend/.env)

```env
NODE_ENV=development
PORT=3000
CORS_ORIGINS=http://localhost:4200
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_NAME=edunova_db
JWT_SECRET=change-this-secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=change-refresh-secret
JWT_REFRESH_EXPIRES=7d
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=your@gmail.com
MAIL_PASS=your_app_password
```

---

## 🏆 Key Features

- ✅ Multi-role auth (Candidate / Trainer / Admin)
- ✅ Course catalogue with filters & search
- ✅ Video lesson player with progress tracking
- ✅ Interactive quiz with timer & auto-correction
- ✅ Certificate system with QR verification
- ✅ Gamification (XP, badges, streaks, leaderboard)
- ✅ Real-time messaging between users
- ✅ Admin approval workflow for trainers & courses
- ✅ Analytics dashboards for all roles
- ✅ 3 built-in themes (Dark / Light / Blue Navy)
- ✅ Fully responsive (mobile, tablet, desktop)
- ✅ 18 course categories including Génie Civil, IA, Cybersécurité
- ✅ Formini branding with custom logo

---

*Formini Platform v1.0 — © 2026*
