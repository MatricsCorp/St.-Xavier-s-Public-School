export type CampusWingId = 'senior' | 'secondary' | 'middle' | 'primary' | 'foundational';

export interface SchoolRoomCell {
  id: string;
  label: string;
  wing: CampusWingId;
  floor: number;
  column: number;
  isMarkedByDefault: boolean;
  defaultMarkedTime: string;
  statusNoteEn: string;
  statusNoteHi: string;
  actionLabelEn: 'View class' | 'Remind';
  actionLabelHi: 'कक्षा देखें' | 'स्मरण भेजें';
}

export interface SchoolDayStop {
  id: 'morning-bell' | 'first-period' | 'school-office' | 'exam-hall' | 'home-time';
  timeLabel: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  campusZoneEn: string;
  campusZoneHi: string;
  pinLeftPct: number;
  pinTopPct: number;
}

export interface CampusGroundLabel {
  id: string;
  labelEn: string;
  labelHi: string;
  leftPct: number;
  topPct: number;
}

export interface SchoolOsNavItem {
  id: 'today' | 'students' | 'attendance' | 'fees' | 'exams' | 'messages' | 'timetable' | 'transport';
  labelEn: string;
  labelHi: string;
}

export interface FeeCollectionGroupBar {
  id: string;
  groupEn: string;
  groupHi: string;
  percent: number;
}

export interface ParentFollowUpItem {
  id: string;
  student: string;
  className: string;
  reasonEn: string;
  reasonHi: string;
  phone: string;
}

export interface ReportCardStatusItem {
  id: string;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  ctaEn: 'Review' | 'Remind';
  ctaHi: 'समीक्षा करें' | 'स्मरण भेजें';
}

/**
 * Sample dark (not marked yet) windows per the Lit-Window 3D Campus Brief:
 * 12 Computer, 9 B, 7 A and 4 D.
 */
export const SAMPLE_UNMARKED_ROOM_IDS = ['12-cs', '9-b', '7-a', '4-d'] as const;
const UNMARKED_SET = new Set<string>(SAMPLE_UNMARKED_ROOM_IDS);

function buildDefaultStatusNote(id: string): { en: string; hi: string; time: string } {
  if (id === '12-cs') return { en: 'Lab period, first hour', hi: 'प्रथम कालांश: कंप्यूटर लैब', time: 'Pending' };
  if (id === '9-b') return { en: 'Teacher on leave', hi: 'शिक्षक अवकाश पर', time: 'Pending' };
  if (id === '7-a' || id === '4-d') return { en: 'No entry so far', hi: 'अभी तक प्रविष्टि नहीं', time: 'Pending' };
  return { en: 'Attendance marked', hi: 'उपस्थिति दर्ज', time: '8:06 am' };
}

/**
 * 5-floor × 10-window facade map of St. Xavier's Public School, Korba (50 classrooms).
 * Rendered top floor (5) down to ground floor (1) matching the 3D Blender elevation.
 */
