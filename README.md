# BookNest - Library Management System

React (Create React App) + Redux Toolkit + Material UI + JSON Server (15-day project).

## Features
- Register, login, logout, session persistence (localStorage + restoreSession)
- 3 roles: Member, Librarian, Admin with protected routes and role-based sidebar
- Book CRUD with search (librarian/admin), browse and request books (member)
- Borrow lifecycle: pending -> issued -> returned / rejected, with business rules 1-8
- Dashboards with simple counts, user management (role change, block/unblock)

## Tech stack
React 18 (Create React App), MUI 5, Redux Toolkit (createAsyncThunk), react-router-dom v6, Axios, JSON Server 0.17.4

## Setup
```bash
npm install
cp .env.example .env     # REACT_APP_API_URL=http://localhost:3001
npm run server           # terminal 1 -> JSON Server on :3001
npm start              # terminal 2 -> React app
```

## Test accounts
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@booknest.com | admin123 |
| Librarian | librarian@booknest.com | lib123 |
| Member | member@booknest.com | member123 |

## Deployment
- Frontend: Vercel/Netlify, set `REACT_APP_API_URL` in the dashboard.
- API: Render web service, start command `json-server --watch db.json --host 0.0.0.0 --port $PORT`.
- Note: the free Render service sleeps when idle, so the first request can take 30-60 seconds. Data may reset on restart.

## Security note
JSON Server has no real authentication. Passwords are stored in plain text for learning only. Real projects hash passwords (bcrypt) and use tokens (JWT) on a real server.

## Screenshots
(Add 3-4 screenshots here)
