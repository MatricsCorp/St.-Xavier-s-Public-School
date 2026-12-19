# Security Audit & DPDP Compliance Summary

## Key Safeguards Enforced in This Repository
1. **Children's Data Protection (India DPDP Act Principles)**:
   - Zero public endpoints expose student names, photographs, phone numbers, attendance, or marks.
   - Sensitive identifiers such as Aadhaar are NOT collected or stored by default.
   - Guardian data access is scoped to linked children (`guardianUid == request.auth.uid`) in both UI queries and Firestore Security Rules.
2. **Backend-Enforced RBAC & Identity Integrity**:
   - All Firestore reads/writes verify `request.auth != null && request.auth.token.email_verified == true`.
   - Role elevation by non-admins is blocked at the database rule level; self-created accounts default strictly to `guardian`.
   - Academic staff (`teacher` / `class_teacher`) cannot modify `guardianUid`, `guardianId`, or parent contact numbers on student records; only leadership/office staff (`isAdmissionsStaff()`) can update those fields.
   - Notification reads/writes exclude `librarian` and `transport_manager` roles; `leave_requests` requires `isSchoolEmployee()`, `status == 'pending'`, and schema validation.
   - Server endpoints (`/api/ai/assistant`, `/api/ai/usage`, `/api/integrations/dispatch`, `/api/portal-links/sign`) verify caller roles from Firestore using the caller's own Firebase ID token rather than trusting client-supplied role fields.
3. **Financial & Audit Immutability**:
   - `/fee_transactions`, `/foundation_records`, and `/audit_logs` disallow `update` and `delete` for every role.
   - Reversals and adjustments append traceable contra-entries referencing the original receipt number.
4. **Server-Side Secret Isolation & Portal Link Signing**:
   - `GEMINI_API_KEY`, `PORTAL_LINK_SECRET`, and external messaging credentials exist solely in server-side `process.env` and are never shipped to the client bundle.
   - `server.ts` enables `trust proxy`, trims `/api/health` output, validates `PORTAL_LINK_SECRET` at startup (minimum 16 chars, no placeholder defaults), and verifies Meta WhatsApp webhook signatures against raw request bytes.
   - Signed parent portal links are verified against `data.payload.docType`, `data.payload.docId`, and `data.payload.guardianId`.
5. **Shared-Computer Storage Hygiene & Data Retention**:
   - Signing out clears cached school records and pending offline drafts from browser `localStorage` immediately.
   - Academic and financial ledgers are retained in Firestore; student lifecycle uses status transitions (`transferred`, `withdrawn`, `graduated`) rather than destructive deletion.

## Known Limitations & Go-Live Requirements Not Covered by Static Checks
- `eslint` currently validates `firestore.rules` via `@firebase/eslint-plugin-security-rules`; application TypeScript files are type-checked via `tsc --noEmit`.
- `firestore.rules.test.ts` performs static pattern assertions on the rules text and does **not** replace role-by-role testing against the live Firebase Emulator.
- Before broad production launch (1,800+ students): migrate workspace loading to paginated/date-scoped queries with Firestore offline cache, move student health/notes to a restricted sub-collection, configure Firebase App Check (reCAPTCHA) for public forms, run on a school-owned Firebase project without the bootstrapped super admin email, and purge historical commits containing earlier internal docs.

