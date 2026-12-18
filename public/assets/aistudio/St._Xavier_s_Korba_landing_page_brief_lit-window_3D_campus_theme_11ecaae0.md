# St. Xavier’s Korba landing page brief: lit-window 3D campus theme

Dec 18, 2026 · @Matrics Corporation

## The idea and the impression

The landing page shows St. Xavier’s own campus waking up in the morning, where every lit window is a class whose teacher has marked attendance. A visitor should leave believing that Xavier’s is well run, open with parents and quietly ahead in technology.

**Point of view: the page shows, it never claims.** It uses no words like “world-class”, “state-of-the-art” or “best school in Korba”. The proof is the school’s real building, its real school day and the software that runs it.

| Visitor | What they should feel | What on the page does it |
| --- | --- | --- |
| Parent of a current student | “I will know how my child’s day went.” | One school day section, parent app screens |
| Parent seeking admission | “This school is organised, calm and modern.” | 3D campus, clean layout, admissions section |
| Principal and management | “That is our campus, and no school site in Korba looks like this.” | Their own building modelled, their crest, their timetable |
| Teachers | “The system saves me work.” | School OS section: attendance in one tap, marks entered once |
| Local community | Worth showing to someone else | The first-screen animation |

**Mood.** A school at about 7:50 in the morning as the bus arrives: warm, hopeful, orderly. The camera moves slowly, the page uses few words and plenty of space, and gold is the only bright colour.

**It must not feel like** a video game, a science-fiction tech demo, a stock-photo slider or a crowded notice board.

## Look and feel

The page uses deep pine green with warm lamp gold, like a school building at dawn with its lights coming on. Gold is kept for things that are “on”: lit windows, the main button, the current stop of the day.

**Colours**

| Name | Hex | Used for |
| --- | --- | --- |
| Pine | #0b2e20 | School OS band, dark panels, footer base, active pins |
| Pine 2 | #12402d | Dashboard side menu |
| Leaf | #1f6b4a | Progress bars, active icons |
| Gold | #cda643 | Main button “Ask about admission” |
| Lamp | #ffc862 | Lit windows, attendance squares, active menu item |
| Mist | #edf3ec | Light section backgrounds, dashboard background |
| Paper | #fbfdfa | Page background |
| Ink | #10261c | Body text on light backgrounds |
| Soft | #4d6358 | Secondary text |
| Rule | #d3dfd5 | Lines and borders |
| Brick | #a8422a | Roof tiles in the 3D model only |

**Fonts** (all free, open licence)

- **Hubot Sans**, weight 600, width 108%: headings and the school name. Its zero has a slash, so digits use Mona Sans instead.
- **Mona Sans**: body text, buttons, numbers.
- **Anek Devanagari**: all Hindi text, so Hindi looks as good as English.

**Sizes on desktop (1440 px design width, 64 px side margins)**

- Main headline 66 px, section headings 46 px, body 17 px with 1.55 line height.
- Buttons 52 px tall, corners 4 px. Cards and panels 6 px corners.
- Plenty of empty space. No drop shadows except on floating panels and phones.

**Tone of writing**

- Short, plain sentences in sentence case. Say what happens, not how good the school is.
- Buttons say exactly what they do: “Ask about admission”, “Call the school office”.
- Every page has a Hindi switch (हिन्दी) in the top menu, and the parent app works in Hindi or English.

## Page structure at a glance

The home page is one long scroll of eight parts. The 3D campus carries the first two, and the rest are ordinary web sections in the same style.

| # | Section | Background | Its one job |
| --- | --- | --- | --- |
| 0 | Demo strip (demo only) | Near-black green strip, 32 px | Says it is a design demo with sample data. Removed on the live site. |
| 1 | Hero: the campus at dawn | Full-screen 3D campus | Stop the visitor and give the idea: every lit window is a class at work. |
| 2 | One school day | 3D campus from above, pale mist | Walk through the day from 8:00 bell to 2:00 home time. |
| 3 | School OS | Pine green band | Show the principal’s dashboard: the same building, as live data. |
| 4 | On the phone | Light green | Teacher marks attendance; parent sees the day. In Hindi or English. |
| 5 | Nursery to Class 12 | Paper white | The school’s facts: classes, streams, subjects, affiliation. |
| 6 | Admissions | Campus at dawn, darkened at the left | Get an enquiry or a visit booked. |
| 7 | Footer | Darkest green | Address, links, mandatory disclosure. |

