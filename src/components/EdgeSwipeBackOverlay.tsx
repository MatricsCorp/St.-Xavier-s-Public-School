import { useEffect, useRef, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import {
  DEFAULT_EDGE_SWIPE_CONFIG,
  detectSwipeEdge,
  evaluateEdgeSwipeMove,
  type SwipeEdge,
} from '../core/navigationEngine';

interface Props {
  enabled: boolean;
  onSwipeBack: () => void;
}

interface ActiveSwipeVisual {
  edge: SwipeEdge;
  y: number;
  progress: number;
  ready: boolean;
}

/**
 * Checks whether an element or its ancestors can horizontally scroll
 * in the direction of the edge swipe so we never hijack table scrolling.
 */
function hasCompetingHorizontalScroll(target: EventTarget | null, edge: SwipeEdge): boolean {
  let node = target instanceof HTMLElement ? target : null;
  while (node && node !== document.body) {
    if (node.scrollWidth > node.clientWidth + 4) {
      const style = window.getComputedStyle(node);
      if (style.overflowX === 'auto' || style.overflowX === 'scroll') {
        if (edge === 'left' && node.scrollLeft > 4) return true;
        if (edge === 'right' && node.scrollLeft + node.clientWidth < node.scrollWidth - 4) return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}

/**
 * Android-style left & right screen-edge swipe-back gesture detector with
 * a crisp floating edge chevron pill indicator.
 * Works alongside native Android Chrome popstate so swiping from either corner/edge
 * reliably returns to the previous page inside PWAs, WebViews, iOS, and embedded previews.
 */
export function EdgeSwipeBackOverlay({ enabled, onSwipeBack }: Props) {
  const [visual, setVisual] = useState<ActiveSwipeVisual | null>(null);
  const gestureRef = useRef<{
    edge: SwipeEdge;
    startX: number;
    startY: number;
    startTime: number;
    cancelled: boolean;
    ready: boolean;
  } | null>(null);
  const onSwipeBackRef = useRef(onSwipeBack);
  onSwipeBackRef.current = onSwipeBack;

  useEffect(() => {
    if (!enabled) {
      gestureRef.current = null;
      setVisual(null);
      return;
    }

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) {
        gestureRef.current = null;
        setVisual(null);
        return;
      }
      const touch = e.touches[0];
      const edge = detectSwipeEdge(
        touch.clientX,
        window.innerWidth,
        DEFAULT_EDGE_SWIPE_CONFIG.edgeZonePx
      );
      if (!edge) return;
      if (hasCompetingHorizontalScroll(e.target, edge)) return;

      gestureRef.current = {
        edge,
        startX: touch.clientX,
        startY: touch.clientY,
        startTime: Date.now(),
        cancelled: false,
        ready: false,
      };
    };

    const handleTouchMove = (e: TouchEvent) => {
      const g = gestureRef.current;
      if (!g || g.cancelled || e.touches.length !== 1) return;

      const touch = e.touches[0];
      const evalResult = evaluateEdgeSwipeMove({
        edge: g.edge,
        startX: g.startX,
        startY: g.startY,
        currentX: touch.clientX,
        currentY: touch.clientY,
        elapsedMs: Math.max(1, Date.now() - g.startTime),
      });

      if (evalResult.status === 'cancelled') {
        g.cancelled = true;
        setVisual(null);
        return;
      }

      g.ready = evalResult.shouldTrigger;
      if (evalResult.status === 'dragging') {
        const clampedY = Math.max(76, Math.min(window.innerHeight - 76, touch.clientY));
        setVisual({
          edge: g.edge,
          y: clampedY,
          progress: evalResult.progress,
          ready: evalResult.shouldTrigger,
        });
      } else {
        setVisual(null);
      }
    };

    const handleTouchEnd = () => {
      const g = gestureRef.current;
      gestureRef.current = null;
      setVisual(null);

      if (g && !g.cancelled && g.ready) {
        try {
          if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate(10);
          }
        } catch {
          // Vibration API not permitted or unsupported
        }
        onSwipeBackRef.current();
      }
    };

    const handleTouchCancel = () => {
      gestureRef.current = null;
      setVisual(null);
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchCancel, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchCancel);
    };
  }, [enabled]);

  if (!visual) return null;

  const isLeft = visual.edge === 'left';
  const slideOffset = Math.round(visual.progress * 26);

  return (
    <div
      data-testid="edge-swipe-indicator"
      aria-hidden="true"
      className="no-print fixed inset-0 z-[100] pointer-events-none"
    >
      <div
        className={`fixed flex items-center justify-center w-11 h-11 rounded-full shadow-lg transition-colors duration-100 ${
          visual.ready
            ? 'bg-[#1557C0] text-white scale-105'
            : 'bg-[#0E2356]/88 text-white/95 scale-95'
        }`}
        style={{
          top: `${visual.y - 22}px`,
          left: isLeft ? `${-12 + slideOffset}px` : undefined,
          right: !isLeft ? `${-12 + slideOffset}px` : undefined,
          opacity: Math.max(0.35, Math.min(1, visual.progress * 1.25)),
        }}
      >
        <ChevronLeft
          className={`w-5 h-5 stroke-[2.5] transition-transform duration-100 ${
            visual.ready ? 'scale-110' : ''
          }`}
        />
      </div>
    </div>
  );
}
