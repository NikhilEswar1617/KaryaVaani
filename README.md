# 🔮 KaryaVaani (कार्यवाणी) 2.0 — Production Full-Stack Application
### *"Your Voice. Your Actions." — Multilingual Voice-First AI Platform for Essential Digital Services in India*

[![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/Node.js-22%20%7C%2024-green.svg)](https://nodejs.org/)
[![Docker Ready](https://img.shields.io/badge/Docker-Ready-blue.svg)](https://www.docker.com/)
[![Zero API Cost](https://img.shields.io/badge/API%20Cost-%E2%82%B90%20(Free%20Tier)-teal.svg)](#zero-api-cost--offline-resilience)

---

## 🌟 Project Introduction & Mission

**KaryaVaani (कार्यवाणी)** is an accessible, multilingual, voice-first AI platform built to make essential digital, healthcare, agricultural, educational, and civic services accessible to every Indian citizen — regardless of literacy level, language background, or technical proficiency.

Instead of acting as a superficial chatbot, KaryaVaani is a full **Conversation-to-Action Engine**:
1. **Natural Spoken Input:** Citizens speak naturally in their native language (*Hindi, Telugu, Tamil, Kannada, Malayalam, Bengali, Marathi, or English*).
2. **Context-Aware Extraction:** The AI assistant extracts intents, categorizes services, and prompts structured clarification questions if essential details (such as location) are missing.
3. **Structured Request Preparation:** Prepares a verified draft with complete details and SLA timeline.
4. **Spoken Summary Readback:** The system reads the full application summary aloud for voice verification.
5. **Explicit Citizen Consent:** With explicit citizen confirmation (*by voice or tap*), the request is registered and tracked on an official 4-stage live status timeline.

---

## 🏗️ Architecture & Technology Stack

| Layer | Technology | Details |
|---|---|---|
| **Frontend UI** | HTML5, Tailwind CSS, Canvas 2D | Responsive mobile-first interface with 3D mathematical voice orb, spring navigation, and iOS lavender glassmorphism. |
| **Voice & Speech** | Web Speech API, Google TTS Proxy, Android Native TTS | Continuous speech recognition, audio streaming at 100% volume, and Assistant Voice Changer (Woman 👩 / Man 👨). |
| **Real-Time Live Voice** | WebSockets (`ws`) | Bidirectional audio streaming interface (`/api/voice/live`) compatible with Google Gemini Multimodal Live API. |
| **Backend API** | Node.js (v22/v24), Express 4.21 | RESTful endpoints, rate-limiting, secure headers, CORS, and centralized error handling. |
| **Database** | Node native SQLite (`node:sqlite`) / PostgreSQL | Zero-external-dependency embedded SQLite with automatic schema migration, and optional PostgreSQL support. |
| **Authentication** | JWT (`jsonwebtoken`), Bcrypt (`bcryptjs`) | Cryptographically secured tokens, hashed credentials, and 1-tap Guest Demonstration mode. |
| **AI Intelligence** | Gemini API Adapter + Indic Reasoning Engine | Multimodal LLM integration with an intelligent, offline Indic NLP entity-extraction fallback. |

---

## 🧭 The 13 Application Screens

1. **Screen 1 — Welcome & Onboarding:** Signature 3D Voice Orb, multilingual greeting, and quick language switch.
2. **Screen 2 — Language Selection:** 8 Indian languages with native script rendering and voice previews.
3. **Screen 3 — Universal Home Dashboard:** Omni-Prompt AI search bar, 12 universal service domains, Daily Activities with voice checkmarks, and spoken Q&A snippets.
4. **Screen 4 — Voice Assistant Hub:** Full-screen 3D crystal orb with animated equalizer bars, live transcription, and multi-state cycles (*Listening, Understanding, Speaking*).
5. **Screen 5 — AI Conversation & Clarification:** Multi-turn dialogue stream, entity extraction, missing field clarification, and voice/text inputs.
6. **Screen 6 — Request Preview & Verification:** Structured review card displaying Request Type, Department, Location, Applicant details, and SLA.
7. **Screen 7 — Confirmation Modal:** 5-second countdown with explicit voice (*"Say 'Confirm'"*) and tap approval.
8. **Screen 8 — Live Request Status & Tracking:** Live tracking reference (`#BLR-9812-2026`), 4-stage vertical timeline progress tracker, and WhatsApp slip sharing.
9. **Screen 9 — My Requests & Actions:** Filterable repository (*All, Drafts, Active, Resolved*) connecting directly to database records.
10. **Screen 10 — Profile & Universal Accessibility:** Citizen profile, text scaling (*Normal, +15%, +30%*), high-contrast accessibility mode, and session management.
11. **Screen 11 — Universal Knowledge Hub:** Natural language query bar with verified fact-checked answers and audio readback.
12. **Screen 12 — Account Authentication:** Clean modal overlay supporting Sign In, Sign Up, and 1-tap Google Authentication.
13. **Screen 13 — Assistant Voice Settings:** Voice Changer hub with Woman (👩) and Man (👨) voice profiles and live sample audio testing.

---

## ⚡ Prerequisites

- **Node.js**: `v20.x`, `v22.x`, or `v24.x` installed ([nodejs.org](https://nodejs.org/)).
- **npm**: `v9.x` or higher.
- *(Optional for Containerization)*: **Docker** `v24+` and **Docker Compose** `v2+`.

---

## 🚀 Local Installation & Execution

### 1. Clone & Install Dependencies
```bash
# Clone the repository
git clone https://github.com/your-username/karyavaani.git
cd karyavaani

# Install production and development dependencies
npm install
```

### 2. Environment Configuration
The application is pre-configured to run out of the box without any mandatory changes:
```bash
# Create local environment configuration from template
cp .env.example .env
```
*(The application operates completely offline with ₹0 API cost even if `GEMINI_API_KEY` is left blank).*

### 3. Start Application Server
```bash
npm start
```
The application will start and listen on all interfaces:
👉 **URL:** `http://localhost:3000`
👉 **Health Check:** `http://localhost:3000/api/health`

### 4. Run Automated Test Suite
```bash
npm test
```
Executes the full test suite (23 backend unit & integration tests) verifying database integrity, multi-user isolation, Indic NLP fallbacks, and security policies.

---

## 🐳 Docker Deployment Instructions

KaryaVaani provides a production-ready, lightweight Docker configuration based on `node:22-alpine` with non-root security and persistent SQLite volume storage.

### Option A: Using Docker Compose (Recommended)

1. **Build and start the container in detached mode:**
   ```bash
   docker compose up --build -d
   ```

2. **Check container status and logs:**
   ```bash
   docker compose ps
   docker compose logs -f
   ```

3. **Access the application:**
   Open `http://localhost:3000` in your web browser.

4. **Stop the container:**
   ```bash
   docker compose down
   ```

### Option B: Using Standalone Docker CLI

1. **Build the Docker image:**
   ```bash
   docker build -t karyavaani:2.0 .
   ```

2. **Run the container with persistent volume storage:**
   ```bash
   docker run -d \
     --name karyavaani-app \
     -p 3000:3000 \
     -v karyavaani_data:/app/data \
     karyavaani:2.0
   ```

3. **Verify running container and healthcheck:**
   ```bash
   docker ps
   docker logs karyavaani-app
   ```

---

## ⚙️ Environment Variables Reference

| Variable | Default Value | Description |
|---|---|---|
| `PORT` | `3000` | Application server listening port. |
| `HOST` | `0.0.0.0` | Network binding interface (listens on all container interfaces). |
| `NODE_ENV` | `production` | Runtime mode (`development` or `production`). |
| `JWT_SECRET` | Auto-generated in production | Cryptographic key for signing user tokens. Never hardcoded in production. |
| `DB_TYPE` | `sqlite` | Database engine (`sqlite` or `postgres`). |
| `DB_SQLITE_PATH` | `/app/data/karyavaani.sqlite` | SQLite database file location inside persistent volume. |
| `DATABASE_URL` | *(Optional)* | PostgreSQL connection string (e.g. Supabase or RDS). |
| `GEMINI_API_KEY` | *(Optional)* | Google Gemini API key for online AI models. |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Model identifier for REST text conversations. |
| `GEMINI_LIVE_MODEL` | `gemini-3.8-live` | Model identifier for WebSocket live audio streaming. |
| `RATE_LIMIT_MAX_REQUESTS` | `300` | Maximum API requests allowed per 15-minute window. |

---

## 🛡️ Zero API Cost & Offline Resilience

KaryaVaani is built with high reliability safeguards:
- **Zero-Cost Operation:** If `GEMINI_API_KEY` is not provided, the application runs 100% offline using its built-in rule-based Indic Reasoning Engine.
- **Graceful Error Handling:** When an AI-dependent endpoint (such as server-side multimodal audio transcription) is requested without an API key, the server safely responds with:
  > *"AI service configuration is missing: Server audio transcription requires GEMINI_API_KEY. Please use native browser speech recognition or configure your Gemini API key."*
- **No Application Crashes:** Missing configuration keys will never cause server termination or unhandled exceptions.

---

## 🔧 Troubleshooting Guide

| Issue | Cause | Solution |
|---|---|---|
| `EADDRINUSE: Port 3000 is already in use` | Another process is occupying port 3000. | Set `PORT=3001` in `.env` or run: `PORT=3001 npm start`. |
| Microphone not capturing speech | Browser permission blocked or not on HTTPS / localhost. | Click the camera/microphone icon in the browser address bar and choose **Allow**. Web Speech API requires `http://localhost` or `https://`. |
| Voice is silent during playback | Browser autoplay policy blocked speech after async request. | Tap the central Voice Orb to prime audio. Assistant Voice Changer will automatically unlock audio output. |
| Docker permission denied on SQLite | Container non-root user cannot write to host path. | The Dockerfile automatically configures `/app/data` ownership with `chown -R node:node`. Ensure Docker named volumes are used. |

---

## 🔒 Security & Privacy Commitments

1. **No Real Action Without Explicit Consent:** The AI cannot file or submit real-world requests without explicit citizen review and approval.
2. **Multi-User Isolation:** Database queries enforce strict tenant separation; users can only view their own requests and audit trails.
3. **Secret Protection:** API keys and passwords are never exposed in client bundles or public endpoints.
