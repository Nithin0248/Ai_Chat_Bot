<<<<<<< HEAD
# AI Chatbot

Real-time AI chatbot with user accounts, saved chat history, personalization and an admin dashboard.

**Stack:** Next.js 14 (App Router) + Tailwind CSS · Node.js + Express · Socket.io · MongoDB (Mongoose) · JWT auth · OpenAI API (any OpenAI-compatible endpoint)

## Features

- Sign up / log in with JWT, bcrypt-hashed passwords
- Real-time chat over Socket.io with a typing indicator (REST fallback at `POST /api/chat/messages`)
- AI replies via OpenAI; runs in demo mode if no API key is set
- Conversations and messages stored in MongoDB; sidebar history, delete conversations
- Personalization: chatbot name, light/dark theme, custom personality prompt
- 👍/👎 rating with optional written feedback on every AI reply
- Admin dashboard: totals, active users, avg AI latency, satisfaction, messages per day, recent feedback, user list

## Structure

```
chatbot-app/
├── backend/   routes · controllers · models · middleware · services (AI) · config · socket
├── frontend/  app (pages) · components · context · lib (API + socket)
└── docker-compose.yml
```

## Run locally

Requirements: Node 18+, MongoDB running locally (or a MongoDB Atlas URI).

```bash
# 1. Backend
cd backend
cp .env.example .env      # set JWT_SECRET, OPENAI_API_KEY, ADMIN_EMAIL, MONGODB_URI
npm install
npm run dev               # http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
cp .env.example .env.local
npm install
npm run dev               # http://localhost:3000
```

Sign up with the email you put in `ADMIN_EMAIL` to get the **Admin** button in the sidebar.

## Run with Docker

```bash
cp backend/.env.example backend/.env   # edit it
docker compose up --build
```

## Using another AI provider

Any OpenAI-compatible API works. Set `OPENAI_BASE_URL`, `OPENAI_API_KEY` and `OPENAI_MODEL` in `backend/.env` (e.g. Groq, OpenRouter, a local Ollama server).

## API summary

| Method | Path | Purpose |
|---|---|---|
| POST | /api/auth/signup, /api/auth/login | Get JWT |
| GET | /api/auth/me | Current user |
| PUT | /api/auth/settings | Bot name, theme, prompt |
| GET | /api/chat/conversations | List conversations |
| GET/PATCH/DELETE | /api/chat/conversations/:id | Messages / rename / delete |
| PATCH | /api/chat/messages/:id/rating | 👍/👎 + feedback |
| GET | /api/admin/stats, /api/admin/users | Admin only |

Socket event: client emits `message:send {conversationId, content}` with an ack; server emits `typing {conversationId, typing}`.

## Deployment

- **Frontend → Vercel:** root `frontend`, env `NEXT_PUBLIC_API_URL=https://<your-backend>`
- **Backend → Render / Railway:** root `backend`, start `npm start`, set the env vars from `.env.example`, `CLIENT_URL=https://<your-vercel-domain>`
- **Database → MongoDB Atlas:** put the connection string in `MONGODB_URI`

## Notes

- The JWT is kept in `localStorage` for simplicity. For production, consider httpOnly cookies.
- Replies arrive as a whole message, not token-by-token streaming. That's the natural next upgrade.
=======
"# Ai_Chat_Bot" 
>>>>>>> 9f600387a7c3831d9f671586d9e65bc5ec311b59
