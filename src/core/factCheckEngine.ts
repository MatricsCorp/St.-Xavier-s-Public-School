import type {
  CampusFactsProfile,
  FactCheckClaimRecord,
  GovernanceLeaderProfile,
  SchoolConfig,
} from '../types/school';

export type FactCheckCategory = 'infrastructure' | 'affiliation' | 'leadership' | 'contacts';

export interface FactCheckClaimDefinition {
  id: string;
  category: FactCheckCategory;
  titleEn: string;
  titleHi: string;
  helperEn: string;
  helperHi: string;
}

export const DEFAULT_CAMPUS_PROFILE: CampusFactsProfile = {
  campusAreaSqm: '12,909',
  classroomsCount: '62',
  labsCount: '7',
  labAreaSqm: '135',
  libraryAreaSqm: '260',
  facultyCount: '90',
  studentStrengthLabel: '1,800+',
  foundedYear: '2001',
  cbseRecordYear: '1997',
  affiliationValidUntil: '31 March 2030',
  affiliationValidUntilHi: '31 मार्च 2030',
  founderMemorialName: 'Smt. Babli Jha',
  founderMemorialNameHi: 'श्रीमती बबली झा',
  showFeeDisclaimerNote: true,
};

export const DEFAULT_GOVERNANCE_LEADERS: GovernanceLeaderProfile[] = [
  {
    id: 'chairman',
    name: 'Pramod Jha',
    roleEn: 'Chairman & Founder',
    roleHi: 'अध्यक्ष एवं संस्थापक',
    noteEn: 'Korba Development Educational Society',
    noteHi: 'कोरबा डेवलपमेंट एजुकेशनल सोसाइटी',
  },
  {
    id: 'director',
    name: 'Pranjal Jha',
    roleEn: 'Director',
    roleHi: 'निदेशक (Director)',
    noteEn: 'Institutional Vision & Digital Modernization',
    noteHi: 'शैक्षणिक एवं डिजिटल आधुनिकीकरण',
  },
  {
    id: 'manager',
    name: 'Dr. D.K. Anand',
    roleEn: 'Manager',
    roleHi: 'प्रबंधक (Manager)',
    noteEn: 'Campus Administration & Compliance',
    noteHi: 'परिसर प्रशासन एवं अनुपालन',
  },
  {
    id: 'principal',
    name: 'Rita Mukherjee',
    roleEn: 'Principal',
    roleHi: 'प्राचार्या (Principal)',
    noteEn: 'CBSE Academic Leadership (Nursery – XII)',
    noteHi: 'सीबीएसई शैक्षणिक नेतृत्व (नर्सरी – XII)',
  },
];

