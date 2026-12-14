<div align="center">

# RookieRise

**AI-Powered Entry-Level Job Matching, Scam Risk Verification & Real-Time Hiring Platform**

[![React](https://img.shields.io/badge/React-18.2-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.2-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%209-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101?style=flat-square&logo=socketdotio&logoColor=white)](https://socket.io/)
[![Docker](https://img.shields.io/badge/Docker-Containerized-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Gemini AI](https://img.shields.io/badge/Google_Gemini-LLM_Powered-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev/)

</div>

---

## Overview

**RookieRise** is a full-stack MERN hiring platform built specifically for entry-level job seekers (**Rookies**) and **Recruiters**. Beyond standard job boards and Applicant Tracking Systems (ATS), RookieRise combines **on-server semantic AI matchmaking**, **Google Gemini generative career tools**, **automated job scam risk detection**, and **real-time WebSocket communication** in a responsive, production-ready architecture.

---

## Key Features

### AI & Intelligent Matchmaking
* **Semantic Job-Candidate Matching (`@xenova/transformers`):** Generates normalized 384-dimensional vector embeddings locally in Node.js using `Xenova/all-MiniLM-L6-v2` and computes cosine similarity between job requirements and candidate profiles without external vector-DB latency.
* **AI Pitch & Cover Note Drafter (Gemini LLM):** Tailors concise application pitches for specific job listings using the candidate's skills, bio, and target role (`/api/ai/draft-pitch`).
* **Madho — AI Career Assistant (Gemini LLM):** Context-aware floating career chatbot grounded in live open job listings and optional authenticated user profile context (`/api/ai/chat`).
* **Smart PDF Resume Parser:** Extracts skills, contact links (GitHub/LinkedIn), and structured text directly from uploaded PDF resumes in memory using `multer` + `pdf-parse` (`/api/parse`).

### Trust, Safety & Risk Verification
* **Automated Risk Assessment Engine (`riskService.js`):** Evaluates every job listing against rule-based fraud heuristics (application/registration fees, upfront security deposits, personal email domains like `gmail.com`, missing company websites, domain mismatches, vague descriptions, and incomplete listings) to generate a `0–100` risk score and severity badge (`low`, `medium`, `high`, `critical`).
* **Community Scam & Trust Reports:** Allows signed-in users to flag suspicious job postings with structured reasons and inspect report counts per listing (`/api/reports`).
* **Candidate Experiences Board:** Public feed where applicants share real interview and hiring experiences with company ratings, tags, and recruiter replies (`/api/experiences`).

### Core Hiring & Communication Workflows
* **Public Job Discovery:** Visitors can browse, search, and filter multi-domain jobs without creating an account; applying redirects smoothly to sign-in.
* **Rookie Workspace:** One-click apply with custom pitch drafting, saved jobs bookmarking, real-time application status tracking, and personal profile/resume management.
* **Recruiter Workspace & ATS:** Post/edit/delete listings, review applicant match scores and resumes, update pipeline statuses, and schedule/manage candidate interviews (`/api/interviews`).
* **Real-Time Chat & Notifications:** Bidirectional instant messaging and live status alerts powered by **Socket.IO** (`/api/chat`, `/api/notifications`).
* **OTP-Based Password Recovery:** 6-digit email OTP verification and password reset flow backed by **Nodemailer (Gmail SMTP)**, plus legacy reset-token link support.

### Security & Production Hardening
* **Rate Limiting (`express-rate-limit`):** Tiered limits protecting sensitive endpoints:
  * `authLimiter`: 15 requests / 15 min on login, registration, and OTP/password recovery
  * `aiLimiter`: 20 requests / 15 min on Gemini endpoints
  * `writeLimiter`: 15 requests / hour on user-generated reports and experiences
  * `apiLimiter`: 200 requests / 15 min baseline across `/api/*`
* **Proxy-Aware & Origin-Protected:** Express `trust proxy` enabled for Render reverse-proxy IP accuracy, CORS origin allowlisting, JWT Bearer authentication, `bcryptjs` password hashing, and Cloudinary media storage.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, React Router DOM v6, Tailwind CSS 3.4, Framer Motion, Chart.js (`react-chartjs-2`), React Quill, Lucide React, Axios, Socket.IO Client |
| **Backend** | Node.js, Express 5, Mongoose 9, Socket.IO 4.8, JWT, `bcryptjs`, `express-rate-limit` |
| **AI / NLP** | `@xenova/transformers` (`Xenova/all-MiniLM-L6-v2` embeddings), Google Gemini REST API (`gemini-3.5-flash-lite`), `pdf-parse` |
| **Storage & Email** | MongoDB Atlas, Cloudinary (`multer-storage-cloudinary`), Nodemailer (SMTP / Gmail) |
| **DevOps & Hosting** | Docker, Docker Compose, Render (Containerized Backend), Vercel (Frontend SPA) |

---

## Project Structure

```text
RookieRise/
├── client/                         # React Frontend (Vercel-ready SPA)
│   ├── public/                     # Static assets, manifest, robots.txt, sitemap.xml
│   ├── src/
│   │   ├── assets/                 # Branding and hero imagery
│   │   ├── components/             # UI primitives, ChatbotWidget, RiskBadge, VerificationSummary, modals
│   │   ├── contexts/               # AuthContext, JobsContext, ApplicationsContext, ChatContext, SocketContext, ThemeContext
│   │   ├── layouts/                # MainLayout & navigation shell
│   │   ├── pages/                  # Home, JobListing, JobDetail, Dashboards, PostJob, Experiences, Chat, Profile, Auth/OTP
│   │   └── services/               # Centralized Axios API client & interceptors
│   ├── Dockerfile
│   └── vercel.json                 # SPA rewrite rules
│
├── server/                         # Node.js / Express Backend (Dockerized on Render)
│   ├── controllers/                # Route handlers (auth, jobs, applications, ai, chat, interviews, reports, experiences, etc.)
│   ├── middlewares/                # JWT protection (authMiddleware.js) & rateLimitMiddleware.js
│   ├── models/                     # Mongoose schemas (User, Job, Application, Interview, Conversation, Message, Notification, Report, Experience)
│   ├── routes/                     # Modular Express routers mounted under /api/*
│   ├── services/                   # aiService.js (Transformers.js), llmService.js (Gemini), riskService.js (scam heuristics)
│   ├── utils/                      # sendEmail.js (SMTP mailer) & uploadConfig.js (Cloudinary)
│   ├── seed.js                     # Multi-domain job & sample experience seeder
│   ├── Dockerfile                  # node:18-alpine production container definition
│   ├── .dockerignore
│   └── index.js                    # Express + Socket.IO entry point
│
├── docker-compose.yml              # Multi-container local orchestration
└── README.md
```

---

## API Endpoints Overview

All backend routes are prefixed with `/api`:

| Prefix | Purpose |
| :--- | :--- |
| `/api/auth` | Registration, login, JWT issuance, Gmail OTP & reset-token password recovery |
| `/api/jobs` | Public job search/browse, recruiter CRUD, save/unsave jobs, semantic match & risk scoring |
| `/api/applications` | Submit applications, rookie/recruiter pipeline tracking, status updates |
| `/api/users` | Profile read/update, resume/avatar uploads, user search |
| `/api/interviews` | Schedule, list, and update candidate interviews |
| `/api/chat` | Real-time conversations and message persistence |
| `/api/notifications` | Live user notifications and read-state management |
| `/api/parse` | In-memory PDF resume text & skill extraction |
| `/api/reports` | Community job-listing scam/trust reporting |
| `/api/experiences` | Candidate hiring experience posts and recruiter replies |
| `/api/ai` | Gemini pitch drafter (`POST /draft-pitch`) and Madho career assistant (`POST /chat`) |

---

## Environment Variables

Create environment files locally (do **not** commit `.env` files to Git).

### Backend (`server/.env` or root `.env`)
```env
# Server & Database
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:3000

# Google Gemini AI (Free Tier compatible)
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite

# Email / OTP Recovery (Gmail SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_EMAIL=your_gmail_address
SMTP_PASSWORD=your_16_char_gmail_app_password
FROM_NAME=RookieRise
FROM_EMAIL=your_gmail_address
OTP_HASH_SECRET=your_otp_hmac_secret

# Cloudinary (Profile & Resume Uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
```

### Frontend (`client/.env`)
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

---

## Getting Started Locally

### Prerequisites
* [Node.js](https://nodejs.org/) v18+
* [MongoDB](https://www.mongodb.com/) (Atlas or local instance)
* [Docker](https://www.docker.com/) & Docker Compose *(optional, for containerized run)*

### Option 1: Run with Docker Compose
1. Clone the repository and configure your root `.env` file:
   ```bash
   git clone https://github.com/akashsaxena04/RookieRise.git
   cd RookieRise
   ```
2. Build and start both containers:
   ```bash
   docker-compose up --build
   ```
   * Frontend: `http://localhost:3000`
   * Backend API: `http://localhost:5000`

### Option 2: Manual Setup (Recommended for Development)

1. **Start the Backend:**
   ```bash
   cd server
   npm install
   # Configure server/.env (or root .env) first
   npm run dev
   ```
   *(Optional)* Seed sample multi-domain jobs and candidate experiences:
   ```bash
   node seed.js
   ```

2. **Start the Frontend** (in a new terminal):
   ```bash
   cd client
   npm install
   # Configure client/.env pointing to http://localhost:5000/api
   npm start
   ```
   Open `http://localhost:3000` in your browser.

---

## Production Deployment Architecture

RookieRise is split into a static SPA frontend on **Vercel** and a containerized Node/Socket.IO backend on **Render**:

### Backend on Render (Docker)
* **Root Directory:** `server`
* **Dockerfile Path:** `./Dockerfile`
* **Docker Build Context Directory:** `.`
* **Environment Variables:** Add all backend secrets (`MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`, `GEMINI_API_KEY`, `SMTP_*`, `CLOUDINARY_*`, etc.) in the Render **Environment** tab.
* **CORS:** Add your production Vercel URL to `allowedOrigins` in `server/index.js`.

### Frontend on Vercel
* **Root Directory:** `client`
* **SPA Routing:** Configured via `client/vercel.json`.
* **Environment Variables:** Set `REACT_APP_API_URL` (`https://<your-render-service>.onrender.com/api`) and `REACT_APP_SOCKET_URL` (`https://<your-render-service>.onrender.com`), then redeploy so React bakes them into the production bundle.

---

## Contributing

Contributions are welcome:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m "Add your feature"`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## License

This project is licensed under the **ISC / MIT** open-source terms.
