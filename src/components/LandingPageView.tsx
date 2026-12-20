import { lazy, Suspense, useEffect } from 'react';
import { buildMandatoryDisclosureData } from '../core/disclosureEngine';
import type { AppOverlayId } from '../core/navigationEngine';
import { useLandingController } from '../hooks/useLandingController';
import type { SchoolStore } from '../state/useSchoolStore';
import type { NavSection } from './DashboardView';
import { LandingProposalBar } from './landing/LandingProposalBar';
import { GalleryLightboxModal, VirtualTourModal } from './LandingModals';
import { MandatoryPublicDisclosureView } from './MandatoryPublicDisclosureView';
import type { PrintablePayload } from './PrintableDocumentModal';

const CampusCanvasLanding = lazy(() =>
  import('./landing/CampusCanvasLanding').then((m) => ({ default: m.CampusCanvasLanding }))
);
const CampusInMotionLanding = lazy(() =>
  import('./landing/CampusInMotionLanding').then((m) => ({ default: m.CampusInMotionLanding }))
);
const HorizonDigitalLanding = lazy(() =>
  import('./landing/HorizonDigitalLanding').then((m) => ({ default: m.HorizonDigitalLanding }))
);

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

  const openDisclosure = () => onOpenOverlay?.('disclosure');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.hash === '#disclosure' || window.location.hash === '#/disclosure') {
      onOpenOverlay?.('disclosure');
    }
  }, [onOpenOverlay]);

  const disclosureData =
    store.publicDisclosureSnapshot ??
    buildMandatoryDisclosureData({
      config: store.state.config,
      students: store.state.students,
      staff: store.state.staff,
      feeStructures: store.state.feeStructures,
      examResults: store.state.examResults,
    });

  const showProposalBar =
    typeof window !== 'undefined' &&
    (() => {
      const params = new URLSearchParams(window.location.search);
      if (params.get('official') === '1' || params.get('clean') === '1') {
        return false;
      }
      return true;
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

      <Suspense
        fallback={
          <div className="min-h-screen bg-[#F4F8FF]" aria-busy="true" aria-label="Loading campus view" />
        }
      >
        {variantId === 'campus_in_motion' ? (
          <CampusInMotionLanding
            controller={controller}
            spec={variantSpec}
            store={store}
            onEnterWorkspace={onEnterWorkspace}
            onPrint={onPrint}
            onOpenDisclosure={openDisclosure}
          />
        ) : variantId === 'horizon_digital_campus' ? (
          <HorizonDigitalLanding
            controller={controller}
            spec={variantSpec}
            store={store}
            onEnterWorkspace={onEnterWorkspace}
            onPrint={onPrint}
            onOpenDisclosure={openDisclosure}
          />
        ) : (
          <CampusCanvasLanding
            controller={controller}
            spec={variantSpec}
            store={store}
            onEnterWorkspace={onEnterWorkspace}
            onPrint={onPrint}
            onOpenDisclosure={openDisclosure}
          />
        )}
      </Suspense>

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

      {activeOverlay === 'disclosure' && (
        <MandatoryPublicDisclosureView
          data={disclosureData}
          language={language}
          mode="overlay"
          onClose={() => onCloseOverlay?.('disclosure')}
        />
      )}
    </div>
  );
}
