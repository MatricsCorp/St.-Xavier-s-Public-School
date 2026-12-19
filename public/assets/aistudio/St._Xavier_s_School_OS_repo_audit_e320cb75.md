# St. Xavier’s School OS repo audit

Dec 18, 2026 · @Matrics Corporation

## Summary

The repo is fine to present: it builds, all 70 tests pass and every landing design carries a demo label. It is not ready to go live. Five issues would expose student data or break the system once 1,800 students and a full year of records are in it.

Audited at commit `146e035` (18 Dec 2026, 23:29 IST) of MatricsCorp/St.-Xavier-s-Public-School. The OS screens need Google sign-in to the school’s Firebase project, which this audit could not reach, so OS findings come from the code.

| Area | Rating | Main finding |
| --- | --- | --- |
| Build and tests | Good | Type check clean, 70/70 tests pass, 0 known package vulnerabilities |
| Security and privacy | Blocks go-live | Any signed-in user can use the school’s messaging server; teachers can relink a child to any parent account |
| Data and scale | Blocks go-live | Every staff login downloads every record, about 380,000 by March |
| Landing pages | Needs work | Design 03 is behind the approved version; internal fact-check bar shows to visitors |
| School OS features | Needs work | Section fixed to ‘A’; marks one student at a time; Class 11–12 streams lumped |
| Performance | Needs work | Design 01 loads 7.8 MB; service worker pre-downloads 4 MB |
| Accessibility and SEO | Needs work | Contrast and label errors; no noindex on a demo using the school’s name |

**Most important before the presentation (full list at the end)**

1. Parent portal links: every correctly signed link is rejected as invalid, so the parent-link demo fails.
2. Hide the Management Preview bar (“Fact-check 0/12”) from visitors, or show it only in presentation mode.
3. Update design 03 to the approved version: no card or menu edges, hero fading into the next section.
4. Confirm the names shown as fact (Chairman Pramod Jha, Director Pranjal Jha, Manager Dr. D.K. Anand, Principal Rita Mukherjee), and remove the salary from the principal’s sample staff record.
5. Use one address everywhere: designs 01–02 say “Ward No. 26/32”, the school’s site says “Ward No. 32”.
6. Add a section picker to attendance, homework and timetable.

## Repo and build health

The code builds and type-checks cleanly, but the automated checks prove less than the repo’s own docs claim.

| Check | Result |
| --- | --- |
| Type check (`tsc --noEmit`) | 0 errors |
| Tests (`tsx --test`) | 70 of 70 pass, 13 test files |
| Firestore rules tests | Only search the rules text for patterns; they never test who can read or write with the Firebase emulator |
| ESLint | Config ignores all of `src/` and `server.ts`; only the rules file is linted. `npm run lint` actually runs `tsc` |
| `npm audit` (production packages) | 0 known vulnerabilities |
| Install | `npm install` works with peer warnings (TypeScript 7 vs `@typescript-eslint` wanting below 6.1). Repo tracks `bun.lock` but no `package-lock.json`, so npm and bun installs can differ |
| Production build | 1 second; `dist` is 17 MB; largest scripts are Firebase 562 KB and app 480 KB (173 KB and 130 KB gzipped) |
| Code size | 31,755 lines of TypeScript; `useSchoolStore.ts` is 2,865 lines and `StudentProfile360View.tsx` 1,848, hard to change safely |
| Project metadata | `package.json` name is still `react-example`, version 0.0.0 |
| CI | None: no workflow runs tests or the build on push |

**Git history.** The latest commit removed the internal Aarav pricing note, the landing brief and a WhatsApp video from `public/`, but they are still in the history (commit `346deb1`). The repo is private, so this matters only if it is shared with the school, a new developer or made public. Rewrite the history before that.

## Security and privacy

The base is sound, but three server routes trust any Google login and the student rules let any teacher hand a child’s records to another account. Anyone can sign in and register as a guardian, so “signed in” is not a staff check.

