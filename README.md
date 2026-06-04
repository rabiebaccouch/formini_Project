# Formini - E-Learning Platform

Formini is a full-stack LMS project for learners, trainers, and administrators. It includes course browsing, course progress, quizzes, certificates, messaging, notifications, trainer profiles, admin management, activity logs, and a local test dashboard.

## Tech Stack

- Frontend: Angular 17, standalone components, SCSS, Tailwind utilities
- Backend: NestJS, TypeORM, MySQL, JWT authentication
- Database: MySQL schema and patch scripts in `database/`
- Test GUI: local Node.js runner in `Formini-Test-Project/`

## Main URLs

| Service | URL |
| --- | --- |
| Angular frontend | `http://localhost:4200` |
| Angular alternate local ports | `http://127.0.0.1:4201`, `4202`, `4203` |
| Backend API | `http://localhost:3000/api/v1` |
| Swagger API docs | `http://localhost:3000/api/docs` |
| Test runner GUI | `http://127.0.0.1:9100` |
| Admin project tests page | `/admin/project-tests` |

## Demo Credentials

### Admin

Use the admin portal:

```text
URL:      http://localhost:4200/auth/admin
Email:    admin@formini.com
Password: admin123
```

After the password step, the admin screen shows a six-digit verification form. For the current demo build, enter any six digits and click the verification button to continue.

The database seed for this account is in:

```text
database/schema.sql
database/patch-2026-06-03-admin-seed.sql
```

The frontend also has a local fallback for this admin account when the backend is offline.

### Candidate Demo

The login page has a candidate demo mode.

```text
Name:  Ahmed Benali
Email: ahmed@formini.com
Role:  CANDIDAT
```

### Trainer Demo

The login page has a trainer demo mode.

```text
Name:     Sami Mansouri
Email:    sami@formini.com
Password: Demo@12345
Role:     FORMATEUR
```

Note: trainer login through the real backend requires the trainer to be approved. The demo/fallback mode can be used when the backend is not available.

## Project Structure

```text
Formini-final/
|-- angular-client/              Angular frontend
|   |-- src/
|   |   |-- app/
|   |   |   |-- core/            services, guards, interceptors, models
|   |   |   |-- features/        pages by domain
|   |   |   |   |-- admin/       dashboard, users, courses, categories, messages, logs, tests
|   |   |   |   |-- auth/        login, register, admin login, forgot password
|   |   |   |   |-- candidat/    learner dashboard, courses, quiz, certificates, profile, messages
|   |   |   |   |-- formateur/   trainer dashboard, course creation, analytics, profile
|   |   |   |   |-- home/        landing page
|   |   |   |   |-- catalogue/   course catalogue
|   |   |   |   |-- help-center/ support UI
|   |   |   |   |-- trainer-profile/
|   |   |   |   `-- verify-cert/
|   |   |   `-- shared/          navbar, sidebars, icon component, directives
|   |   |-- assets/              logo and static assets
|   |   `-- styles.scss          global design system and themes
|   |-- angular.json
|   `-- package.json
|
|-- backend/                     NestJS API
|   |-- src/
|   |   |-- common/              guards, decorators, API response helpers
|   |   |-- modules/
|   |   |   |-- auth/            login, register, Google login, admin auth
|   |   |   |-- catalogue/       categories and public catalogue
|   |   |   |-- messages/        conversations and message features
|   |   |   |-- notifications/   notification center
|   |   |   |-- evaluations/     quiz/evaluation APIs
|   |   |   |-- certificates/    certificate generation and verification
|   |   |   |-- upload/          file upload
|   |   |   |-- payments/        checkout placeholder/Stripe path
|   |   |   |-- activity-logs/   admin activity logs
|   |   |   |-- progress/        lesson/course progress
|   |   |   |-- support/         support tickets
|   |   |   `-- test-runner/     starts local test runner from admin UI
|   |   |-- app.module.ts
|   |   `-- main.ts
|   |-- uploads/                 generated/uploaded files
|   |-- .env.example
|   `-- package.json
|
|-- database/
|   |-- schema.sql
|   |-- patch-2026-05-31-lms-updates.sql
|   |-- patch-2026-06-03-admin-seed.sql
|   |-- patch-2026-06-03-audit-progress.sql
|   |-- patch-2026-06-03-conversations.sql
|   |-- patch-2026-06-03-demo-certificate.sql
|   `-- patch-2026-06-03-support-tickets.sql
|
`-- Formini-Test-Project/
    |-- runner_server.js
    |-- runner_gui.html
    |-- tests/
    `-- reports/
```