export const CAMPUS_BUILDING_ROOMS: readonly SchoolRoomCell[] = [
  // Top floor (Senior Secondary XI – XII)
  ...(
    [
      { id: '11-maths', label: '11 Maths' },
      { id: '11-bio', label: '11 Biology' },
      { id: '11-comm', label: '11 Commerce' },
      { id: '11-hum', label: '11 Humanities' },
      { id: '11-cs', label: '11 Computer' },
      { id: '12-maths', label: '12 Maths' },
      { id: '12-bio', label: '12 Biology' },
      { id: '12-comm', label: '12 Commerce' },
      { id: '12-hum', label: '12 Humanities' },
      { id: '12-cs', label: '12 Computer' },
    ] as const
  ).map((room, idx) => {
    const unmarked = UNMARKED_SET.has(room.id);
    const note = buildDefaultStatusNote(room.id);
    return {
      id: room.id,
      label: room.label,
      wing: 'senior' as const,
      floor: 5,
      column: idx + 1,
      isMarkedByDefault: !unmarked,
      defaultMarkedTime: note.time,
      statusNoteEn: note.en,
      statusNoteHi: note.hi,
      actionLabelEn: (unmarked ? 'Remind' : 'View class') as 'Remind' | 'View class',
      actionLabelHi: (unmarked ? 'स्मरण भेजें' : 'कक्षा देखें') as 'स्मरण भेजें' | 'कक्षा देखें',
    };
  }),

  // 4th floor (Classes 9 & 10)
  ...(['9 A', '9 B', '9 C', '9 D', '9 E', '10 A', '10 B', '10 C', '10 D', '10 E'] as const).map((label, idx) => {
    const id = label.toLowerCase().replace(/\s+/g, '-');
    const unmarked = UNMARKED_SET.has(id);
    const note = buildDefaultStatusNote(id);
    return {
      id,
      label,
      wing: 'secondary' as const,
      floor: 4,
      column: idx + 1,
      isMarkedByDefault: !unmarked,
      defaultMarkedTime: note.time,
      statusNoteEn: note.en,
      statusNoteHi: note.hi,
      actionLabelEn: (unmarked ? 'Remind' : 'View class') as 'Remind' | 'View class',
      actionLabelHi: (unmarked ? 'स्मरण भेजें' : 'कक्षा देखें') as 'स्मरण भेजें' | 'कक्षा देखें',
    };
  }),

  // 3rd floor (Classes 6, 7 & 8)
  ...(['6 A', '6 B', '6 C', '7 A', '7 B', '7 C', '7 D', '8 A', '8 B', '8 C'] as const).map((label, idx) => {
    const id = label.toLowerCase().replace(/\s+/g, '-');
    const unmarked = UNMARKED_SET.has(id);
    const note = buildDefaultStatusNote(id);
    return {
      id,
      label,
      wing: 'middle' as const,
      floor: 3,
      column: idx + 1,
      isMarkedByDefault: !unmarked,
      defaultMarkedTime: note.time,
      statusNoteEn: note.en,
      statusNoteHi: note.hi,
      actionLabelEn: (unmarked ? 'Remind' : 'View class') as 'Remind' | 'View class',
      actionLabelHi: (unmarked ? 'स्मरण भेजें' : 'कक्षा देखें') as 'स्मरण भेजें' | 'कक्षा देखें',
    };
  }),

  // 2nd floor (Classes 3, 4 & 5)
  ...(['3 A', '3 B', '3 C', '4 A', '4 B', '4 C', '4 D', '5 A', '5 B', '5 C'] as const).map((label, idx) => {
    const id = label.toLowerCase().replace(/\s+/g, '-');
    const unmarked = UNMARKED_SET.has(id);
    const note = buildDefaultStatusNote(id);
    return {
      id,
      label,
      wing: 'primary' as const,
      floor: 2,
      column: idx + 1,
      isMarkedByDefault: !unmarked,
      defaultMarkedTime: note.time,
      statusNoteEn: note.en,
      statusNoteHi: note.hi,
      actionLabelEn: (unmarked ? 'Remind' : 'View class') as 'Remind' | 'View class',
      actionLabelHi: (unmarked ? 'स्मरण भेजें' : 'कक्षा देखें') as 'स्मरण भेजें' | 'कक्षा देखें',
    };
  }),

  // Ground floor (Nursery – Class 2)
  ...(
    ['Nursery A', 'Nursery B', 'LKG A', 'LKG B', 'UKG A', 'UKG B', '1 A', '1 B', '2 A', '2 B'] as const
  ).map((label, idx) => {
    const id = label.toLowerCase().replace('nursery ', 'nurs-').replace(/\s+/g, '-');
    const unmarked = UNMARKED_SET.has(id);
    const note = buildDefaultStatusNote(id);
    return {
      id,
      label,
      wing: 'foundational' as const,
      floor: 1,
      column: idx + 1,
      isMarkedByDefault: !unmarked,
      defaultMarkedTime: note.time,
      statusNoteEn: note.en,
      statusNoteHi: note.hi,
      actionLabelEn: (unmarked ? 'Remind' : 'View class') as 'Remind' | 'View class',
      actionLabelHi: (unmarked ? 'स्मरण भेजें' : 'कक्षा देखें') as 'स्मरण भेजें' | 'कक्षा देखें',
    };
  }),
];

/**
 * Deterministic shuffled illumination order across the 46 lit windows (excluding the 4 sample unlit rooms),
 * matching the brief formula: t(i) = 1.15 + 3.55 * (i / 46)^0.85 seconds.
 */
export const HERO_WINDOW_REVEAL_ORDER: readonly string[] = (() => {
  const litIds = CAMPUS_BUILDING_ROOMS.filter((r) => r.isMarkedByDefault).map((r) => r.id);
  const copy = [...litIds];
  // Deterministic stride shuffle so windows light across all 5 floors rather than row-by-row
  const shuffled: string[] = [];
  let cursor = 7;
  while (copy.length > 0) {
    cursor = (cursor + 11) % copy.length;
    shuffled.push(copy.splice(cursor, 1)[0]);
  }
  return shuffled;
})();