| # | Finding | Severity | Fix |
| --- | --- | --- | --- |
| 1 | `/api/integrations/dispatch` checks only for a valid Google login, not the caller’s role. Once live WhatsApp/SMS keys are set, a self-registered parent could send messages to any number from the school’s account | High | Look up the caller’s role in `users/{uid}` on the server; allow staff only |
| 2 | Student update rule lets any teacher or office user change every field, including `guardianUid`. That account then reads the child’s fees, attendance and results | High | Only leadership or office may change `guardianUid`, and only through an approved guardian claim |
| 3 | `/api/portal-links/sign` has no role check: anyone signed in can mint a valid link for any document and guardian ID | Medium | Staff only, and check the document belongs to that guardian |
| 4 | AI assistant trusts the `role` the browser sends, so anyone signed in can claim “principal”. The 500-a-month cap is held in memory and resets when the server restarts | Medium | Read the role from Firestore; keep the usage count in Firestore |
| 5 | Every staff role, including librarian and transport manager, can read every student’s full record, including health profile, observation notes and accessibility notes | Medium | Move health and notes to a sub-collection readable by class teacher and leadership only |
| 6 | Teachers can mark attendance and enter marks for any class, not only their assigned classes | Medium | Check `assignedClasses` in the rules |
| 7 | Any staff role can queue messages to any parent and read every notification, with parent phone numbers | Medium | Limit create and read to leadership, office and the class teacher |
| 8 | The whole school’s data is cached in browser storage while signed in. Sign-out now clears it, but closing the browser does not | Medium | Use the Firestore offline cache or session-only storage on shared office computers |
| 9 | Super admin is hard-coded to `upendra.matrix@gmail.com` in the rules and the app, so the school cannot own its system without a code change | Medium | Bootstrap the first admin once, then manage roles in the `users` collection |
| 10 | Enquiry and newsletter forms accept unlimited anonymous writes; App Check and reCAPTCHA are not set up (`recaptchaSiteKey` is empty) | Low | Turn on Firebase App Check with reCAPTCHA |
| 11 | Any self-registered guardian can read homework, timetables and class notices for every class | Low | Filter by the classes of the guardian’s linked children |
| 12 | `leave_requests` accepts a write from any signed-in user, with no field checks | Low | Staff only, with a schema check |
| 13 | `/api/health` tells anyone which integrations are configured; rate limits are per IP, in memory, with no `trust proxy` setting | Low | Trim the health output; set `trust proxy` and use a shared rate limiter |

**Already right:** default-deny rules, verified email required, users cannot raise their own role, fee and audit ledgers cannot be edited or deleted, the portal signing secret is now required at startup, and the WhatsApp webhook checks its signature against the raw request.

**The repo’s `SECURITY_AUDIT.md` overstates.** It says guardian access is strictly scoped and that ESLint security checks pass with zero findings. Finding 2 breaks the first claim, and ESLint does not scan the app code.

## Data model and scale

The OS will slow down and then stop working during its first year at 1,800 students. Every staff login downloads every record in 20 collections, and the app then copies all of it into browser storage.

