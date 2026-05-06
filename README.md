# Team Task Manager

A full-stack team collaboration app to manage projects, tasks, and members.

## Tech Stack

- Backend: Node.js, Express, MongoDB, Mongoose, JWT
- Frontend: React, Vite, React Router, Axios, Bootstrap

## Project Structure

- backend: REST API, auth, projects, tasks, dashboard
- frontend: React UI pages, components, auth context, API services

## Prerequisites

- Node.js 18+
- npm
- MongoDB running locally or a MongoDB connection string

## Setup

1. Install backend dependencies:

```bash
cd backend
npm install
```

2. Install frontend dependencies:

```bash
cd ../frontend
npm install
```

## Environment Variables

Create backend environment variables in `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/team_task_manager
JWT_SECRET=your_secret_key
```

Create frontend environment variables in `frontend/.env` if needed:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Run the Project

1. Start backend server:

```bash
cd backend
npm start
```

2. Start frontend dev server:

```bash
cd frontend
npm run dev
```

Frontend will run at `http://localhost:3000` and backend at `http://localhost:5000`.

## Features

- User signup/login with JWT authentication
- Create and manage projects
- Create, update, assign, and track tasks
- Dashboard and user-task views

## License

MIT
