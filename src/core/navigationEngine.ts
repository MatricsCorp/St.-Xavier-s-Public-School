import type { NavSection } from '../components/DashboardView';
import type { Language } from '../types/school';

export type AppOverlayId =
  | 'mobile_menu'
  | 'landing_nav'
  | 'virtual_tour'
  | 'gallery_lightbox'
  | 'fee_table'
  | 'print_doc'
  | 'manual_share'
  | 'disclosure';

export interface AppRouteState {
  surface: 'landing' | 'workspace';
  section: NavSection;
  subTab?: string;
  studentId?: string;
  studentTab?: string;
  overlay?: AppOverlayId | null;
  stackIndex: number;
}

export const VALID_NAV_SECTIONS: readonly NavSection[] = [
  'dashboard',
  'students',
  'attendance',
  'fees',
  'exams',
  'communications',
  'parent_portal',
  'campus_hr',
  'privacy_compliance',
  'ai_settings',
] as const;

export const VALID_OVERLAYS: readonly AppOverlayId[] = [
  'mobile_menu',
  'landing_nav',
  'virtual_tour',
  'gallery_lightbox',
  'fee_table',
  'print_doc',
  'manual_share',
  'disclosure',
] as const;

export const DEFAULT_SUB_TABS: Partial<Record<NavSection, string>> = {
  students: 'directory',
  attendance: 'attendance',
  fees: 'collection',
  communications: 'cost',
  campus_hr: 'hr',
  privacy_compliance: 'consents',
  ai_settings: 'ai',
};

const VALID_SUB_TABS: Partial<Record<NavSection, readonly string[]>> = {
  students: ['directory', 'admissions', 'apaar'],
  attendance: ['attendance', 'homework', 'timetable'],
  fees: ['collection', 'expenses', 'structures'],
  communications: ['cost', 'manual_share', 'queue', 'policy', 'self_service', 'notices'],
  campus_hr: ['hr', 'welfare', 'campus'],
  privacy_compliance: ['consents', 'requests', 'disclosure', 'audit'],
  ai_settings: ['ai', 'settings', 'rbac', 'audit'],
};

export function isValidNavSection(value: unknown): value is NavSection {
  return typeof value === 'string' && (VALID_NAV_SECTIONS as readonly string[]).includes(value);
}

export function isValidOverlay(value: unknown): value is AppOverlayId {
  return typeof value === 'string' && (VALID_OVERLAYS as readonly string[]).includes(value);
}

export function normalizeSubTab(section: NavSection, subTab?: string): string | undefined {
  const allowed = VALID_SUB_TABS[section];
  if (!allowed || allowed.length === 0) return undefined;
  if (subTab && allowed.includes(subTab)) return subTab;
  return DEFAULT_SUB_TABS[section];
}

export function createInitialRoute(options: {
  showLanding: boolean;
  section?: NavSection;
  overlay?: AppOverlayId | null;
}): AppRouteState {
  const section = options.section ?? 'dashboard';
  return {
    surface: options.showLanding ? 'landing' : 'workspace',
    section,
    subTab: options.showLanding ? undefined : normalizeSubTab(section),
    studentId: undefined,
    studentTab: undefined,
    overlay: options.overlay ?? null,
    stackIndex: 0,
  };
}

/**
 * Serializes an AppRouteState into a clean hash URL starting with "#/"
 * so browser history and Android edge-swipe back treat every view transition
 * as a real navigable history entry without colliding with landing anchor IDs.
 */
export function serializeRouteToHash(route: AppRouteState): string {
  const params = new URLSearchParams();
  let path = '/landing';

  if (route.surface === 'workspace') {
    if (route.section === 'students' && route.studentId) {
      path = `/students/${encodeURIComponent(route.studentId)}`;
      if (route.studentTab && route.studentTab !== 'overview') {
        params.set('tab', route.studentTab);
      }
    } else {
      path = `/${route.section}`;
      const defaultTab = DEFAULT_SUB_TABS[route.section];
      if (route.subTab && route.subTab !== defaultTab) {
        params.set('tab', route.subTab);
      }
    }
  }

  if (route.overlay) {
    params.set('modal', route.overlay);
  }

  const query = params.toString();
  return query ? `#${path}?${query}` : `#${path}`;
}

/**
 * Parses a URL hash back into an AppRouteState.
 * Plain landing-page section anchors like "#admissions" or "" map safely to the landing surface.
 */