An optional **Campus life** section with real student activity clips can sit between 5 and 6. It is not in the current quotation.

## Section by section

Every line in quotes below is the exact text to put on the page. Numbers marked “sample” are placeholders until the school gives real ones.

### 0. Demo strip (demo version only)

A 32 px strip across the very top, darkest green, small light text, centred: “Design demo by Matrics Corporation, with sample data. Not the school’s official website.” Remove it on the live site.

### 1. Hero: the campus at dawn

**First impression:** the visitor sees their school’s own building in the morning, quiet, then coming to life. It should feel calm and confident.

**Layout (full screen, 100% of the window height)**

- **Background:** the 3D campus seen from the road at dawn, building right of centre, sky deep green fading to warm peach. A soft dark shade sits behind the text at top left so it stays readable.
- **Top menu, left:** crest (placeholder for now), then “St. Xavier’s Public School” with “Korba, Chhattisgarh” under it.
- **Top menu, right:** About · Academics · School day · Admissions · Contact · हिन्दी · \[Parent login\] as an outlined button.
- **Headline, top left, white:** “Every lit window is a class at work”
- **Line under it:** “A window lights up when its teacher marks attendance. Teachers, the office and parents all see the same school day, as it happens.”
- **Buttons:** \[Ask about admission\] in gold, opens the enquiry form. \[Walk through the day\] outlined, scrolls to section 2.
- **Two window tags**, a thin white line pointing at a window: “Class 11 Maths / Attendance marked” on a lit top-floor window, and “Class 12 Computer / Not marked yet” on a dark one.
- **Bottom left:** a small grid of 50 squares (5 rows of 10), gold for lit and grey-green for dark, with “46 of 50 classes marked (sample data)”.
- **Bottom right:** “Scroll to start the school day”.

**What moves when the page opens (about 6 seconds, plays once)**

1. 0 s: all windows dark, street lamps on, the school bus drives in from the left, students walk towards the entrance.
2. 0.1 to 0.7 s: the headline fades in, then the line under it.
3. 1.2 to 4.7 s: windows light one by one in a random order, each fading up in about 0.3 s. The counter and the small grid follow the same windows exactly.
4. By 4.2 s the bus has stopped at the gate. 46 windows end lit, 4 stay dark.
5. Through the 6 seconds the view eases back very slightly (zoom 1.06 to 1.00).
6. After that the scene stays alive quietly: students keep walking, nothing else moves.

**Which window is which class (front of the main block, 5 floors of 10)**

| Floor | Windows, left to right |
| --- | --- |
| Top | 11 Maths, 11 Biology, 11 Commerce, 11 Humanities, 11 Computer, 12 Maths, 12 Biology, 12 Commerce, 12 Humanities, 12 Computer |
| 4th | 9 A to 9 E, 10 A to 10 E |
| 3rd | 6 A to 6 C, 7 A to 7 D, 8 A to 8 C |
| 2nd | 3 A to 3 C, 4 A to 4 D, 5 A to 5 C |
| Ground | Nursery A, Nursery B, LKG A, LKG B, UKG A, UKG B, 1 A, 1 B, 2 A, 2 B |

Sample dark windows: 12 Computer, 9 B, 7 A and 4 D. The real section list must come from the school; the window count can change to match it.

**Later option (phase 2):** during school hours the lit windows can show real attendance from the School OS, as counts only, with no names. Outside school hours the morning animation plays as above.

### 2. One school day

**First impression:** the visitor understands the whole day in one look, and sees that every part of it is handled.

**Heading, top left:** “One school day, from morning bell to home time”

