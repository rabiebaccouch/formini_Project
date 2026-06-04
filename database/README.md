# Formini Database Setup

The backend uses MySQL on `localhost:3306` by default.

If the backend shows `ECONNREFUSED`, MySQL is not running or the `.env` database settings do not match your local server.

In this local XAMPP setup, MySQL was detected on port `3307`, so `backend/.env` should use:

```env
DB_PORT=3307
```

## Required database

Current backend settings are in `backend/.env`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_DATABASE=edunova_db
```

## Setup With XAMPP/WAMP/MySQL

1. Start MySQL from XAMPP, WAMP, Laragon, or MySQL Workbench.
2. Open phpMyAdmin or your MySQL client.
3. Import `database/schema.sql`.
4. Import `database/patch-2026-05-31-lms-updates.sql`.
5. Restart the backend:

```powershell
cd backend
node dist/main.js
```

The backend should print:

```text
Formini API: http://localhost:3000/api/v1
Swagger UI:  http://localhost:3000/api/docs
```

## Quick Checks

Check whether MySQL is listening:

```powershell
Test-NetConnection localhost -Port 3306
```

If XAMPP is configured for port `3307`, use:

```powershell
Test-NetConnection localhost -Port 3307
```

Check whether the backend is alive:

```powershell
Invoke-WebRequest http://localhost:3000/api/docs -UseBasicParsing
```

## Google Login Dependency

Google sign-in needs both services:

- Angular frontend on `http://127.0.0.1:4202` or another allowed local URL.
- NestJS backend on `http://localhost:3000`.
- MySQL running with the `edunova_db` schema loaded.

If MySQL is down, Google account selection can succeed, but Formini cannot create the user session.