export const FACT_CHECK_CLAIM_DEFINITIONS: FactCheckClaimDefinition[] = [
  {
    id: 'campus_area',
    category: 'infrastructure',
    titleEn: 'Campus Land Area (sq.m.)',
    titleHi: 'परिसर क्षेत्रफल (वर्ग मीटर)',
    helperEn: 'Shown in hero & campus infrastructure disclosures across all 3 website themes.',
    helperHi: 'सभी 3 वेबसाइट थीम में परिसर क्षेत्रफल के रूप में प्रदर्शित।',
  },
  {
    id: 'classrooms_count',
    category: 'infrastructure',
    titleEn: 'Total Classrooms Count',
    titleHi: 'कुल कक्षाओं की संख्या',
    helperEn: 'Displayed in academic summary cards and campus highlights.',
    helperHi: 'शैक्षणिक विवरण और परिसर सुविधाओं में प्रदर्शित।',
  },
  {
    id: 'labs_count_area',
    category: 'infrastructure',
    titleEn: 'Laboratories Count & Composite Wing Area',
    titleHi: 'प्रयोगशालाओं की संख्या एवं क्षेत्रफल',
    helperEn: 'Shown in STEAM & interactive lab showcases across themes 01, 02, and 03.',
    helperHi: 'थीम 01, 02 और 03 में प्रयोगशाला अनुभाग में प्रदर्शित।',
  },
  {
    id: 'library_area',
    category: 'infrastructure',
    titleEn: 'Library Hall Area (sq.m.)',
    titleHi: 'पुस्तकालय क्षेत्रफल (वर्ग मीटर)',
    helperEn: 'Shown in Campus Life cards and CBSE mandatory disclosure summary.',
    helperHi: 'कैंपस जीवन व सीबीएसई विवरण तालिका में प्रदर्शित।',
  },
  {
    id: 'faculty_students',
    category: 'infrastructure',
    titleEn: 'Faculty Count & Student Strength Label',
    titleHi: 'शिक्षक संख्या एवं कुल विद्यार्थी संख्या',
    helperEn: 'Published across community counters and hero metrics.',
    helperHi: 'स्कूल समुदाय व मुख्य आँकड़ों में प्रदर्शित।',
  },
  {
    id: 'cbse_affiliation',
    category: 'affiliation',
    titleEn: 'CBSE Affiliation No., School Code & Validity Date',
    titleHi: 'सीबीएसई संबद्धता क्र., विद्यालय कोड व वैधता तिथि',
    helperEn: 'Published in CBSE disclosure tables, portal footers, and admission cards.',
    helperHi: 'सीबीएसई प्रकटीकरण तालिका, फुटर और प्रवेश कार्ड में प्रदर्शित।',
  },
  {
    id: 'founder_memorial',
    category: 'leadership',
    titleEn: 'Founder Memorial Tribute Name',
    titleHi: 'संस्थापक स्मृति नाम',
    helperEn: 'Shown in the Institutional Heritage / Foundation Memorial block.',
    helperHi: 'संस्थापक स्मृति / फाउंडेशन अनुभाग में प्रदर्शित।',
  },
  {
    id: 'leader_chairman',
    category: 'leadership',
    titleEn: 'Chairman & Founder Name & Designation',
    titleHi: 'अध्यक्ष एवं संस्थापक का नाम व पद',
    helperEn: 'Shown in Leadership & Governance roster on public websites.',
    helperHi: 'नेतृत्व व संचालन सूची में प्रदर्शित।',
  },
  {
    id: 'leader_director',
    category: 'leadership',
    titleEn: 'Director Name & Designation',
    titleHi: 'निदेशक का नाम व पद',
    helperEn: 'Shown in Leadership & Governance roster on public websites.',
    helperHi: 'नेतृत्व व संचालन सूची में प्रदर्शित।',
  },
  {
    id: 'leader_manager',
    category: 'leadership',
    titleEn: 'Manager Name & Designation',
    titleHi: 'प्रबंधक का नाम व पद',
    helperEn: 'Shown in Leadership & Governance roster on public websites.',
    helperHi: 'नेतृत्व व संचालन सूची में प्रदर्शित।',
  },
  {
    id: 'leader_principal',
    category: 'leadership',
    titleEn: 'Principal Name & Designation',
    titleHi: 'प्राचार्या का नाम व पद',
    helperEn: 'Synced across public websites and official fee receipts/certificates.',
    helperHi: 'वेबसाइट और आधिकारिक रसीदों/प्रमाणपत्रों में प्रदर्शित।',
  },
  {
    id: 'contacts_calendar',
    category: 'contacts',
    titleEn: 'Office Phones, Email & Upcoming Calendar Dates',
    titleHi: 'कार्यालय फ़ोन, ईमेल एवं आगामी कार्यक्रम तिथियाँ',
    helperEn: 'Confirm primary/secondary office phone, email, and event dates before public launch.',
    helperHi: 'लाइव करने से पहले फ़ोन, ईमेल व कार्यक्रम तिथियाँ सत्यापित करें।',
  },
];

function cleanBoundedText(value: unknown, fallback: string, maxLen = 80): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