**Picture:** the campus seen from above in full daylight, the end point of the camera flight (see the 3D campus section). Labels sit on the ground in small text: “Basketball”, “Football and cricket ground”, “Assembly ground”, “Kids playground”, and on a grey block “Upcoming primary campus and sports complex” (to confirm with the school).

**Five pins on the buildings**, white tags with a short stem. The active one turns dark green and larger.

**Left column, a vertical timeline of the same five stops:**

| Stop | Text under it |
| --- | --- |
| 8:00 Morning bell | “Each teacher marks attendance on a phone, and the window lights up.” |
| 8:40 First period | “Homework and notes reach every parent.” |
| 10:30 School office | “Fees, receipts and certificates from one counter.” |
| 12:00 Exam hall | “Marks go in once. Report cards come out ready.” |
| 2:00 Home time | “Parents see how the day went.” |

**Right side, a white floating panel** joined to the active pin by a thin dark line. For 8:00 it shows the teacher’s attendance screen:

- “Class 7 B” with “Sample class” at the right, then “Tap a roll number to mark absent”.
- 40 gold squares numbered 1 to 40; numbers 12 and 27 are dark (absent).
- “38 present, 2 absent” and a \[Save attendance\] button.
- Under a line: “Parents of roll 12 and 27 get a message.”

**How it behaves:** the section stays pinned while the visitor scrolls through it. Each scroll step moves to the next stop: the pin, the timeline item and the panel change together. Only the 8:00 panel is designed so far; the other four need panels in the same style (homework sent, fee receipt, marks entry, parent’s day summary).

### 3. School OS

**First impression:** the management sees control. The same building from the hero becomes a live dashboard, so the idea carries through.

**Band:** pine green, white text. Left: heading “The principal sees the same building, from any phone or computer”. Right: “Attendance, fees, exams and parent messages sit in one system. A dark window shows where help is needed first.”

**Below it, a large screen picture of the dashboard** in a frame with a faint gold glow, running off the bottom of the band. On the website this is a designed picture with sample data, not the live system.

- **Side menu:** crest, “St. Xavier’s”, “School OS”. Items: Today (active, gold), Students, Attendance, Fees and accounts, Exams and reports, Parent messages, Timetable and staff, Transport. At the foot: “Sample data for design demo”.
- **Top:** “Good morning, Principal”, the date under it, a search box “Find a student or class”, and a हिन्दी switch.
- **Main card:** “46 of 50 classes have marked attendance” with “Open a window to see the class”. A flat drawing of the building front, each window named with its class, lit or dark, and “Lit: marked / Dark: not marked yet” below.
- **Card “Not marked yet”:** Class 12 Computer, “Lab period, first hour” \[Remind\]; Class 9 B, “Teacher on leave” \[Remind\]; Class 7 A and Class 4 D, “No entry so far” \[Remind\]; “Teacher on leave: 9 B / Two teachers are free in period 1” \[Arrange\]; “87 of 90 teachers in school / 3 on approved leave”.
- **Card “Fees collected in December, of ₹24,60,000 due”:** big figure “₹18,40,000” and bars by group: Nursery to 2 at 84%, Class 3 to 5 at 79%, Class 6 to 8 at 74%, Class 9 and 10 at 71%, Class 11 and 12 at 66% (all sample).
- **Card “Parents to call today”:** Aditya, 6 A, “Absent three days in a row”; Sneha, 9 D, “Attendance below 75%”; Rohan, 3 B, “Absent three days in a row”; each with \[Call\]. Sample names only.
- **Card “Half-yearly report cards”:** “41 classes ready / Approve before sharing” \[Review\]; “8 C, Science / Marks not entered” \[Remind\]; “10 D, Hindi / Marks not entered” \[Remind\].

**Motion:** the framed screen rises into place once as it scrolls into view. Nothing else moves.

### 4. On the phone

**First impression:** this is simple enough for every teacher and every parent, in their own language.

**Heading (suggested):** “Teachers and parents use it on their phones”. Then three phone pictures side by side, each with a caption under it.

