# TalentForge AI — Authenticated AI Career Coach

Production-ready AI app for `#AccelerateAIwithCloudRun` — built with Firebase Auth, Firestore, Gemini via AI Studio, and Cloud Run.

**Live URL:** `https://talentforge-ai-XXXXX-uc.a.run.app` (replace after deploy)
**Demo Video:** Add LinkedIn/X post link with `#AccelerateAIwithCloudRun`

## What it does (Beyond Personal Journal)

TalentForge is not a generic journal. It's a career coach with 4 Gemini-powered modes, all user-isolated:

1. **Resume Review** — ATS score + missing keywords + bullet rewrites
2. **Cover Letter Generator** — tailored 250-word letter from resume + JD
3. **Gap Analysis** — 30-60-90 day learning plan
4. **Mock Interview** — chat with a strict hiring manager (one question at a time, feedback after each answer)

History is persisted per-user in Firestore and deletable. All AI calls are server-side via Cloud Run.

## Architecture

```
[ Vite React ] --Firebase Auth (Google SSO)--> [ Express on Cloud Run ]
       |  Bearer ID Token                          | verifyIdToken (Admin SDK)
       |                                          |--> Gemini 1.5 Flash (AI Studio system instructions)
       |                                          |--> Firestore (users/{uid}/applications)
```

- **Frontend:** `frontend/` — Vite + React 19 + React Router + Firebase Client SDK + Tailwind 3
- **Backend:** `backend/` — Express 5 + Firebase Admin + `@google/generative-ai` — serves frontend `dist` (single Cloud Run service)
- **Security:** Firestore rules `users/{uid}` isolation, `authMiddleware` on all `/api/*`, `helmet`, `cors`, API key only on server (Secret Manager), no client exposure
- **Stability:** Input validation, try/catch on Gemini, loading/error UI, `morgan` logging, health checks

## Gemini AI Studio — Custom Instructions

Exported from AI Studio and stored in `backend/src/services/gemini.js:17`:

- `resumeReview`, `coverLetter`, `gapAnalysis`, `mockInterview` — each has a dedicated systemInstruction Tuned in AI Studio > "Create Prompt" > System Instructions > copy here.
- Model: `gemini-1.5-flash` (override via `GEMINI_MODEL`)

To edit: open AI Studio -> New Prompt -> paste instruction -> test -> copy to `SYSTEM_INSTRUCTIONS`.

## Firestore Security Rules

`firestore.rules:3`

```js
match /users/{userId}/{document=**} {
  allow read, write: if request.auth != null && request.auth.uid == userId;
}
```

Deploy: `firebase deploy --only firestore:rules`

## Local Development

### 1. Firebase Setup
- Create Firebase project -> Enable Authentication (Google provider) -> Enable Firestore
- Create Web App -> copy config to `frontend/.env`
- Generate Service Account JSON (Project Settings > Service Accounts) -> set as `FIREBASE_SERVICE_ACCOUNT` or `GOOGLE_APPLICATION_CREDENTIALS`

### 2. Env Files

`frontend/.env`
```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_API_URL=http://localhost:8080
```

`backend/.env` (see `backend/.env.example`)
```
PORT=8080
GEMINI_API_KEY=AIza... (from AI Studio)
GEMINI_MODEL=gemini-1.5-flash
FIREBASE_PROJECT_ID=...
FIREBASE_SERVICE_ACCOUNT={"type":"service_account",...}
```

### 3. Run
```bash
cd frontend && npm install && npm run dev   # :5173
cd backend && npm install && npm run dev    # :8080
```
Or production single-service: `cd frontend && npm run build && cd ../backend && npm start` -> http://localhost:8080

## Deployment to Cloud Run

`gcloud` + Docker (single service serves both):

```bash
# Build
gcloud builds submit --tag gcr.io/PROJECT_ID/talentforge-ai

# Deploy with secrets (recommended: Secret Manager for GEMINI_API_KEY & FIREBASE_SERVICE_ACCOUNT)
gcloud run deploy talentforge-ai \
  --image gcr.io/PROJECT_ID/talentforge-ai \
  --platform managed --region us-central1 --allow-unauthenticated \
  --port 8080 \
  --set-env-vars GEMINI_MODEL=gemini-1.5-flash,FIREBASE_PROJECT_ID=PROJECT_ID \
  --set-secrets GEMINI_API_KEY=gemini-key:latest,FIREBASE_SERVICE_ACCOUNT=firebase-sa:latest

# Test
curl https://talentforge-ai-XXXXX.run.app/health
```

Alternative: `docker build -t talentforge-ai . && docker run -p 8080:8080 --env-file backend/.env talentforge-ai`

## Evaluation Checklist

- [x] Authenticity: 4 custom AI modes, interview chat with history — beyond starter lab
- [x] Usability: Google SSO, protected routes, error-free flows
- [x] Stability: Server verifies token, handles Gemini failures, client loading states, health endpoint
- [x] Security: Per-user Firestore paths, API keys server-only, `helmet`, ID token auth

## Submission Links (fill after deploy)

- Cloud Run URL:
- Social Post (with #AccelerateAIwithCloudRun):
- Repo: this GitHub URL

## License
MIT