export function getWindowLightingScheduleSeconds(roomId: string): number | null {
  const index = HERO_WINDOW_REVEAL_ORDER.indexOf(roomId);
  if (index === -1) return null;
  return 1.15 + 3.55 * Math.pow(index / HERO_WINDOW_REVEAL_ORDER.length, 0.85);
}

export function computeLitWindowsAtSeconds(elapsedSeconds: number): Set<string> {
  const lit = new Set<string>();
  for (let i = 0; i < HERO_WINDOW_REVEAL_ORDER.length; i += 1) {
    const startSec = 1.15 + 3.55 * Math.pow(i / HERO_WINDOW_REVEAL_ORDER.length, 0.85);
    if (elapsedSeconds >= startSec + 0.14) {
      lit.add(HERO_WINDOW_REVEAL_ORDER[i]);
    }
  }
  return lit;
}

export const SCHOOL_DAY_TIMELINE: readonly SchoolDayStop[] = [
  {
    id: 'morning-bell',
    timeLabel: '8:00',
    titleEn: 'Morning bell',
    titleHi: 'प्रातःकालीन घंटी',
    descEn: 'Each teacher marks attendance on a phone, and the window lights up.',
    descHi: 'हर शिक्षक फ़ोन पर उपस्थिति दर्ज करते हैं और कक्षा की खिड़की रोशन हो जाती है।',
    campusZoneEn: 'Main Block Facade',
    campusZoneHi: 'मुख्य शैक्षणिक भवन',
    pinLeftPct: 71,
    pinTopPct: 62,
  },
  {
    id: 'first-period',
    timeLabel: '8:40',
    titleEn: 'First period',
    titleHi: 'प्रथम कालांश',
    descEn: 'Homework and notes reach every parent.',
    descHi: 'गृहकार्य और कक्षा नोट्स हर अभिभावक तक पहुँचते हैं।',
    campusZoneEn: 'Academic Wing Classrooms',
    campusZoneHi: 'कक्षा एवं शिक्षण विंग',
    pinLeftPct: 55,
    pinTopPct: 70,
  },
  {
    id: 'school-office',
    timeLabel: '10:30',
    titleEn: 'School office',
    titleHi: 'विद्यालय कार्यालय',
    descEn: 'Fees, receipts and certificates from one counter.',
    descHi: 'एक ही काउंटर से शुल्क, रसीद और प्रमाणपत्र।',
    campusZoneEn: 'Administration & Fee Counter',
    campusZoneHi: 'कार्यालय एवं शुल्क काउंटर',
    pinLeftPct: 79,
    pinTopPct: 72,
  },
  {
    id: 'exam-hall',
    timeLabel: '12:00',
    titleEn: 'Exam hall',
    titleHi: 'परीक्षा कक्ष',
    descEn: 'Marks go in once. Report cards come out ready.',
    descHi: 'अंक एक बार दर्ज होते हैं और रिपोर्ट कार्ड तैयार मिल जाते हैं।',
    campusZoneEn: 'Senior Assessment Block',
    campusZoneHi: 'परीक्षा एवं मूल्यांकन कक्ष',
    pinLeftPct: 50,
    pinTopPct: 45,
  },
  {
    id: 'home-time',
    timeLabel: '2:00',
    titleEn: 'Home time',
    titleHi: 'छुट्टी का समय',
    descEn: 'Parents see how the day went.',
    descHi: 'अभिभावक देखते हैं कि आज विद्यालय में दिन कैसा रहा।',
    campusZoneEn: 'Main Gate & School Bus',
    campusZoneHi: 'मुख्य द्वार एवं स्कूल बस',
    pinLeftPct: 62,
    pinTopPct: 87,
  },
];

export const CAMPUS_GROUND_LABELS: readonly CampusGroundLabel[] = [
  { id: 'basketball', labelEn: 'Basketball', labelHi: 'बास्केटबॉल', leftPct: 55, topPct: 19 },
  { id: 'football', labelEn: 'Football and cricket ground', labelHi: 'फुटबॉल व क्रिकेट मैदान', leftPct: 62, topPct: 29 },
  { id: 'assembly', labelEn: 'Assembly ground', labelHi: 'प्रार्थना प्रांगण', leftPct: 65, topPct: 43 },
  { id: 'playground', labelEn: 'Kids playground', labelHi: 'बाल क्रीड़ा स्थल', leftPct: 84, topPct: 54 },
  {
    id: 'upcoming',
    labelEn: 'Upcoming primary campus and sports complex',
    labelHi: 'आगामी प्राथमिक परिसर व खेल परिसर',
    leftPct: 41,
    topPct: 25,
  },
];