export function parseHashToRoute(hash: string, fallbackStackIndex = 0): AppRouteState | null {
  if (!hash || hash === '#') {
    return null;
  }

  // Plain in-page anchor on landing page (e.g. #admissions, #academics, #top)
  if (!hash.startsWith('#/')) {
    return {
      surface: 'landing',
      section: 'dashboard',
      overlay: null,
      stackIndex: fallbackStackIndex,
    };
  }

  const withoutPrefix = hash.slice(2); // strip "#/"
  const [rawPath, rawQuery = ''] = withoutPrefix.split('?');
  const segments = rawPath.split('/').filter(Boolean);
  const params = new URLSearchParams(rawQuery);
  const modalParam = params.get('modal');
  const overlay: AppOverlayId | null = isValidOverlay(modalParam) ? modalParam : null;
  const tabParam = params.get('tab') ?? undefined;

  if (segments.length === 0 || segments[0] === 'landing') {
    return {
      surface: 'landing',
      section: 'dashboard',
      overlay,
      stackIndex: fallbackStackIndex,
    };
  }

  const first = segments[0];
  if (!isValidNavSection(first)) {
    return {
      surface: 'landing',
      section: 'dashboard',
      overlay: null,
      stackIndex: fallbackStackIndex,
    };
  }

  if (first === 'students' && segments[1]) {
    let decodedId = segments[1];
    try {
      decodedId = decodeURIComponent(segments[1]);
    } catch {
      // Keep raw segment if malformed URI sequence
    }
    return {
      surface: 'workspace',
      section: 'students',
      subTab: 'directory',
      studentId: decodedId,
      studentTab: tabParam || 'overview',
      overlay,
      stackIndex: fallbackStackIndex,
    };
  }

  return {
    surface: 'workspace',
    section: first,
    subTab: normalizeSubTab(first, tabParam),
    studentId: undefined,
    studentTab: undefined,
    overlay,
    stackIndex: fallbackStackIndex,
  };
}

export function isValidRouteState(value: unknown): value is AppRouteState {
  if (!value || typeof value !== 'object') return false;
  const obj = value as Record<string, unknown>;
  if (obj.surface !== 'landing' && obj.surface !== 'workspace') return false;
  if (!isValidNavSection(obj.section)) return false;
  if (obj.overlay != null && !isValidOverlay(obj.overlay)) return false;
  if (typeof obj.stackIndex !== 'number' || !Number.isFinite(obj.stackIndex)) return false;
  return true;
}

export function areRoutesEqual(a: AppRouteState, b: AppRouteState): boolean {
  return (
    a.surface === b.surface &&
    a.section === b.section &&
    (a.subTab ?? '') === (b.subTab ?? '') &&
    (a.studentId ?? '') === (b.studentId ?? '') &&
    (a.studentTab ?? '') === (b.studentTab ?? '') &&
    (a.overlay ?? null) === (b.overlay ?? null)
  );
}

/**
 * Computes the natural logical parent route when a user taps Back without prior
 * browser history (for example after opening a deep link or refreshing directly on a page).
 */
export function getFallbackParentRoute(current: AppRouteState): AppRouteState | null {
  if (current.overlay) {
    return { ...current, overlay: null, stackIndex: Math.max(0, current.stackIndex - 1) };
  }
  if (current.surface === 'landing') {
    return null;
  }
  if (current.section === 'students' && current.studentId) {
    if (current.studentTab && current.studentTab !== 'overview') {
      return { ...current, studentTab: 'overview', stackIndex: Math.max(0, current.stackIndex - 1) };
    }
    return {
      ...current,
      studentId: undefined,
      studentTab: undefined,
      subTab: 'directory',
      stackIndex: Math.max(0, current.stackIndex - 1),
    };
  }
  const defaultTab = DEFAULT_SUB_TABS[current.section];
  if (defaultTab && current.subTab && current.subTab !== defaultTab) {
    return {
      ...current,
      subTab: defaultTab,
      stackIndex: Math.max(0, current.stackIndex - 1),
    };
  }
  if (current.section !== 'dashboard') {
    return {
      surface: 'workspace',
      section: 'dashboard',
      subTab: undefined,
      studentId: undefined,
      studentTab: undefined,
      overlay: null,
      stackIndex: Math.max(0, current.stackIndex - 1),
    };
  }
  return {
    surface: 'landing',
    section: 'dashboard',
    subTab: undefined,
    studentId: undefined,
    studentTab: undefined,
    overlay: null,
    stackIndex: 0,
  };
}

const SECTION_TITLES: Record<NavSection, { en: string; hi: string }> = {
  dashboard: { en: 'Dashboard', hi: 'डैशबोर्ड' },
  students: { en: 'Students & Admissions', hi: 'छात्र एवं प्रवेश' },
  attendance: { en: 'Attendance & Academics', hi: 'उपस्थिति एवं शिक्षा' },
  fees: { en: 'Fees & Accounting', hi: 'फ़ीस एवं लेखा' },
  exams: { en: 'Exams & Report Cards', hi: 'परीक्षा एवं रिपोर्ट कार्ड' },
  communications: { en: 'Communications', hi: 'सूचना एवं संदेश' },
  parent_portal: { en: 'Parent Portal', hi: 'अभिभावक पोर्टल' },
  campus_hr: { en: 'Campus, HR & Welfare', hi: 'परिसर, स्टाफ़ एवं कल्याण' },
  privacy_compliance: { en: 'Privacy & Compliance', hi: 'गोपनीयता एवं अनुपालन' },
  ai_settings: { en: 'AI & Settings', hi: 'AI एवं सेटिंग्स' },
};