By March, attendance alone is about 1,800 students × 200 school days = 360,000 records. With results and fee receipts, one staff login reads about 380,000 documents. That is more than 7 days of Firestore’s free allowance of 50,000 reads a day ([Firebase pricing](https://firebase.google.com/docs/firestore/pricing)). With 90 staff signing in daily it is about 34 million reads a day, and a phone will take minutes to open the app or crash.

| Issue | What happens at 1,800 students | Severity | Fix |
| --- | --- | --- | --- |
| Staff login reads whole collections (`loadSchoolWorkspaceFromFirestore`) | \~380,000 reads per login by March | High | Query by class, date range and page; keep daily summary counts for dashboards |
| Whole state written to `localStorage` on every change | Browser storage holds about 5 MB; a year of records is far larger, so saves fail silently and each save freezes the page | High | Use the Firestore offline cache or IndexedDB, and store only the open class |
| Sample data stays when a collection is empty (`remote.students ?? prev.students`) | A new school, or a parent with no linked child, sees the 6 demo students; staff edits on them write fake records into the live database | High | Start live accounts from an empty state; keep sample data for demo mode only |
| One `guardianUid` per student | Only one parent can sign in for a child | Medium | Store a list of guardian IDs |
| Parent sign-in is Google only, with a verified email | Parents with only a phone number cannot use the portal | Medium | Add phone OTP sign-in |
| Messages are sent one at a time from the browser; the server allows 80 a minute | A notice to 1,800 parents takes 23 minutes or more, with the page left open | Medium | Queue the send on the server and send in batches |
| Marks are entered one student at a time | About 1,800 forms for each exam | Medium | Class-wise marks grid with one save |
| Rules let teachers change only percentage, grade and status on a result | A teacher cannot correct a wrongly entered mark | Medium | Allow `marks` edits while the result is a draft |
| Student list renders every student, with no paging | Slow filtering on office computers | Low | Page or virtualise the list |

Student CSV import already exists, which helps with the first upload. Each row is saved as a separate write, so 1,800 rows take a while but work.

## Landing pages

All three designs now say they are a demo with sample data, which fixes the biggest earlier risk. The open items are an internal bar that visitors see, an out-of-date design 03, and facts that still need the school’s confirmation.

| Design (`?variant=`) | Opens with | Downloaded on opening, desktop / phone | Biggest files |
| --- | --- | --- | --- |
| 01 Campus Canvas (`campus_canvas`) | “Where Curiosity Meets Bright Futures” | 7.8 MB / 7.8 MB | Campus diorama PNG 1.2 MB, owl mascot PNG 1.0 MB, three photos of 0.85–0.95 MB |
| 02 Campus in Motion (`campus_in_motion`) | “The day never stands still” | 2.6 MB / 2.6 MB | Robotics lab photo 0.84 MB |
| 03 Silver Jubilee Night (`horizon_digital_campus`) | “Every Child is a World of Possibilities.” | 4.1 MB / 3.5 MB | Campus video 1.7 MB, loaded before anyone scrolls to it |

- **Management Preview bar shows to every visitor.** It reads “3 themes · Live School OS fact-check sync” and “Fact-check 0/12”, above the demo strip. On a phone, three bars stack above the school’s logo. Keep it for the presentation, but hide it on any link the school or parents will open.
- **Design 03 is an older version.** The headline panel, the 25+ card, the five cards and the menu bar still have glass edges. The approved page in MatricsCorp/St-Xaviers-Korba-Landing has no edges, and its hero fades into the next section.
- **Names shown as fact.** Designs 01–02 name Chairman & Founder Pramod Jha, Director Pranjal Jha, Manager Dr. D.K. Anand and Principal Rita Mukherjee. The school’s current website honours its founder, Smt. Babli Jha. Confirm every name and role with the school before showing.
- **Two addresses.** Designs 01–02 say “Ward No. 26/32”; the school’s website and design 03 say “Ward No. 32”.
- **Figures still pending.** 62 classrooms, 7 labs (135 m²), 12,909 sq.m. campus and a 260 m² library are marked as pending; keep them marked until the school confirms.
- **The whole app loads for a visitor.** Every landing page downloads the Firebase SDK and about 1 MB of app script, and opens a Firestore connection, before the visitor does anything.
- **Search engines.** There is no `noindex` tag, so a deployed demo with the school’s name could appear in Google next to the real site.

## School OS features

The OS covers far more than most school systems at this stage. The gaps that matter for Xavier’s are sections, Class 11–12 streams and bulk entry. This table is from the code; the screens were not opened.

| Module | In the code | Gaps |
| --- | --- | --- |
| Dashboard | Collections by payment mode, attendance and alerts | Built on whole-collection loads (see Data model) |
| Students and admissions | Admissions, 360° profile, siblings, promotions, transfer certificates, CSV import | No paging in the student list |
| Attendance, homework, timetable | Daily marking, homework with diary flag, timetable slots | No section picker: attendance lists every section of a class in one roll (all of Class 5 together), and homework and timetable always save as section 'A' (`AcademicsAttendanceView.tsx` lines 116, 148, 168) |
| Exams and documents | Marks entry, approval before publishing, printable report cards | One student per form; Class 11–12 subjects are one lumped item, “Mathematics / Biology”, so Science, Commerce and Humanities streams are missing |
| Fees and accounting | Receipts, reversal entries, expenses, CSV export | No online payment; `UPI_MERCHANT_VPA` is in the env template but no code uses it |
| Communication | Official WhatsApp API, cost dashboard, consent, manual share centre | Sends from the browser one message at a time |
| HR, campus and welfare | Staff, salary fields, leave, visitors, inventory, library issue, transport routes, society welfare ledger | Leave requests open to any signed-in user (see Security) |
| Parent portal | Sibling switching, notices, published results, fees | Signed links always rejected (next paragraph); Google sign-in only |
| AI assistant | Gemini on the server, monthly cap | Role taken from the browser; cap resets on restart |
| Fact-check editor | Management confirms each claim shown on the landing page | Shows “0/12” to public visitors |

**Parent portal links are broken.** The server returns the checked link details inside `payload`, as `docId`, but the app looks for top-level `docType` and `refId`. A correctly signed link therefore always shows “Portal document link expired or invalid”. A test with a valid token confirmed this. The fix is a few lines in `src/App.tsx`, around line 150.

**Sample records to change.** The sample principal “Rita Mukherjee” has a salary of ₹42,000 plus ₹4,000 allowances and the school’s real phone number, 8602000199. Sample parents use real-looking mobile numbers in the 98261 series. Use clearly fake numbers, and never show a real person’s salary in a demo.

## Performance

A parent on mobile data downloads between 2.6 MB and 7.8 MB to see the home page, and the app then fetches up to 4 MB more in the background. Most of that is unoptimised images and scripts the landing page does not need.

- **Scripts on every visit:** about 1.4 MB of minified script (about 400 KB gzipped): app 480 KB, Firebase 562 KB, React 205 KB and the animation library 118 KB. A landing page does not need Firebase until someone signs in or sends the form.
- **Background download:** the service worker pre-downloads 33 files, 4.0 MB, on the first visit. These include the 1.2 MB campus diorama and the 1.0 MB owl, even for visitors who never see design 01.
- **Images:** ten photos and illustrations in the build are 0.45–1.2 MB each, as JPG or PNG. Converting them to WebP at two sizes, and loading the ones lower down only when scrolled to, would cut design 01 from 7.8 MB to roughly 1.5 MB.
- **Video:** design 03 downloads its 1.7 MB video when the page opens. Loading it only when the section comes into view saves that on every visit.
- **Old asset folder:** `public/assets/aistudio/` still ships the 2.5 MB Campus in Motion video, which design 02 uses. Move it next to the other landing assets so the old `aistudio` folder can go.
- **Build size:** `dist` is 17 MB in total.

## Accessibility, SEO and content

The pages are in decent shape: every image has alt text and each design has one clear main heading. An automated check (axe-core 4) found a few errors on each design, all quick to fix.

| Check | 01 Campus Canvas | 02 Campus in Motion | 03 Silver Jubilee Night |
| --- | --- | --- | --- |
| Text with too little contrast (serious) | 8 elements | 0 | 0 |
| Button label differs from its visible text, so voice control cannot press it (serious) | 3 | 2 | 3 |
| Content outside page landmarks (moderate) | 1 | 1 | 1 |
| ARIA role not allowed on the element (minor) | 0 | 0 | 5 |
| Alt text repeats nearby text (minor) | 0 | 3 | 0 |

- **Search and sharing:** the page title and description are good and name the school, CBSE affiliation 3330048 and the 2026-27 admissions. The share image uses a relative address (`/pwa-512x512.png`), which WhatsApp and Facebook previews ignore; it needs the full URL. Add `noindex` while this is a demo.
- **Leftover text:** no “Aarav” or “Xt. Xavier’s” text remains in the app; the only “Aarav” is a test record name.
- **Content to confirm with the school:** leadership names, the address, campus figures and the principal’s name (see Landing pages).
- **Language:** the page is marked as English. No code changes it when a visitor switches to Hindi, so screen readers read Hindi text with English pronunciation. Set the page language from the language toggle.

## Prioritised fix list

Eight fixes, about three developer days, make the presentation safe. The go-live list is three to four weeks, most of it the data-loading rewrite. Effort figures are rough estimates for one developer who knows the code.

| # | Fix | When | Effort | Status |
| --- | --- | --- | --- | --- |
| 1 | Read `payload.docType` and `payload.docId` in the portal link check (`src/App.tsx`) | Before presentation | 1 hour | Not started |
| 2 | Hide the Management Preview bar unless a presentation flag is in the link | Before presentation | 2 hours | Not started |
| 3 | Update design 03 to the approved no-edge version | Before presentation | Half a day | Not started |
| 4 | Confirm names, address and campus figures with the school; remove the principal’s salary and real phone from sample data; use fake parent numbers | Before presentation | 2 hours, plus the school’s reply | Not started |
| 5 | Section picker for attendance, homework and timetable | Before presentation | 1 day | Not started |
| 6 | Class 11–12 subjects by stream: Science (Maths, Biology), Commerce, Humanities | Before presentation | Half a day | Not started |
| 7 | Add `noindex`; give the share image its full URL | Before presentation | 30 minutes | Not started |
| 8 | Convert images to WebP at two sizes; load the video and lower images on scroll | Before presentation | Half a day | Not started |
| 9 | Server checks the caller’s role for messaging, portal links and the AI assistant | Before go-live | 1 day | Not started |
| 10 | Rules: only office or leadership change `guardianUid`; teachers limited to assigned classes; health notes in a restricted sub-collection; narrower notification, homework, notice and leave access | Before go-live | 2–3 days | Not started |
| 11 | Test the rules with the Firebase emulator, role by role | Before go-live | 1–2 days | Not started |
| 12 | Load data by class, date and page, with daily summary counts; stop copying the whole school into browser storage | Before go-live | 1–2 weeks | Not started |
| 13 | Start live accounts empty; keep sample data for demo mode only | Before go-live | 1 day | Not started |
| 14 | Move super admin out of the code; run on a Firebase project the school owns | Before go-live | 1 day | Not started |
| 15 | Turn on Firebase App Check for the public forms | Before go-live | Half a day | Not started |
| 16 | Remove internal files from the git history before sharing the repo | Before go-live | 1 hour | Not started |
| 17 | Fix the contrast and button-label errors; set the page language from the Hindi toggle | Before go-live | Half a day | Not started |
| 18 | Phone OTP sign-in for parents; more than one guardian per child | After approval | 3–4 days | Not started |
| 19 | Server-side message queue that sends in batches | After approval | 3–4 days | Not started |
| 20 | Class-wise marks grid; allow mark corrections while a result is a draft | After approval | 2–3 days | Not started |
| 21 | Online fee payment by UPI or a payment gateway | After approval | About 1 week | Not started |
| 22 | Lint the app code, run tests and the build on every push, split the largest files | After approval | 2–3 days | Not started |
| 23 | Load Firebase only when someone signs in or sends a form | After approval | 2 days | Not started |
