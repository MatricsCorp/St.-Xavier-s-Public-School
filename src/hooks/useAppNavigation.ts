import { useCallback, useEffect, useRef, useState } from 'react';
import type { NavSection } from '../components/DashboardView';
import {
  areRoutesEqual,
  createInitialRoute,
  getFallbackParentRoute,
  isValidRouteState,
  normalizeSubTab,
  parseHashToRoute,
  serializeRouteToHash,
  type AppOverlayId,
  type AppRouteState,
} from '../core/navigationEngine';

function buildUrlWithHash(route: AppRouteState): string {
  if (typeof window === 'undefined') return serializeRouteToHash(route);
  return `${window.location.pathname}${window.location.search}${serializeRouteToHash(route)}`;
}

function resolveInitialRoute(): AppRouteState {
  if (typeof window === 'undefined') {
    return createInitialRoute({ showLanding: true });
  }

  // Restore exact route state if browser already holds our history entry (e.g. reload or bfcache)
  if (isValidRouteState(window.history.state)) {
    return window.history.state;
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get('portal_doc')) {
    return createInitialRoute({ showLanding: false, section: 'parent_portal' });
  }

  const parsedHash = parseHashToRoute(window.location.hash, 0);
  if (parsedHash) {
    return parsedHash;
  }

  if (params.get('autostart') === '1') {
    return createInitialRoute({ showLanding: false, section: 'dashboard' });
  }

  return createInitialRoute({ showLanding: true });
}

export interface AppNavigationController {
  route: AppRouteState;
  previousRoute: AppRouteState | null;
  canGoBack: boolean;
  goBack: () => void;
  goToLanding: () => void;
  enterWorkspace: (section?: NavSection, subTab?: string) => void;
  navigateSection: (section: NavSection, subTab?: string) => void;
  setSubTab: (subTab: string) => void;
  openStudent360: (studentId: string, studentTab?: string) => void;
  selectStudent360: (studentId: string) => void;
  setStudent360Tab: (studentTab: string) => void;
  closeStudent360: () => void;
  openOverlay: (overlay: AppOverlayId) => void;
  closeOverlay: (overlay?: AppOverlayId) => void;
}