export function getRouteShortTitle(route: AppRouteState, language: Language): string {
  if (route.surface === 'landing') {
    return language === 'hi' ? 'स्कूल वेबसाइट' : 'School Website';
  }
  if (route.section === 'students' && route.studentId) {
    return language === 'hi' ? 'छात्र 360° प्रोफ़ाइल' : 'Student 360° Profile';
  }
  return SECTION_TITLES[route.section][language];
}

export function getBackButtonLabel(
  previousRoute: AppRouteState | null,
  language: Language
): string {
  if (!previousRoute) {
    return language === 'hi' ? 'पिछला पेज' : 'Previous Page';
  }
  const target = getRouteShortTitle(previousRoute, language);
  return language === 'hi' ? `${target} पर वापस जाएँ` : `Back to ${target}`;
}

/* -------------------------------------------------------------------------- */
/* Android-Style Screen Edge Swipe-Back Pure Gesture Evaluation               */
/* -------------------------------------------------------------------------- */

export type SwipeEdge = 'left' | 'right';

export interface EdgeSwipeConfig {
  /** Max distance in CSS pixels from left or right screen border where a swipe can start */
  edgeZonePx: number;
  /** Inward horizontal distance required to trigger back navigation */
  triggerDistancePx: number;
  /** Maximum horizontal distance used to clamp indicator visual progress */
  maxPullPx: number;
  /** Fast flick minimum distance when horizontal velocity is high */
  quickFlickDistancePx: number;
  /** Fast flick velocity threshold in px/ms */
  quickFlickVelocityPxPerMs: number;
  /** Vertical-to-horizontal ratio above which the gesture cancels as vertical scroll */
  verticalCancelRatio: number;
}

export const DEFAULT_EDGE_SWIPE_CONFIG: EdgeSwipeConfig = {
  edgeZonePx: 30,
  triggerDistancePx: 68,
  maxPullPx: 120,
  quickFlickDistancePx: 42,
  quickFlickVelocityPxPerMs: 0.45,
  verticalCancelRatio: 1.15,
};

export function detectSwipeEdge(
  startX: number,
  viewportWidth: number,
  edgeZonePx = DEFAULT_EDGE_SWIPE_CONFIG.edgeZonePx
): SwipeEdge | null {
  if (viewportWidth <= 0) return null;
  if (startX >= 0 && startX <= edgeZonePx) return 'left';
  if (startX <= viewportWidth && startX >= viewportWidth - edgeZonePx) return 'right';
  return null;
}

export interface EdgeSwipeEvaluation {
  status: 'idle' | 'dragging' | 'cancelled';
  edge: SwipeEdge;
  /** Positive inward pull distance in pixels */
  inwardDx: number;
  /** Clamped 0..1 progress toward trigger threshold */
  progress: number;
  /** True if releasing right now should navigate back */
  shouldTrigger: boolean;
}

export function evaluateEdgeSwipeMove(input: {
  edge: SwipeEdge;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  elapsedMs: number;
  config?: EdgeSwipeConfig;
}): EdgeSwipeEvaluation {
  const cfg = input.config ?? DEFAULT_EDGE_SWIPE_CONFIG;
  const rawDx = input.currentX - input.startX;
  const inwardDx = input.edge === 'left' ? rawDx : -rawDx;
  const absDy = Math.abs(input.currentY - input.startY);
  const absDx = Math.abs(rawDx);

  // If user is pulling outward toward the border or scrolling vertically, cancel cleanly
  if (inwardDx < -6 || (absDy > 14 && absDy > absDx * cfg.verticalCancelRatio)) {
    return {
      status: 'cancelled',
      edge: input.edge,
      inwardDx: 0,
      progress: 0,
      shouldTrigger: false,
    };
  }

  const clampedPull = Math.max(0, Math.min(cfg.maxPullPx, inwardDx));
  const progress = Math.min(1, clampedPull / cfg.triggerDistancePx);
  const velocity = input.elapsedMs > 0 ? inwardDx / input.elapsedMs : 0;
  const shouldTrigger =
    inwardDx >= cfg.triggerDistancePx ||
    (inwardDx >= cfg.quickFlickDistancePx && velocity >= cfg.quickFlickVelocityPxPerMs);

  return {
    status: inwardDx >= 8 ? 'dragging' : 'idle',
    edge: input.edge,
    inwardDx: clampedPull,
    progress,
    shouldTrigger,
  };
}
