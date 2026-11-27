# ChatSphere - Real-Time Chat Application

MERN stack chat app with private and group rooms, real-time messaging (socket.io), JWT auth and admin controls.

## Tech Stack
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, socket.io
- Frontend: React (Vite), React Router, Context API, socket.io-client

## Setup

### Backend
1. `cd backend`
2. `npm install`
3. Create `.env` with PORT, MONGO_URI, JWT_SECRET, JWT_REFRESH_SECRET
4. `node server.js`

### Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`

## Features
- Register/login with bcrypt + JWT access and refresh tokens
- Roles: user and admin (RBAC middleware)
- One-to-one chat and group rooms (create, join, leave)
- Real-time messages, typing indicator, online/offline status
- Message history saved in MongoDB
- Unread count per room (aggregation pipeline)
- Node.js EventEmitter for server events
- Admin: delete rooms, remove users

## API
Postman collection: `ChatSphere API.postman_collection.json`