| Phone | What the screen shows | Caption |
| --- | --- | --- |
| Website on a phone | Crest and “St. Xavier’s Korba”, menu icon; the hero headline and line; the 50-square grid with “46 of 50 classes marked”; \[Ask about admission\] | “Website on a phone” / “Same building, lighter version” |
| Teacher’s attendance | Header “Period 1, Class teacher”, “Class 7 B”; “Everyone starts present. Tap only the absent roll numbers.”; 40 large numbers in 5 columns, 12 and 27 dark; bottom bar “38 present, 2 absent” \[Save attendance\] | “Teacher marks attendance” / “One tap for each absent student” |
| Parent’s day | Header “Good morning”, “Ananya, Class 7 B”; gold card “In class today / Marked present at 8:06 am” with a Monday to Saturday strip; rows “2 homework tasks / Maths exercise 7.2, Hindi reading”, “Report card is ready / Half-yearly exam”, “Fees paid for December / Receipt saved here”, “Message from class teacher” in Hindi; tabs Today, Homework, Fees, Messages | “Parent sees the day” / “In Hindi or English” |

### 5. Nursery to Class 12

**First impression:** a serious, established school with a full range of classes.

**Left:** heading “Nursery to Class 12, on one campus”, the school’s own line “An enduring legacy of excellence in education, serving Korba since 2001.”, then the facts “CBSE affiliation 3330048. 90 teachers, 62 classrooms, 7 laboratories and a library on one campus.” We can add “About 1,800 students” if the school agrees. These facts come from the school’s current website and must be confirmed.

**Right, a two-column list with a thin line between rows:**

| Stage | Classes or subjects |
| --- | --- |
| Pre-primary | Nursery, LKG and UKG |
| Primary | Class 1 to 5 |
| Middle | Class 6 to 8 |
| Secondary | Class 9 and 10, CBSE |
| Senior secondary | Mathematics, Biology, Commerce, Humanities, Computer Science |
| New subjects | Legal Studies, Entrepreneurship, Psychology, Kathak, Dance, Painting |

### Optional: Campus life

Three to five short looping clips of real activities (basketball, science lab, football, dance, art), each 5 to 8 seconds, silent, with a one-line caption. Filmed by the school on phones with permission from the school and parents. Not in the current quotation.

### 6. Admissions

**First impression:** a warm, easy next step, not a sales push.

- **Background:** the same campus at dawn, darkened from the left so the text reads.
- **Heading:** “Come and see the lights on”
- **Line:** “Send an enquiry, choose a visit time, and follow your child’s application from your phone.”
- **Buttons:** \[Ask about admission\] in gold, \[Call the school office\] outlined, which dials the office number on a phone.
- **Enquiry form (proposed fields):** parent’s name, mobile number, child’s name, class applying for, preferred visit day. Each enquiry should land in the School OS admissions list and alert the office.

### 7. Footer

- **Left:** crest and school name, then “Ward No. 32, ITI Rampur, Korba, Chhattisgarh 495677” (from the current website, to confirm).
- **School:** About us, Academics, Campus, Gallery.
- **Parents:** Parent login, Circulars, Transfer certificate, E-magazine.
- **Information:** Mandatory public disclosure, Careers, Contact. CBSE requires the disclosure page, so it must stay easy to find.
- **Bottom line in the demo:** “Design demo by Matrics Corporation. All class, attendance and fee figures are sample data. This is not the school’s official website.” On the live site this becomes a normal copyright line agreed with the school.

## The 3D campus

Build the campus as pre-rendered pictures from our Blender model, with the windows lit by the page itself. This looks like a film, loads fast on cheap phones and can later show real attendance. A live 3D engine (Three.js) is not needed for version 1.

**What is in the model**

