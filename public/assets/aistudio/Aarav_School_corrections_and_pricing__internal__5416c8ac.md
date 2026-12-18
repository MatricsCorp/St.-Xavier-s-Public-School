# Aarav School: corrections and pricing (internal)

Dec 17, 2026 · @Matrics Corporation

Internal working paper for Matrics Corporation. Do not send this to the school.

## What to charge

Quote ₹65,000 for Option 2, the core school system, and do not go below ₹52,000. Its yearly running charge is ₹18,000 from the second year. Every option includes the first year’s running costs.

| Option | What the school gets | Quote (one time) | Lowest price | Yearly, from year 2 | 3-year total |
| --- | --- | --- | --- | --- | --- |
| 1. Website | Corrected Hindi and English website, working enquiries | ₹18,000 | ₹12,000 | ₹6,000 | ₹30,000 |
| 2. Core school system (recommended) | Option 1 plus login, students, attendance, fees, exams, certificates, parent portal | ₹65,000 | ₹52,000 | ₹18,000 | ₹1,01,000 |
| 3. Complete system | Option 2 plus WhatsApp alerts, staff, library, transport, AI assistant | ₹95,000 | ₹72,000 | ₹30,000 | ₹1,55,000 |

Three points to hold in the negotiation:

- **Keep ownership of the software.** The school gets the right to use it and owns its data. You can then sell the same system to other schools, which is where the real profit is.
- **Give a discount only in exchange for something**, such as full advance payment or an introduction to another school.
- **Messages are never included.** WhatsApp and SMS are charged at actual cost.

## Corrections list

There are 47 corrections, about 55.5 working days in all. Group A is needed for every option, group B for Options 2 and 3, and group C only for Option 3. Days are estimates for one developer using AI coding tools. The live site, the GitHub code and the server logic were checked on 17 December 2026.

### A. Website and setup (9 days)

| No. | Correction | What happens now | Days |
| --- | --- | --- | --- |
| A1 | Save admission enquiries and alert the office | Saved only in the parent’s browser, but the page says the office will call | 1.5 |
| A2 | Put the admin area behind a login | “Open School OS” opens as Super Administrator for anyone | 1 |
| A3 | Replace the virtual tour video | It shows a mock-up of this website, not the campus | 0.25 |
| A4 | Use real campus photos | One photo carries another school’s board (शास. प्राथ. शाला, बेलतरा), and the Hindi text calls the photos real | 0.5 |
| A5 | Remove claims that cannot be proved | Sample parents as testimonials, “100% Happy Parents”, “Top-Rated”, “12:1” | 0.25 |
| A6 | Correct phone, email and principal’s name, and make them tappable | Placeholders; the email domain anps-nagarda.org is not registered | 0.25 |
| A7 | Show fees for all 11 classes | Only 5 classes are listed, with unconfirmed amounts | 0.25 |
| A8 | Let the office edit events and notices | 15 October event still “upcoming”; notice dates change every day | 0.75 |
| A9 | Remove or correct welfare, bus and library figures | ₹45,000, ₹11,600, 1 bus and 16+ come from sample data | 0.25 |
| A10 | Use one school name everywhere | Logo says Aarav Public School, text says Aarav National Public School | 0.25 |
| A11 | Change admissions to session 2027-28 | Still asks parents to apply for 2026-27 | 0.25 |
| A12 | Save newsletter sign-ups, or remove the form | Says “Subscribed” but saves nothing | 0.25 |
| A13 | Correct the Google and WhatsApp preview | Title says “School OS” and there is no image | 0.25 |
| A14 | Add a privacy notice and parent consent | None on the enquiry form | 0.5 |
| A15 | Reduce the first-visit download | About 8.5 MB is stored in the background | 1 |
| A16 | Fix section links and popup closing | Shared links open at the top; Esc does not close the tour | 0.25 |
| A17 | Set up domain, hosting and daily backups | Vercel address, no automatic backups | 0.75 |
| A18 | Clean the GitHub repo | Public, shows the admin email and the project prompt; no README; `npm install` fails; documents overstate what works | 0.5 |

### B. Core school system (31.5 days)