## Setup

### 1. Install Dependencies

From the project root:

```bash
cd angular-client
npm install

cd ../backend
npm install
```

### 2. Prepare MySQL Database

Create the database:

```sql
CREATE DATABASE edunova_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Import the scripts in this order:

```text
database/schema.sql
database/patch-2026-05-31-lms-updates.sql
database/patch-2026-06-03-conversations.sql
database/patch-2026-06-03-audit-progress.sql
database/patch-2026-06-03-support-tickets.sql
database/patch-2026-06-03-admin-seed.sql
database/patch-2026-06-03-demo-certificate.sql
```

With MySQL CLI:

```bash
mysql -u root -p edunova_db < database/schema.sql
mysql -u root -p edunova_db < database/patch-2026-05-31-lms-updates.sql
mysql -u root -p edunova_db < database/patch-2026-06-03-conversations.sql
mysql -u root -p edunova_db < database/patch-2026-06-03-audit-progress.sql
mysql -u root -p edunova_db < database/patch-2026-06-03-support-tickets.sql
mysql -u root -p edunova_db < database/patch-2026-06-03-admin-seed.sql
mysql -u root -p edunova_db < database/patch-2026-06-03-demo-certificate.sql
```

If you use XAMPP and MySQL runs on port `3307`, set `DB_PORT=3307` in `backend/.env`.

### 3. Configure Backend Environment

Copy the example file:

```bash
cd backend
cp .env.example .env
```

Recommended local values:

```env
NODE_ENV=development
PORT=3000
FRONTEND_URL=http://localhost:4200
CORS_ORIGINS=http://localhost:4200,http://localhost:4201,http://localhost:4202,http://localhost:4203,http://127.0.0.1:4200,http://127.0.0.1:4201,http://127.0.0.1:4202,http://127.0.0.1:4203

DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_DATABASE=edunova_db

JWT_SECRET=change-this-access-secret
JWT_REFRESH_SECRET=change-this-refresh-secret

GOOGLE_CLIENT_ID=748753324535-dketdaceijkh28d52g3tmf1p8tb34k0o.apps.googleusercontent.com

