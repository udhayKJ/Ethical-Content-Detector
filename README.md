# Ethical AI Content Detector - Backend

A production-ready, scalable, and secure backend built with the **MERN** stack for AI-powered content detection and humanization.

## 🚀 Features

*   **Secure Authentication**: JWT-based auth with password hashing (bcrypt).
*   **AI Integration**: Powered by Google Gemini Pro for high-quality analysis.
*   **Layered Architecture**: Clean separation of concerns (Controller-Service-Model).
*   **Comprehensive History**: Stores all user submissions and AI results.
*   **Security Built-in**: Protection via Helmet, CORS, and Rate Limiting.
*   **Error Handling**: Centralized global error handling with consistent JSON responses.

## 🛠️ Tech Stack

*   **Runtime**: Node.js
*   **Framework**: Express.js
*   **Database**: MongoDB (Mongoose ODM)
*   **AI SDK**: @google/generative-ai (Gemini)
*   **Auth**: JSON Web Tokens (JWT) & bcryptjs

---

## 📦 Getting Started

### 1. Prerequisites
*   Node.js (v16+)
*   MongoDB (Local Compass or Atlas Cloud)
*   Google Gemini API Key ([Get it here](https://aistudio.google.com/app/apikey))

### 2. Installation
```bash
cd backend
npm install
```

### 3. Environment Setup
Create a `.env` file in the `backend` root based on `.env.example`:
```bash
cp .env.example .env
```
Fill in your `MONGO_URI`, `JWT_SECRET`, and `GEMINI_API_KEY`.

### 4. Running the Server
**Development Mode (with Nodemon):**
```bash
npm run dev
```
**Production Mode:**
```bash
npm start
```

---

## 🛡️ API Documentation

### Auth Routes (`/api/v1/auth`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| POST | `/register` | Register a new user | Public |
| POST | `/login` | Login and get JWT | Public |
| GET | `/me` | Get current user profile | Private |

### Content Routes (`/api/v1/content`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| POST | `/analyze` | Analyze text via Gemini | Private |
| GET | `/history` | Fetch user's analysis history | Private |

---

## 🏗️ Project Structure
```text
backend/
├── src/
│   ├── config/          # Database connection
│   ├── controllers/     # Request handlers
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API endpoint definitions
│   ├── middleware/      # Auth & Global error handler
│   ├── services/        # Gemini API logic
│   └── app.js           # Express configuration
└── index.js             # Entry point
```

## 🔒 Security Measures
*   **Helmet**: Sets various HTTP headers for security.
*   **CORS**: Configured for frontend compatibility.
*   **Rate Limiter**: Prevents brute-force/DDoS on API endpoints.
*   **Input Validation**: Ensures clean data via schema validation.
*   **JWT Protection**: All sensitive routes require a Bearer Token.

---

## 📝 License
This project is for educational purposes as part of the Web Technology course.
