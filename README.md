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

## Deployment (Render API + MongoDB, Vercel frontend)

The repository includes a Render Blueprint in `render.yaml`. It creates a Node.js API service and a private MongoDB service with a persistent disk. The MongoDB service and disk use paid Render resources; review the current price shown by Render before creating them.

1. In Render, choose **New → Blueprint**, connect this repository, and select its deployment branch.
2. Enter `CLIENT_URL` as the deployed Vercel site's origin (for example, `https://your-site.vercel.app`). Render generates the database credentials and JWT secrets.
3. After the API deploys, copy its public URL from Render.
4. In Vercel, set `VITE_API_URL` to that API URL and redeploy the frontend. The app uses this value for both HTTP requests and Socket.IO.

For local frontend development, `VITE_API_URL` can be omitted; it defaults to `http://localhost:5000`.