UPLOAD_DEST=./uploads
MAX_FILE_SIZE_MB=50
```

Optional payment and mail settings:

```env
STRIPE_SECRET_KEY=sk_test_your_key
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=your_email@example.com
MAIL_PASSWORD=your_app_password
MAIL_FROM=Formini <no-reply@formini.com>
```

Do not share real mail passwords, Stripe keys, or JWT secrets publicly.

### 4. Start Backend

```bash
cd backend
npm run start:dev
```

Expected output:

```text
Formini API: http://localhost:3000/api/v1
Swagger UI:  http://localhost:3000/api/docs
```

### 5. Start Frontend

```bash
cd angular-client
npm start
```

Or:

```bash
npx ng serve --port 4200 --open
```

Open:

```text
http://localhost:4200
```

## Test Runner

The project contains a local test GUI in `Formini-Test-Project/`.

Start it manually:

```bash
cd Formini-Test-Project
node runner_server.js
```

Open:

```text
http://127.0.0.1:9100
```

Use these URLs in the GUI:

```text
Frontend URL: http://127.0.0.1:4200
Backend URL:  http://127.0.0.1:3000/api/v1
```

If your frontend is running on `4202`, use:

```text
Frontend URL: http://127.0.0.1:4202
```

The same runner is linked inside the admin area:

```text
/admin/project-tests
```

## Main Pages

### Public

| Page | Route |
| --- | --- |
| Home | `/` |
| Catalogue | `/catalogue` |
| Course detail | `/cours/:slug` |
| Trainer profile | `/trainers/:id` |
| Help center | `/help-center` |
| Certificate verification | `/verify-certificate/:code` |
| Login | `/auth/login` |
| Register | `/auth/register` |
| Admin login | `/auth/admin` |

### Candidate

| Page | Route |
| --- | --- |
| Dashboard | `/candidat/dashboard` |
| My courses | `/candidat/mes-cours` |
| Wishlist | `/candidat/wishlist` |
| Lesson player | `/candidat/lecon/:id` |
| Quiz | `/candidat/quiz/:id` |
| Certificates | `/candidat/certificats` |
| Profile | `/candidat/profil` |
| Messages | `/candidat/messages` |
| Settings | `/candidat/settings` |

### Trainer

| Page | Route |
| --- | --- |
| Dashboard | `/formateur/dashboard` |
| My courses | `/formateur/mes-cours` |
| Create course | `/formateur/creer-cours` |
| Students | `/formateur/etudiants` |
| Analytics | `/formateur/analytics` |
| Profile | `/formateur/profil` |
| Messages | `/formateur/messages` |
| Settings | `/formateur/settings` |

### Admin

| Page | Route |
| --- | --- |
| Dashboard | `/admin/dashboard` |
| Users | `/admin/users` |
| Courses | `/admin/courses` |
| Categories | `/admin/categories` |
| Messaging | `/admin/messages` |
| Reports | `/admin/reports` |
| Activity logs | `/admin/activity-logs` |
| Formini Project Tests | `/admin/project-tests` |

## Important Features

- Multi-role authentication: candidate, trainer, admin
- Google sign-in with Google account profile photo
- Admin verification code flow
- Course catalogue with filters and search
- Candidate course progress, quiz, certificate download, and certificate verification
- Messaging between candidates, trainers, and admin
- Admin broadcast/direct messaging by user type
- Notification center
- Public trainer profiles
- Help/support center UI and support ticket API
- Course reviews and achievements UI
- Admin categories, courses, users, reports, and activity logs
- File upload support for images, messages, and course assets
- Route transitions, skeleton states, counters, marquee animation, and theme support
- Local test runner GUI with static, frontend, backend, and functional checks

## Build Commands

Frontend:

```bash
cd angular-client
npm run build
```

Backend:

```bash
cd backend
npm run build
```

## Troubleshooting

### Backend returns `Cannot GET /api/v1`

This is normal for the root API path. Open Swagger instead:

```text
http://localhost:3000/api/docs
```

### Backend cannot connect to MySQL

Check that MySQL is running and that the port matches `backend/.env`.

```powershell
Test-NetConnection localhost -Port 3306
Test-NetConnection localhost -Port 3307
```

### Admin login does not work

1. Make sure backend is running.
2. Make sure `database/schema.sql` or `patch-2026-06-03-admin-seed.sql` was imported.
3. Use:

```text
admin@formini.com
admin123
```

### Google login opens account selection but does not finish login

Google login needs:

- Angular frontend running on an allowed local origin.
- Backend running on `http://localhost:3000`.
- MySQL running with the database imported.
- Matching `GOOGLE_CLIENT_ID` in Angular environment and backend `.env`.

### Test runner does not start

Run it manually:

```bash
cd Formini-Test-Project
node runner_server.js
```

Then open:

```text
http://127.0.0.1:9100
```

## Notes For Evaluation

- Use the admin account first to access admin pages and project tests.
- If backend/database is offline, several frontend pages still show local demo/fallback data.
- For the most complete demonstration, run MySQL, backend, frontend, and the test runner together.