export function useAppNavigation(): AppNavigationController {
  const [route, setRoute] = useState<AppRouteState>(resolveInitialRoute);
  const routeRef = useRef<AppRouteState>(route);
  const stackRef = useRef<AppRouteState[]>([route]);
  const [previousRoute, setPreviousRoute] = useState<AppRouteState | null>(() =>
    getFallbackParentRoute(route)
  );

  const syncPreviousRoute = useCallback((current: AppRouteState) => {
    if (current.stackIndex > 0) {
      const prevInStack = stackRef.current[current.stackIndex - 1];
      if (prevInStack) {
        setPreviousRoute(prevInStack);
        return;
      }
    }
    setPreviousRoute(getFallbackParentRoute(current));
  }, []);

  // Stamp the initial history entry once on mount while preserving landing section anchors (e.g. #admissions)
  useEffect(() => {
    const initial = routeRef.current;
    const rawHash = typeof window !== 'undefined' ? window.location.hash : '';
    const isLandingAnchor =
      initial.surface === 'landing' && rawHash && !rawHash.startsWith('#/') && rawHash !== '#';

    try {
      const targetUrl = isLandingAnchor
        ? `${window.location.pathname}${window.location.search}${rawHash}`
        : buildUrlWithHash(initial);
      window.history.replaceState(initial, '', targetUrl);
    } catch {
      // Guard against restricted sandboxed history environments
    }

    if (isLandingAnchor) {
      const id = rawHash.slice(1);
      window.requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    syncPreviousRoute(initial);
  }, [syncPreviousRoute]);

  // Listen for browser Back/Forward, Android system edge-swipe-back, and in-page anchor links
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      let next: AppRouteState | null = null;
      const rawHash = window.location.hash;
      if (rawHash && !rawHash.startsWith('#/') && rawHash !== '#') {
        next = createInitialRoute({ showLanding: true });
        const el = document.getElementById(rawHash.slice(1));
        if (el) window.requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      } else if (isValidRouteState(event.state)) {
        next = event.state;
      } else {
        const parsed = parseHashToRoute(rawHash, 0);
        next = parsed ?? createInitialRoute({ showLanding: true });
      }

      routeRef.current = next;
      stackRef.current[next.stackIndex] = next;
      setRoute(next);
      syncPreviousRoute(next);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [syncPreviousRoute]);

  const commitRoute = useCallback(
    (
      buildNext: (current: AppRouteState) => Omit<AppRouteState, 'stackIndex'>,
      options?: { replace?: boolean; scrollToTop?: boolean }
    ) => {
      const current = routeRef.current;
      const candidateWithoutIndex = buildNext(current);
      const nextIndex = options?.replace ? current.stackIndex : current.stackIndex + 1;
      const next: AppRouteState = {
        ...candidateWithoutIndex,
        stackIndex: nextIndex,
      };

      if (areRoutesEqual(current, next)) {
        return;
      }

      try {
        if (options?.replace) {
          window.history.replaceState(next, '', buildUrlWithHash(next));
          stackRef.current[nextIndex] = next;
        } else {
          window.history.pushState(next, '', buildUrlWithHash(next));
          stackRef.current = stackRef.current.slice(0, nextIndex);
          stackRef.current.push(next);
        }
      } catch {
        stackRef.current[nextIndex] = next;
      }

      routeRef.current = next;
      setRoute(next);
      syncPreviousRoute(next);

      if (options?.scrollToTop) {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    },
    [syncPreviousRoute]
  );

  const goBack = useCallback(() => {
    const current = routeRef.current;
    if (current.stackIndex > 0) {
      window.history.back();
      return;
    }

    const fallback = getFallbackParentRoute(current);
    if (!fallback) return;

    commitRoute(
      () => ({
        surface: fallback.surface,
        section: fallback.section,
        subTab: fallback.subTab,
        studentId: fallback.studentId,
        studentTab: fallback.studentTab,
        overlay: fallback.overlay ?? null,
      }),
      { replace: true, scrollToTop: fallback.surface !== current.surface || fallback.section !== current.section }
    );
  }, [commitRoute]);

  // Escape key closes any active modal/overlay cleanly in sync with browser history
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && routeRef.current.overlay) {
        e.preventDefault();
        goBack();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goBack]);

  const goToLanding = useCallback(() => {
    const replacingDrawer =
      routeRef.current.overlay === 'mobile_menu' || routeRef.current.overlay === 'landing_nav';
    commitRoute(
      () => ({
        surface: 'landing',
        section: 'dashboard',
        subTab: undefined,
        studentId: undefined,
        studentTab: undefined,
        overlay: null,
      }),
      { replace: replacingDrawer, scrollToTop: true }
    );
  }, [commitRoute]);

  const enterWorkspace = useCallback(
    (section?: NavSection, subTab?: string) => {
      const replacingDrawer =
        routeRef.current.overlay === 'mobile_menu' || routeRef.current.overlay === 'landing_nav';
      commitRoute(
        (current) => {
          const targetSection = section ?? current.section ?? 'dashboard';
          return {
            surface: 'workspace',
            section: targetSection,
            subTab: normalizeSubTab(targetSection, subTab),
            studentId: undefined,
            studentTab: undefined,
            overlay: null,
          };
        },
        { replace: replacingDrawer, scrollToTop: true }
      );
    },
    [commitRoute]
  );

  const navigateSection = useCallback(
    (section: NavSection, subTab?: string) => {
      const replacingDrawer =
        routeRef.current.overlay === 'mobile_menu' || routeRef.current.overlay === 'landing_nav';
      commitRoute(
        () => ({
          surface: 'workspace',
          section,
          subTab: normalizeSubTab(section, subTab),
          studentId: undefined,
          studentTab: undefined,
          overlay: null,
        }),
        { replace: replacingDrawer, scrollToTop: true }
      );
    },
    [commitRoute]
  );

  const setSubTab = useCallback(
    (subTab: string) => {
      commitRoute((current) => ({
        ...current,
        surface: 'workspace',
        subTab: normalizeSubTab(current.section, subTab),
        studentId: undefined,
        studentTab: undefined,
        overlay: null,
      }));
    },
    [commitRoute]
  );

  const openStudent360 = useCallback(
    (studentId: string, studentTab = 'overview') => {
      commitRoute(
        () => ({
          surface: 'workspace',
          section: 'students',
          subTab: 'directory',
          studentId,
          studentTab,
          overlay: null,
        }),
        { scrollToTop: true }
      );
    },
    [commitRoute]
  );

  const selectStudent360 = useCallback(
    (studentId: string) => {
      commitRoute(
        (current) => ({
          ...current,
          surface: 'workspace',
          section: 'students',
          subTab: 'directory',
          studentId,
          studentTab: current.studentTab ?? 'overview',
          overlay: null,
        }),
        { replace: true }
      );
    },
    [commitRoute]
  );

  const setStudent360Tab = useCallback(
    (studentTab: string) => {
      commitRoute((current) => ({
        ...current,
        studentTab,
        overlay: null,
      }));
    },
    [commitRoute]
  );

  const closeStudent360 = useCallback(() => {
    const current = routeRef.current;
    const prevInStack = current.stackIndex > 0 ? stackRef.current[current.stackIndex - 1] : null;
    if (
      prevInStack &&
      prevInStack.surface === 'workspace' &&
      prevInStack.section === 'students' &&
      !prevInStack.studentId &&
      !prevInStack.overlay
    ) {
      window.history.back();
      return;
    }

    commitRoute(
      (curr) => ({
        ...curr,
        surface: 'workspace',
        section: 'students',
        subTab: 'directory',
        studentId: undefined,
        studentTab: undefined,
        overlay: null,
      }),
      { scrollToTop: true }
    );
  }, [commitRoute]);

  const openOverlay = useCallback(
    (overlay: AppOverlayId) => {
      commitRoute((current) => ({
        ...current,
        overlay,
      }));
    },
    [commitRoute]
  );

  const closeOverlay = useCallback(
    (overlay?: AppOverlayId) => {
      const current = routeRef.current;
      if (!current.overlay) return;
      if (overlay && current.overlay !== overlay) return;

      const prevInStack = current.stackIndex > 0 ? stackRef.current[current.stackIndex - 1] : null;
      if (prevInStack && prevInStack.overlay !== current.overlay) {
        window.history.back();
        return;
      }

      commitRoute(
        (curr) => ({
          ...curr,
          overlay: null,
        }),
        { replace: true }
      );
    },
    [commitRoute]
  );

  const canGoBack = route.stackIndex > 0 || getFallbackParentRoute(route) !== null;

  return {
    route,
    previousRoute,
    canGoBack,
    goBack,
    goToLanding,
    enterWorkspace,
    navigateSection,
    setSubTab,
    openStudent360,
    selectStudent360,
    setStudent360Tab,
    closeStudent360,
    openOverlay,
    closeOverlay,
  };
}
