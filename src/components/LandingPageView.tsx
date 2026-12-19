import type { AppOverlayId } from '../core/navigationEngine';
import { useLandingController } from '../hooks/useLandingController';
import type { SchoolStore } from '../state/useSchoolStore';
import type { NavSection } from './DashboardView';
import { CampusCanvasLanding } from './landing/CampusCanvasLanding';
import { CampusInMotionLanding } from './landing/CampusInMotionLanding';
import { HorizonDigitalLanding } from './landing/HorizonDigitalLanding';
import { LandingProposalBar } from './landing/LandingProposalBar';
import { GalleryLightboxModal, VirtualTourModal } from './LandingModals';
import type { PrintablePayload } from './PrintableDocumentModal';

interface Props {
  store: SchoolStore;
  onEnterWorkspace: (section?: NavSection, subTab?: string) => void;
  onPrint: (doc: PrintablePayload) => void;
  activeOverlay?: AppOverlayId | null;
  onOpenOverlay?: (overlay: AppOverlayId) => void;
  onCloseOverlay?: (overlay?: AppOverlayId) => void;
}

export function LandingPageView({
  store,
  onEnterWorkspace,
  onPrint,
  activeOverlay = null,
  onOpenOverlay,
  onCloseOverlay,
}: Props) {
  const controller = useLandingController({
    store,
    activeOverlay,
    onOpenOverlay,
    onCloseOverlay,
  });

  const {
    language,
    setLanguage,
    isHi,
    variantId,
    setVariantId,
    variantSpec,
    tourOpen,
    closeTour,
    effectiveLightboxIndex,
    closeLightbox,
    setLightboxIndex,
    galleryItems,
    scrollToAnchor,
    factCheckSummary,
  } = controller;

  const showProposalBar =
    typeof window !== 'undefined' &&
    (() => {
      const params = new URLSearchParams(window.location.search);
      return (
        params.get('preview') === '1' ||
        params.get('present') === '1' ||
        params.get('demo') === '1'
      );
    })();

  return (
    <div data-landing-variant={variantId}>
      {showProposalBar && (
        <LandingProposalBar
          activeVariantId={variantId}
          language={language}
          onSelectVariant={setVariantId}
          onToggleLanguage={() => setLanguage(isHi ? 'en' : 'hi')}
          factCheckConfirmed={factCheckSummary.confirmedCount}
          factCheckTotal={factCheckSummary.total}
          onOpenFactCheck={() => onEnterWorkspace('ai_settings', 'settings')}
        />
      )}

      {variantId === 'campus_in_motion' ? (
        <CampusInMotionLanding
          controller={controller}
          spec={variantSpec}
          store={store}
          onEnterWorkspace={onEnterWorkspace}
          onPrint={onPrint}
        />
      ) : variantId === 'horizon_digital_campus' ? (
        <HorizonDigitalLanding
          controller={controller}
          spec={variantSpec}
          store={store}
          onEnterWorkspace={onEnterWorkspace}
          onPrint={onPrint}
        />
      ) : (
        <CampusCanvasLanding
          controller={controller}
          spec={variantSpec}
          store={store}
          onEnterWorkspace={onEnterWorkspace}
          onPrint={onPrint}
        />
      )}

      <VirtualTourModal
        open={tourOpen}
        isHi={isHi}
        galleryItems={galleryItems}
        onClose={closeTour}
        onJumpToAdmissions={() => {
          closeTour();
          scrollToAnchor('#admissions');
        }}
      />

      <GalleryLightboxModal
        items={galleryItems}
        activeIndex={effectiveLightboxIndex}
        onClose={closeLightbox}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}