| No. | Correction | What happens now | Days |
| --- | --- | --- | --- |
| B1 | Real login for staff and parents, with roles stored safely | Anyone can pick any of 11 roles from a menu | 2.5 |
| B2 | Save every record in the online database | All records stay in one browser and are lost if it is cleared | 6 |
| B3 | Complete and test the database rules | 11 record types have no rules, student records would be rejected, and deactivated staff keep access | 2.5 |
| B4 | Make offline sync real | Clears the queue and says “Synced” without uploading | 1 |
| B5 | Start empty and import students from Excel | Sample students are built in and there is no import | 2 |
| B6 | Add a fee editor for every class | LKG, UKG, 1, 2, 6 and 7 show ₹0 due, with no screen to add fees | 1.5 |
| B7 | Keep fees year by year and carry old dues forward | Last year’s payments reduce the new year’s fee, and old dues vanish | 2 |
| B8 | Unique receipt, application and voucher numbers | Two devices would create the same number | 1 |
| B9 | Make date of birth compulsory and stop pre-filling | Website enquiries get 1 Jan 2018; office form starts at 15 Jun 2017 with document boxes ticked | 0.5 |
| B10 | Link brothers and sisters to one parent | Every new admission creates a separate guardian | 1 |
| B11 | Set subjects by class | The same four subjects for Nursery to Class 8 | 1 |
| B12 | Start the marks form blank | Opens with 78, 72, 84 and 80 already filled | 0.25 |
| B13 | Print real attendance on report cards | Every new result prints 92% | 0.25 |
| B14 | Proper Transfer Certificate format | Prints the Bonafide wording, with no leaving date, reason or dues | 1 |
| B15 | Use Indian date and time | The date changes at 5:30 AM, and a page left open keeps the old date | 0.5 |
| B16 | Secure parent document links | The app never checks the link’s signature | 1 |
| B17 | Make classes, sections, grading and holidays editable | The banner says they are editable, but Settings has only six fields and three switches | 1.5 |
| B18 | Complete the Hindi version of admin and parent screens | Hindi mode still shows many English labels | 2 |
| B19 | Keep a permanent log of every change | The log stays in the browser unless someone signs in | 0.5 |
| B20 | Test on low-cost phones, staff trial, training and manual | Not done | 3.5 |

### C. Extra modules (15 days)

| No. | Correction | What happens now | Days |
| --- | --- | --- | --- |
| C1 | Build real WhatsApp sending with approved templates and delivery status | The server replies “sent” but never contacts WhatsApp | 4 |
| C2 | Fix the check on incoming WhatsApp messages | Rejected a Hindi test message | 0.5 |
| C3 | Put the server online with login checks and limits | All server addresses return 404; AI and link functions have no login | 1.5 |
| C4 | Switch on the AI assistant with a monthly limit | Cannot work without the server | 1 |
| C5 | Add staff and edit their details and salary | No way to add staff or change a salary | 2 |
| C6 | Library: add, issue and return books | View only | 1.5 |
| C7 | Transport: add routes and assign students | View only | 1 |
| C8 | Automatic fee reminders and daily summary | Run only when someone presses a button | 1.5 |
| C9 | Test and train for the extra modules | Not done | 2 |

## Development fee

Option 2 at ₹65,000 covers about 40.5 days of work and leaves roughly ₹14,600. The work cost below uses ₹1,200 a day, which is an assumption. Replace it with your real cost before you decide.

| Option | Days | Work cost at ₹1,200 a day | Year 1 running cost | Quote | Left over | Quote per day |
| --- | --- | --- | --- | --- | --- | --- |
| 1. Website | 9 | ₹10,800 | ₹1,099 | ₹18,000 | ₹6,101 | ₹2,000 |
| 2. Core system | 40.5 | ₹48,600 | ₹1,799 | ₹65,000 | ₹14,601 | ₹1,605 |
| 3. Complete system | 55.5 | ₹66,600 | ₹2,799 | ₹95,000 | ₹25,601 | ₹1,712 |

The quote sits at the freelance average and far below a custom agency build:

| What the school could buy instead | Price |
| --- | --- |
| [A web-based school ERP from a freelancer](https://www.freelancer.com/projects/web-development/Web-Based-School-ERP-Development.html) | Average bid ₹65,189 across 119 bids |
| [A ready-made school ERP on rent, up to about 500 students](https://inkwelly.com/en/articles/school-erp-per-student-pricing-india) | ₹20,000 to ₹75,000 a year, or ₹100 to ₹250 per student a year |
| [A custom multi-branch ERP built from scratch](https://roydigital.in/blog/school-app-development-cost-india-2026) | ₹3 lakh to ₹25 lakh |

For a school of 250 students, Option 2 works out to about ₹135 per student a year over three years. That is inside the rental range, and the school also gets its own branded website.

Three add-ons are priced separately in the quotation: SMS setup ₹4,000 (2 days), online fee payment ₹7,500 (3 days) and a Play Store app ₹6,000 (2 days).

## Running costs

The direct cost of Option 2 is only about ₹2,100 a year if hosting moves from Vercel to Firebase. Most of the ₹18,000 yearly charge therefore pays for your support time.

| Item | Yearly cost | How it is worked out |
| --- | --- | --- |
| .in domain | ₹599 first year, then ₹899 | GoDaddy prices on 17 December 2026, before any tax; aaravnationalpublicschool.in and anpsnagarda.in were available |
| Hosting, database and login | ₹0 expected; keep ₹1,200 (Option 1: ₹500) | [Firebase](https://firebase.google.com/pricing) gives 50,000 reads and 20,000 writes a day free; the allowance covers [backups](https://firebase.google.com/docs/firestore/backups), which need the paid plan, and extra use |
| AI assistant (Option 3) | About ₹900; keep ₹1,000 | 20 questions a school day on [Gemini 3.1 Flash-Lite](https://ai.google.dev/gemini-api/docs/pricing), at ₹92.1 to the dollar |
| WhatsApp (Option 3) | About ₹3,730, paid by the school | 250 students × 10 messages × 11 months at [₹0.1357 with GST](https://kailvex.com/insights/whatsapp-business-api-pricing-india/) |
| SMS (add-on) | ₹5,900 registration plus ₹0.11 to ₹0.25 per SMS and GST, paid by the school | [Fast2SMS](https://www.fast2sms.com/dlt-registration) lists the registration as yearly; some providers call it one-time, so check the portal |

What is left each year after direct costs, from year 2:

| Option | Yearly charge | Direct cost | Left for support and profit | Support promised |
| --- | --- | --- | --- | --- |
| 1. Website | ₹6,000 | ₹1,399 | ₹4,601 | 1 hour a month |
| 2. Core system | ₹18,000 | ₹2,099 | ₹15,901 | 3 hours a month |
| 3. Complete system | ₹30,000 | ₹3,099 | ₹26,901 | 5 hours a month |

- **Move off Vercel.** Its [free plan](https://vercel.com/docs/plans/hobby) is for non-commercial use. The paid plan is $20 a month, about ₹22,100 a year, which is more than the whole Option 2 yearly charge. Check which plan your account is on.
- **Reduce the download first (A15).** Firebase allows 360 MB of free transfer a day. At 8.5 MB a visit, that is only about 42 new visitors.
- **Use the paid Gemini tier.** Google uses free-tier content to improve its products, so the free tier is not suitable for student data.
- **Prefer WhatsApp to SMS.** Long Hindi messages count as several SMS.

## Before sending the quotation

- [ ] Confirm the number of students. The price covers up to 300, and the examples use 250.
- [ ] Confirm who signs and pays: the school or A New Hope Welfare Foundation.
- [ ] Check that the Udyam name change to Matrics Corporation is complete. If not, add your own name as proprietor wherever the business name appears.
- [ ] Confirm with an accountant that GST registration is still not needed. The quotation says no GST is charged.
- [ ] Add your bank or UPI details for the advance.
- [ ] Read the terms and change anything you do not want to promise, especially support hours and data handover.
- [ ] Have a lawyer check the parent consent wording. India’s rules on [children’s data](https://www.barandbench.com/amp/story/law-firms/view-point/meity-notifies-final-digital-personal-data-protection-rules-2025) apply from 13 May 2027 and need verifiable consent from a parent or guardian.

## Sources

Prices were read on 17 December 2026.

- [Freelancer: web-based school ERP project](https://www.freelancer.com/projects/web-development/Web-Based-School-ERP-Development.html)
- [Inkwelly: school ERP per-student pricing](https://inkwelly.com/en/articles/school-erp-per-student-pricing-india)
- [Roy Digital: school app development cost 2026](https://roydigital.in/blog/school-app-development-cost-india-2026)
- [Firebase pricing](https://firebase.google.com/pricing) and [Firestore backups](https://firebase.google.com/docs/firestore/backups)
- [Vercel Hobby plan](https://vercel.com/docs/plans/hobby)
- [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing)
- [Kailvex: WhatsApp API rates in India](https://kailvex.com/insights/whatsapp-business-api-pricing-india/)
- [Fast2SMS: DLT registration](https://www.fast2sms.com/dlt-registration)
- [YCharts: US dollar to rupee](https://ycharts.com/indicators/us_dollar_to_indian_rupee_exchange_rate), 92.10 on 16 December 2026
- [Bar and Bench: DPDP Rules 2025](https://www.barandbench.com/amp/story/law-firms/view-point/meity-notifies-final-digital-personal-data-protection-rules-2025)
- [Aarav repository on GitHub](https://github.com/MatricsCorp/aarav), commit 92328ec