export function getEffectiveCampusFacts(
  config: Pick<
    SchoolConfig,
    'campusProfile' | 'cbseAffiliationNo' | 'schoolCode' | 'foundationName' | 'principalName'
  >
): CampusFactsProfile & { cbseAffiliationNo: string; schoolCode: string } {
  const raw = config.campusProfile;
  return {
    campusAreaSqm: cleanBoundedText(raw?.campusAreaSqm, DEFAULT_CAMPUS_PROFILE.campusAreaSqm, 40),
    classroomsCount: cleanBoundedText(raw?.classroomsCount, DEFAULT_CAMPUS_PROFILE.classroomsCount, 24),
    labsCount: cleanBoundedText(raw?.labsCount, DEFAULT_CAMPUS_PROFILE.labsCount, 24),
    labAreaSqm: cleanBoundedText(raw?.labAreaSqm, DEFAULT_CAMPUS_PROFILE.labAreaSqm, 40),
    libraryAreaSqm: cleanBoundedText(raw?.libraryAreaSqm, DEFAULT_CAMPUS_PROFILE.libraryAreaSqm, 40),
    facultyCount: cleanBoundedText(raw?.facultyCount, DEFAULT_CAMPUS_PROFILE.facultyCount, 24),
    studentStrengthLabel: cleanBoundedText(
      raw?.studentStrengthLabel,
      DEFAULT_CAMPUS_PROFILE.studentStrengthLabel,
      30
    ),
    foundedYear: cleanBoundedText(raw?.foundedYear, DEFAULT_CAMPUS_PROFILE.foundedYear, 16),
    cbseRecordYear: cleanBoundedText(raw?.cbseRecordYear, DEFAULT_CAMPUS_PROFILE.cbseRecordYear, 16),
    affiliationValidUntil: cleanBoundedText(
      raw?.affiliationValidUntil,
      DEFAULT_CAMPUS_PROFILE.affiliationValidUntil,
      40
    ),
    affiliationValidUntilHi: cleanBoundedText(
      raw?.affiliationValidUntilHi,
      DEFAULT_CAMPUS_PROFILE.affiliationValidUntilHi,
      40
    ),
    founderMemorialName: cleanBoundedText(
      raw?.founderMemorialName,
      DEFAULT_CAMPUS_PROFILE.founderMemorialName,
      80
    ),
    founderMemorialNameHi: cleanBoundedText(
      raw?.founderMemorialNameHi,
      DEFAULT_CAMPUS_PROFILE.founderMemorialNameHi,
      80
    ),
    showFeeDisclaimerNote:
      typeof raw?.showFeeDisclaimerNote === 'boolean'
        ? raw.showFeeDisclaimerNote
        : DEFAULT_CAMPUS_PROFILE.showFeeDisclaimerNote,
    cbseAffiliationNo: cleanBoundedText(config.cbseAffiliationNo, '3330048', 30),
    schoolCode: cleanBoundedText(config.schoolCode, '15245', 30),
  };
}

export function getEffectiveLeaders(
  config: Pick<SchoolConfig, 'governanceLeaders' | 'principalName'>
): GovernanceLeaderProfile[] {
  const saved = Array.isArray(config.governanceLeaders) ? config.governanceLeaders : [];
  const byId = new Map(saved.map((item) => [item.id, item]));
  const cleanConfigPrincipal = config.principalName.replace(/\s*\([^)]*\)/g, '').trim();

  return DEFAULT_GOVERNANCE_LEADERS.map((def) => {
    const custom = byId.get(def.id);
    const defaultName = def.id === 'principal' && cleanConfigPrincipal ? cleanConfigPrincipal : def.name;
    return {
      id: def.id,
      name: cleanBoundedText(custom?.name, defaultName, 80),
      roleEn: cleanBoundedText(custom?.roleEn, def.roleEn, 80),
      roleHi: cleanBoundedText(custom?.roleHi, def.roleHi, 80),
      noteEn: cleanBoundedText(custom?.noteEn, def.noteEn, 120),
      noteHi: cleanBoundedText(custom?.noteHi, def.noteHi, 120),
    };
  });
}

export function createInitialFactCheckClaims(
  preconfirmedIds: string[] = [],
  actorName = 'System Seed'
): Record<string, FactCheckClaimRecord> {
  const preSet = new Set(preconfirmedIds);
  const claims: Record<string, FactCheckClaimRecord> = {};
  for (const def of FACT_CHECK_CLAIM_DEFINITIONS) {
    const isConfirmed = preSet.has(def.id);
    claims[def.id] = {
      confirmed: isConfirmed,
      ...(isConfirmed ? { confirmedBy: actorName, confirmedAt: new Date().toISOString() } : {}),
    };
  }
  return claims;
}

export function toggleClaimConfirmation(
  existingClaims: Record<string, FactCheckClaimRecord> | undefined,
  claimId: string,
  confirmed: boolean,
  actorName: string,
  timestampIso = new Date().toISOString()
): Record<string, FactCheckClaimRecord> {
  const next: Record<string, FactCheckClaimRecord> = { ...(existingClaims ?? {}) };
  next[claimId] = confirmed
    ? {
        confirmed: true,
        confirmedBy: cleanBoundedText(actorName, 'Management', 80),
        confirmedAt: timestampIso,
      }
    : {
        confirmed: false,
      };
  return next;
}

export function confirmAllClaims(
  existingClaims: Record<string, FactCheckClaimRecord> | undefined,
  actorName: string,
  timestampIso = new Date().toISOString()
): Record<string, FactCheckClaimRecord> {
  const next: Record<string, FactCheckClaimRecord> = { ...(existingClaims ?? {}) };
  const safeActor = cleanBoundedText(actorName, 'Management', 80);
  for (const def of FACT_CHECK_CLAIM_DEFINITIONS) {
    next[def.id] = {
      confirmed: true,
      confirmedBy: safeActor,
      confirmedAt: next[def.id]?.confirmedAt || timestampIso,
    };
  }
  return next;
}