- Main block in warm orange, 5 floors with 10 large windows each. Every lit window shows a small drawn classroom: a teacher at the board and rows of seated students.
- Glowing sign on the front: “ST. XAVIERS PUBLIC SCHOOL”. **Fix needed:** it must read “ST. XAVIER’S” with the apostrophe.
- Dark green side wing, a round tower with “ST. XAVIERS” written down it (same fix), red-tiled roofs, an entrance canopy with white columns and steps.
- Palm trees, street lamps, road, entrance gate, yellow school bus, small walking students.
- From above: inner courtyard, pavilion, basketball court, football ground, second court, kids playground, tree lines and grey blocks for the upcoming campus.
- The layout is our approximation. It must be checked against the real campus and corrected before the school sees it as “their” building.

**How the page builds each part**

| Part | How it is made | Notes |
| --- | --- | --- |
| Hero, first 6 seconds | Short video of the morning (bus, students), all windows dark | 1920 x 1080 desktop, 1280 x 720 phone, no sound, plays once |
| Lit windows | One “all lit” still, cut window by window and drawn over the video on a canvas | We supply the 4 corner points of every window. Each window can be switched on alone. |
| Camera rising | 130 still frames shown on a canvas, frame chosen by scroll position | Like product pages that turn as you scroll. Scrolling back plays it backwards. |
| One school day | One high-quality still of the final aerial view | Pins and labels are HTML placed on top, from points we supply |

**Window timing in the hero**

- Window number i (0 to 45, in our shuffled order) starts at 1.15 + 3.55 x (i / 46)^0.85 seconds and fades up over 0.28 s with an ease-in-out curve.
- The counter shows how many windows have fully lit. The small 50-square grid lights the same squares at the same moment.
- The video’s slight zoom (1.06 to 1.00 over 6 s) is applied to the window layer too, so the light stays exactly on the glass.

**What happens during the camera rise**

- The sky turns from dawn to clear day, and the ground fades from dark grey-green to pale mist, so the campus ends sitting on the light background of section 2.
- Trees closest to the camera sink away so they never block the building. Distant students are hidden once they are too small to see.
- The lens widens slightly (29 mm to 36.5 mm) and the camera swings from street level to a high corner view of the whole campus.

**Scroll mapping**

1. The hero is pinned for its first 6 seconds of animation; scrolling is allowed but the animation is time-based.
2. The next 150% of a screen height of scrolling drives frames 1 to 130 of the camera rise.
3. Hero text, the counter and the window tags fade out during the first 20% of the rise.
4. At the last frame, the heading and timeline of section 2 fade in and its five stops take over the scroll.

If the visitor scrolls very fast, the page skips frames rather than lagging.

## Phones, speed and accessibility

Most parents will open the site on an Android phone over mobile data, so the phone version is the main version, not an afterthought.

**On phones**

- **Hero:** a tall portrait render of the same building (we have it). Headline 38 px, the line under it, the counter, one full-width \[Ask about admission\] button. The two window tags are hidden.
- **Camera rise:** 720 px wide frames, or simply the aerial still with a gentle fade if the phone is slow.
- **One school day:** the aerial picture first, then the five stops as a vertical list, each with its small screen picture under it. No pinned scrolling.
- **School OS:** show only the main building card and the “Not marked yet” card, large enough to read, not the whole dashboard shrunk.
- **On the phone section:** the three phones one under another.
- Tap targets at least 44 px tall. Menu becomes a slide-in panel.

**Speed targets**

- First screen visible in under 2.5 seconds on 4G. Show a still poster of the hero (under 200 KB) at once; the video loads behind it.
- Under 3 MB loaded on a phone before the visitor scrolls.
- The 130 rise frames load only after the hero animation ends or the visitor starts scrolling.
- Images in WebP or AVIF, video in MP4 (H.264) with a WebM copy.
- Test on a low-cost Android phone, not only on a laptop.

**Reduced motion and slow networks**

- If the device is set to reduce motion: no autoplay, the hero shows the lit still, the rise is replaced by the aerial still.
- If the network is slow or data saver is on: skip the rise frames and show the aerial still.

**Accessibility and search**

