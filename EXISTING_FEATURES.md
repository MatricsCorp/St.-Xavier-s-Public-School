# Existing Features Classification

Every feature evaluated against the repository state prior to School OS transformation:

| Feature Area | Pre-Audit Status | Post-Implementation Status |
| :--- | :--- | :--- |
| Vite + React 19 + Tailwind CSS v4 Build Pipeline | Fully implemented | Route-level lazy loading + Express server with Firebase ID token verification |
| TypeScript Strict Tooling (`tsc --noEmit`) | Fully implemented | Preserved & verified |
| Icon Library (`lucide-react`) & Motion (`motion`) | Installed | Used cleanly with `prefers-reduced-motion` |
| Student Information System (SIS) | Missing | Implemented with permanent ID, CSV bulk import, sibling linking, Start Clean reset |
| Assisted & Online Admissions | Missing | Implemented (enquiry -> application -> checklist -> enrollment & class subject binding) |
| Academics (Sessions, Classes, Timetable, Homework/Diary) | Missing | Implemented with class-wise subject lists, conflict detection, IST dates |
| Daily Attendance & Offline Queue | Missing | Implemented with duplicate guard, offline queue sync, absent alerts |
| Fee Collection, Immutable Receipts & Accounting | Missing | Implemented with session isolation, prior-session arrears, Cash/UPI/Bank, Class Fee CRUD |
| Examinations & Printable Bilingual Report Cards | Missing | Implemented with class-wise dynamic subjects, Transfer Certificate details, Principal gate |
| Parent Communication Hub (WhatsApp/SMS/Call/Print) | Missing | Meta WhatsApp Cloud API endpoint + Test Mode fallback, IST scheduler, 24h Hindi/English self-service |
| Mobile-First Parent Portal | Missing | Guardian-isolated child view, HMAC-signed document links, leave requests |
| Staff HR & Payroll | Missing | Profiles, add staff, inline salary adjustment, attendance, leaves, salary slips |
| Notices, Visitors, Inventory, Library, Transport | Missing | Full add/issue/return/route-assign workflows toggleable in Settings |
| A New Hope Welfare Foundation Ledger | Missing | Isolated financial & role ledger |
| Bilingual Hindi/English AI School Assistant | Missing | Authenticated `/api/ai/assistant` with monthly quota cap & usage meter |
| School Institutional Constants (Classes, Fees, Holidays, Events) | Requires institutional confirmation | Editable in School Settings with website event management |