export const DEFAULT_ABSENT_ROLLS_7B = [12, 27] as const;

export const SCHOOL_OS_SIDE_MENU: readonly SchoolOsNavItem[] = [
  { id: 'today', labelEn: 'Today', labelHi: 'आज की स्थिति' },
  { id: 'students', labelEn: 'Students', labelHi: 'विद्यार्थी' },
  { id: 'attendance', labelEn: 'Attendance', labelHi: 'उपस्थिति' },
  { id: 'fees', labelEn: 'Fees and accounts', labelHi: 'शुल्क एवं खाते' },
  { id: 'exams', labelEn: 'Exams and reports', labelHi: 'परीक्षा व रिपोर्ट' },
  { id: 'messages', labelEn: 'Parent messages', labelHi: 'अभिभावक संदेश' },
  { id: 'timetable', labelEn: 'Timetable and staff', labelHi: 'समय-सारणी व शिक्षक' },
  { id: 'transport', labelEn: 'Transport', labelHi: 'परिवहन' },
];

export const SCHOOL_OS_FEE_GROUPS: readonly FeeCollectionGroupBar[] = [
  { id: 'g1', groupEn: 'Nursery to 2', groupHi: 'नर्सरी से 2', percent: 84 },
  { id: 'g2', groupEn: 'Class 3 to 5', groupHi: 'कक्षा 3 से 5', percent: 79 },
  { id: 'g3', groupEn: 'Class 6 to 8', groupHi: 'कक्षा 6 से 8', percent: 74 },
  { id: 'g4', groupEn: 'Class 9 and 10', groupHi: 'कक्षा 9 व 10', percent: 71 },
  { id: 'g5', groupEn: 'Class 11 and 12', groupHi: 'कक्षा 11 व 12', percent: 66 },
];

export const SCHOOL_OS_PARENTS_TO_CALL: readonly ParentFollowUpItem[] = [
  {
    id: 'p1',
    student: 'Aditya',
    className: '6 A',
    reasonEn: 'Absent three days in a row',
    reasonHi: 'लगातार तीन दिनों से अनुपस्थित',
    phone: '+919826100101',
  },
  {
    id: 'p2',
    student: 'Sneha',
    className: '9 D',
    reasonEn: 'Attendance below 75%',
    reasonHi: 'उपस्थिति 75% से कम',
    phone: '+919826100102',
  },
  {
    id: 'p3',
    student: 'Rohan',
    className: '3 B',
    reasonEn: 'Absent three days in a row',
    reasonHi: 'लगातार तीन दिनों से अनुपस्थित',
    phone: '+919826100103',
  },
];

export const SCHOOL_OS_REPORT_CARDS: readonly ReportCardStatusItem[] = [
  {
    id: 'rc1',
    titleEn: '41 classes ready',
    titleHi: '41 कक्षाएँ तैयार',
    subtitleEn: 'Approve before sharing',
    subtitleHi: 'साझा करने से पहले स्वीकृत करें',
    ctaEn: 'Review',
    ctaHi: 'समीक्षा करें',
  },
  {
    id: 'rc2',
    titleEn: '8 C, Science',
    titleHi: '8 C, विज्ञान',
    subtitleEn: 'Marks not entered',
    subtitleHi: 'अंक दर्ज नहीं हुए',
    ctaEn: 'Remind',
    ctaHi: 'स्मरण भेजें',
  },
  {
    id: 'rc3',
    titleEn: '10 D, Hindi',
    titleHi: '10 D, हिन्दी',
    subtitleEn: 'Marks not entered',
    subtitleHi: 'अंक दर्ज नहीं हुए',
    ctaEn: 'Remind',
    ctaHi: 'स्मरण भेजें',
  },
];

export function filterCampusRoomsByQuery(
  rooms: readonly SchoolRoomCell[],
  query: string
): SchoolRoomCell[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [...rooms];
  return rooms.filter(
    (room) =>
      room.label.toLowerCase().includes(normalized) ||
      room.statusNoteEn.toLowerCase().includes(normalized)
  );
}