- All words are real text in the page, never baked into pictures, so they can be read aloud, translated and found by Google.
- Alt text for the hero: “St. Xavier’s Public School building in the morning, with classroom windows lit”.
- Text contrast meets WCAG AA. Visible keyboard focus on every link and button.
- Full Hindi version of every section, switched from the menu.
- Page title: “St. Xavier’s Public School, Korba: CBSE school, Nursery to Class 12”, with a matching meta description and school details in structured data.

## Content and permissions needed from the school

The design can be shown with sample data, but nothing goes live until the school supplies or approves these.

- [ ] Written permission to use the school’s name, crest and building on the new website.
- [ ] Crest or logo as a vector file (SVG or PDF), or at least a large PNG.
- [ ] Campus photos from every side and a site plan, to correct the 3D model.
- [ ] The real list of sections and which classroom each one uses, to map the windows.
- [ ] The real timetable: bell, first period, office hours, exams, home time. The five times on the page are samples.
- [ ] Confirmation of the facts: since 2001, CBSE affiliation 3330048, 90 teachers, 62 classrooms, 7 laboratories, library, about 1,800 students, the subject list and the address.
- [ ] Whether the “Upcoming primary campus and sports complex” is real and can be shown.
- [ ] Office phone, email, WhatsApp number and the person who handles admission enquiries.
- [ ] Hindi wording for the school name and key lines, approved by the school.
- [ ] Mandatory public disclosure documents and the pages to keep from the old site: circulars, transfer certificate, e-magazine, careers.
- [ ] Phase 2 only: agreement to show real attendance counts on the public page.
- [ ] Campus life only: activity clips filmed by the school, with parents’ consent for every student shown.
- [ ] Access to the stxavierskorba.com domain settings for go-live.

## Assets Matrics already has

Most of the picture work is done. What is still missing is clean, text-free renders at final size.

| Asset | What it is | Ready for the developer? |
| --- | --- | --- |
| Blender model script | Builds the whole 3D campus, windows, bus and students from code | Yes, needs the apostrophe fix and campus corrections |
| Animation script | Bus, students, window lights, camera rise, dawn-to-day light | Yes |
| Dark and lit hero stills | The hero view with all windows off, and all on | Yes, 1280 x 720 |
| Window corner points | Four corners of every window in the hero view (JSON) | Yes |
| Camera rise frames | 130 frames from street to aerial view | Yes at 1280 x 720; 1920 wide still to render |
| Final aerial still | The view for “One school day” | Yes, 1920 x 1080 |
| Pin positions | Where each pin and label sits on the aerial still (JSON) | Yes |
| Portrait hero | Tall render for phones | Yes |
| Design pages | HTML of the full page, dashboard and phone screens, with all text and colours | Yes, as reference, not production code |
| Sample video | 16-second preview of hero and camera rise, text included | Yes, for showing only |
| Clean hero video | Morning scene, full frame, no text, windows dark | Not yet: to render |
| Phone camera rise | Portrait frames for phones | Not yet: to render |

The developer builds the real page from these. The design HTML shows exact text, colours and spacing, but should not be copied as the final code.

## Checklist before the school sees it

The page is ready to show when every box below is ticked on a real phone and a laptop.

- [ ] The sign and tower read “ST. XAVIER’S” with the apostrophe.
- [ ] The building and grounds match the real campus closely enough that staff recognise it.
- [ ] The hero plays once, windows light exactly on the glass, and the counter matches the lit windows.
- [ ] Scrolling up and down runs the camera rise smoothly both ways, with no jump into “One school day”.
- [ ] All five stops of the day work, each with its own panel.
- [ ] Every sample number is marked “sample”, and the demo strip and footer line are visible.
- [ ] The crest is a placeholder until the school approves the real one.
- [ ] Hindi switch changes every line of the page.
- [ ] First screen appears in under 2.5 seconds on a low-cost Android phone over 4G.
- [ ] With reduced motion on, nothing autoplays and the page still reads well.
- [ ] &#91;Ask about admission\] opens the form, and a test enquiry reaches the office.
- [ ] &#91;Call the school office\] dials the right number on a phone.
- [ ] No board-result figures, rankings or claims appear that the school has not given in writing.
