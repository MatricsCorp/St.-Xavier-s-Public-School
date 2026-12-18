# St. Xavier's Public School, Korba — School Website & Operating System

Bilingual (English / हिन्दी) public school website and complete School ERP built for **St. Xavier's Public School, I.T.I. Rampur, Korba (Chhattisgarh)** (CBSE Affiliation No. 3330048 · School Code 15245) under **Korba Development Educational Society**.

## Stack
- **Frontend**: React 19, TypeScript, Vite 8 (route-level code splitting + PWA offline support), Tailwind CSS v4
- **Backend**: Express (`server.ts`) providing authenticated API endpoints (`/api/ai/assistant`, `/api/ai/usage`, `/api/integrations/dispatch`, `/api/whatsapp/webhook`, `/api/portal-links/sign`, `/api/portal-links/verify`)
- **Database & Auth**: Firebase Authentication (Google Sign-In with `email_verified` verification) + Firebase Firestore with strict RBAC rules (`firestore.rules`)

## Environment Configuration
Copy `.env.example` to `.env` (never commit `.env`) and configure:
- `GEMINI_API_KEY`: Required for the server-side AI School Assistant (`/api/ai/assistant`).
- `APP_URL`: Deployed origin URL for signed Parent Portal document links.
- `PORTAL_LINK_SECRET`: Secret used to HMAC-sign and verify `?portal_doc=...` document URLs.
- Optional live messaging secrets: `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN`, `SMS_GATEWAY_API_KEY`, `SMS_SENDER_ID`, `EMAIL_SMTP_API_KEY`. When omitted, messaging endpoints run safely in local **Test Mode**.

## Development & Verification Commands
```bash
npm install
npm run dev          # Starts Express + Vite middleware on port 3000
npm run lint         # TypeScript + ESLint checks (including firestore.rules)
npm run build        # Production client build
```

Run automated core logic and Firestore rule tests:
```bash
npx tsx --test src/core/*.test.ts firestore.rules.test.ts
```

## Security & Roles
- Public admission enquiries and parent newsletter subscriptions write only to public-safe intake collections; student PII, attendance, fee ledgers, and marks require verified Google Sign-In.
- Staff privileges (`principal`, `accountant`, `teacher`, `office_staff`, etc.) and `super_admin` assignments are managed strictly through verified Firestore `/users/{uid}` records.