export function summarizeFactCheckStatus(
  config: Pick<SchoolConfig, 'factCheckClaims'>
): {
  total: number;
  confirmedCount: number;
  pendingCount: number;
  percent: number;
  isFullyVerified: boolean;
  claims: Array<FactCheckClaimDefinition & FactCheckClaimRecord>;
} {
  const map = config.factCheckClaims ?? {};
  const claims = FACT_CHECK_CLAIM_DEFINITIONS.map((def) => {
    const record = map[def.id];
    return {
      ...def,
      confirmed: Boolean(record?.confirmed),
      confirmedBy: record?.confirmedBy,
      confirmedAt: record?.confirmedAt,
    };
  });
  const total = claims.length;
  const confirmedCount = claims.filter((c) => c.confirmed).length;
  const pendingCount = total - confirmedCount;
  const percent = total > 0 ? Math.round((confirmedCount / total) * 100) : 0;
  return {
    total,
    confirmedCount,
    pendingCount,
    percent,
    isFullyVerified: total > 0 && pendingCount === 0,
    claims,
  };
}

export function sanitizeCampusProfile(input: Partial<CampusFactsProfile>): CampusFactsProfile {
  return {
    campusAreaSqm: cleanBoundedText(input.campusAreaSqm, DEFAULT_CAMPUS_PROFILE.campusAreaSqm, 40),
    classroomsCount: cleanBoundedText(input.classroomsCount, DEFAULT_CAMPUS_PROFILE.classroomsCount, 24),
    labsCount: cleanBoundedText(input.labsCount, DEFAULT_CAMPUS_PROFILE.labsCount, 24),
    labAreaSqm: cleanBoundedText(input.labAreaSqm, DEFAULT_CAMPUS_PROFILE.labAreaSqm, 40),
    libraryAreaSqm: cleanBoundedText(input.libraryAreaSqm, DEFAULT_CAMPUS_PROFILE.libraryAreaSqm, 40),
    facultyCount: cleanBoundedText(input.facultyCount, DEFAULT_CAMPUS_PROFILE.facultyCount, 24),
    studentStrengthLabel: cleanBoundedText(
      input.studentStrengthLabel,
      DEFAULT_CAMPUS_PROFILE.studentStrengthLabel,
      30
    ),
    foundedYear: cleanBoundedText(input.foundedYear, DEFAULT_CAMPUS_PROFILE.foundedYear, 16),
    cbseRecordYear: cleanBoundedText(input.cbseRecordYear, DEFAULT_CAMPUS_PROFILE.cbseRecordYear, 16),
    affiliationValidUntil: cleanBoundedText(
      input.affiliationValidUntil,
      DEFAULT_CAMPUS_PROFILE.affiliationValidUntil,
      40
    ),
    affiliationValidUntilHi: cleanBoundedText(
      input.affiliationValidUntilHi,
      DEFAULT_CAMPUS_PROFILE.affiliationValidUntilHi,
      40
    ),
    founderMemorialName: cleanBoundedText(
      input.founderMemorialName,
      DEFAULT_CAMPUS_PROFILE.founderMemorialName,
      80
    ),
    founderMemorialNameHi: cleanBoundedText(
      input.founderMemorialNameHi,
      DEFAULT_CAMPUS_PROFILE.founderMemorialNameHi,
      80
    ),
    showFeeDisclaimerNote:
      typeof input.showFeeDisclaimerNote === 'boolean'
        ? input.showFeeDisclaimerNote
        : DEFAULT_CAMPUS_PROFILE.showFeeDisclaimerNote,
  };
}

export function sanitizeGovernanceLeaders(items: GovernanceLeaderProfile[]): GovernanceLeaderProfile[] {
  const byId = new Map(items.map((x) => [x.id, x]));
  return DEFAULT_GOVERNANCE_LEADERS.map((def) => {
    const incoming = byId.get(def.id);
    return {
      id: def.id,
      name: cleanBoundedText(incoming?.name, def.name, 80),
      roleEn: cleanBoundedText(incoming?.roleEn, def.roleEn, 80),
      roleHi: cleanBoundedText(incoming?.roleHi, def.roleHi, 80),
      noteEn: cleanBoundedText(incoming?.noteEn, def.noteEn, 120),
      noteHi: cleanBoundedText(incoming?.noteHi, def.noteHi, 120),
    };
  });
}
