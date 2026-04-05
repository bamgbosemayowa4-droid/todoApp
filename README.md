# Todo Application

Simple todo application built with Node.js, Express, MongoDB, and EJS.

## Features

- User signup and login
- Session-based authentication
- Personal task list per user
- Task states: pending, completed, deleted
- Filter tasks by status
- Global and local error handling
- Request and application logging
- Test coverage for core flows

## Run locally

1. Copy `.env.example` to `.env`
2. Install dependencies with `npm install`
3. Start MongoDB locally or provide a MongoDB Atlas URI
4. Run `npm run dev`

## Deploy to Render

- Create a new web service from your GitHub repository
- Set build command to `npm install`
- Set start command to `npm start`
- Add `MONGODB_URI`, `SESSION_SECRET`, and `NODE_ENV=production`
