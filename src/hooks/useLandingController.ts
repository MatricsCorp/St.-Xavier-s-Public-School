import { useCallback, useEffect, useMemo, useState } from 'react';
import campusPlaygroundImg from '../assets/images/campus_life_playground_3d_1797186341332.jpg';
import classroomImg from '../assets/images/classroom_primary_learning_1797037940796.jpg';
import curriculumArtsImg from '../assets/images/curriculum_arts_3d_1797186338670.jpg';
import curriculumSportsImg from '../assets/images/curriculum_sports_3d_1797186339621.jpg';
import curriculumSteamImg from '../assets/images/curriculum_steam_3d_1797186339751.jpg';
import earlyYearsImg from '../assets/images/early_years_activity_1797037942283.jpg';
import heritageCampusHeroImg from '../assets/images/sxps_heritage_campus_hero_1797560432341.jpg';
import libraryMonographImg from '../assets/images/sxps_library_monograph_1797560423765.jpg';
import steamRoboticsLabImg from '../assets/images/sxps_steam_robotics_lab_1797560425993.jpg';
import { validateNewsletterEmail } from '../core/landingHelpers';
import {
  getEffectiveCampusFacts,
  getEffectiveLeaders,
  summarizeFactCheckStatus,
} from '../core/factCheckEngine';
import {
  DEFAULT_LANDING_VARIANT_ID,
  getLandingVariantSpec,
  LANDING_VARIANT_STORAGE_KEY,
  parseVariantFromSearch,
  resolveLandingVariantId,
  type LandingVariantId,
  type LandingVariantSpec,
} from '../core/landingVariants';
import type { AppOverlayId } from '../core/navigationEngine';
import type { SchoolStore } from '../state/useSchoolStore';
import type { CampusGalleryItem } from '../components/LandingModals';

export interface CurriculumTrackItem {
  id: 'steam' | 'arts' | 'sports';
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  detailsEn: string;
  detailsHi: string;
  highlightsEn: string[];
  highlightsHi: string[];
  bgHex: string;
  borderClass: string;
  accentTextClass: string;
  imageSrc: string;
  imageAlt: string;
}

export interface LeaderEntry {
  name: string;
  roleEn: string;
  roleHi: string;
  noteEn: string;
  noteHi: string;
}

export interface LandingControllerOptions {
  store: SchoolStore;
  activeOverlay?: AppOverlayId | null;
  onOpenOverlay?: (overlay: AppOverlayId) => void;
  onCloseOverlay?: (overlay?: AppOverlayId) => void;
}

function readInitialVariantId(): LandingVariantId {
  if (typeof window === 'undefined') return DEFAULT_LANDING_VARIANT_ID;
  const fromQuery = parseVariantFromSearch(window.location.search);
  if (fromQuery) return fromQuery;
  try {
    const saved = window.localStorage.getItem(LANDING_VARIANT_STORAGE_KEY);
    return resolveLandingVariantId(saved);
  } catch {
    return DEFAULT_LANDING_VARIANT_ID;
  }
}

export function useLandingController({
  store,
  activeOverlay = null,
  onOpenOverlay,
  onCloseOverlay,
}: LandingControllerOptions) {
  const { state, language, setLanguage } = store;
  const isHi = language === 'hi';

  const [variantId, setVariantIdState] = useState<LandingVariantId>(readInitialVariantId);
  const [localMobileNavOpen, setLocalMobileNavOpen] = useState(false);
  const [activeCurriculumIdx, setActiveCurriculumIdx] = useState(0);
  const [showFeeTable, setShowFeeTable] = useState(false);
  const [newsletterSaving, setNewsletterSaving] = useState(false);
  const [localTourOpen, setLocalTourOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState<string | null>(null);

  const variantSpec: LandingVariantSpec = useMemo(() => getLandingVariantSpec(variantId), [variantId]);
  const campusFacts = useMemo(() => getEffectiveCampusFacts(state.config), [state.config]);
  const factCheckSummary = useMemo(() => summarizeFactCheckStatus(state.config), [state.config]);

  const setVariantId = useCallback((nextId: LandingVariantId) => {
    const resolved = resolveLandingVariantId(nextId);
    setVariantIdState(resolved);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(LANDING_VARIANT_STORAGE_KEY, resolved);
      } catch {
        // Ignore storage errors
      }
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('variant', resolved);
        window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
      } catch {
        // Ignore URL errors
      }
    }
  }, []);

  // Keep localStorage synced when arriving via ?variant=... query link
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const fromQuery = parseVariantFromSearch(window.location.search);
    if (fromQuery) {
      try {
        window.localStorage.setItem(LANDING_VARIANT_STORAGE_KEY, fromQuery);
      } catch {
        // ignore
      }
    }
  }, []);

  const mobileNavOpen = onOpenOverlay ? activeOverlay === 'landing_nav' : localMobileNavOpen;
  const tourOpen = onOpenOverlay ? activeOverlay === 'virtual_tour' : localTourOpen;
  const effectiveLightboxIndex = onOpenOverlay
    ? activeOverlay === 'gallery_lightbox'
      ? lightboxIndex
      : null
    : lightboxIndex;

  const openMobileNav = useCallback(() => {
    if (onOpenOverlay) onOpenOverlay('landing_nav');
    else setLocalMobileNavOpen(true);
  }, [onOpenOverlay]);

  const closeMobileNav = useCallback(() => {
    if (onCloseOverlay) onCloseOverlay('landing_nav');
    else setLocalMobileNavOpen(false);
  }, [onCloseOverlay]);

  const openTour = useCallback(() => {
    if (onOpenOverlay) onOpenOverlay('virtual_tour');
    else setLocalTourOpen(true);
  }, [onOpenOverlay]);

  const closeTour = useCallback(() => {
    if (onCloseOverlay) onCloseOverlay('virtual_tour');
    else setLocalTourOpen(false);
  }, [onCloseOverlay]);

  const openLightbox = useCallback(
    (idx: number) => {
      setLightboxIndex(idx);
      if (onOpenOverlay) onOpenOverlay('gallery_lightbox');
    },
    [onOpenOverlay]
  );

  const closeLightbox = useCallback(() => {
    if (onCloseOverlay) onCloseOverlay('gallery_lightbox');
    else setLightboxIndex(null);
  }, [onCloseOverlay]);

  const sortedFeeStructures = useMemo(() => {
    const classOrder = state.config.classes;
    return [...state.feeStructures]
      .filter(
        (fs) =>
          fs.session === state.config.activeSession ||
          !state.feeStructures.some((x) => x.className === fs.className && x.session === state.config.activeSession)
      )
      .sort((a, b) => {
        const idxA = classOrder.indexOf(a.className);
        const idxB = classOrder.indexOf(b.className);
        return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
      });
  }, [state.feeStructures, state.config.classes, state.config.activeSession]);

  const curriculumTracks: CurriculumTrackItem[] = useMemo(
    () => [
      {
        id: 'steam',
        titleEn: 'CBSE Academics & STEAM',
        titleHi: 'सीबीएसई शिक्षा एवं STEAM',
        subtitleEn: `Maths, Biology, Computer Science & ${campusFacts.labsCount} dedicated labs`,
        subtitleHi: `गणित, जीव विज्ञान, कंप्यूटर साइंस और ${campusFacts.labsCount} प्रयोगशालाएँ`,
        detailsEn:
          'From Nursery to Class XII, students build deep conceptual mastery across Science (Maths & Biology), Commerce, Humanities, and Computer Science through interdisciplinary real-world projects and national-level exam preparation.',
        detailsHi:
          'नर्सरी से कक्षा 12 तक विद्यार्थी गणित, जीव विज्ञान, वाणिज्य, कला एवं कंप्यूटर विज्ञान के साथ अंतर्विषयक प्रोजेक्ट व राष्ट्रीय स्तर की परीक्षाओं की तैयारी करते हैं।',
        highlightsEn: ['Maths, Biology, Commerce & Humanities', `${campusFacts.labsCount} Science & Computer Labs`, 'Real-World Problem Solving'],
        highlightsHi: ['गणित, बायो, कॉमर्स व आर्ट्स संकाय', `${campusFacts.labsCount} विज्ञान व कंप्यूटर प्रयोगशालाएँ`, 'राष्ट्रीय परीक्षा एवं प्रोजेक्ट तैयारी'],
        bgHex: '#BDE8E1',
        borderClass: 'border-[#A7DDD4]',
        accentTextClass: 'text-[#156577]',
        imageSrc: curriculumSteamImg,
        imageAlt: '3D Pixar illustration of a cheerful child looking through a telescope at Saturn and golden stars',
      },
      {
        id: 'arts',
        titleEn: 'New Electives, Arts & Culture',
        titleHi: 'नए विषय, कला एवं संस्कृति',
        subtitleEn: 'Legal Studies, Psychology, Entrepreneurship, Kathak & Painting',
        subtitleHi: 'लीगल स्टडीज़, साइकोलॉजी, उद्यमिता, कथक, नृत्य व चित्रकला',
        detailsEn:
          'Expanding learner horizons with newly introduced CBSE electives—Legal Studies, Entrepreneurship, Psychology, Kathak, Dance, and Painting—alongside our student-led Aesthetika E-Magazine and Ritambhara cultural showcase.',
        detailsHi:
          'नए शामिल किए गए सीबीएसई विषय—लीगल स्टडीज़, उद्यमिता, मनोविज्ञान, कथक, नृत्य एवं चित्रकला—के साथ विद्यार्थियों की एस्थेटिका ई-पत्रिका व ऋतंभरा उत्सव।',
        highlightsEn: ['Legal Studies & Entrepreneurship', 'Psychology, Kathak, Dance & Painting', 'Aesthetika E-Magazine Studio'],
        highlightsHi: ['लीगल स्टडीज़ एवं एंटरप्रेन्योरशिप', 'साइकोलॉजी, कथक, नृत्य व पेंटिंग', 'एस्थेटिका ई-पत्रिका मंच'],
        bgHex: '#F6D3AC',
        borderClass: 'border-[#E8BF92]',
        accentTextClass: 'text-[#A65E13]',
        imageSrc: curriculumArtsImg,
        imageAlt: '3D Pixar illustration of a wooden artist palette with colorful paints, brushes, violin, and green music notes',
      },
      {
        id: 'sports',
        titleEn: 'Sports, Library & Wellness',
        titleHi: 'खेल, पुस्तकालय एवं स्वास्थ्य',
        subtitleEn: `${campusFacts.campusAreaSqm} sq.m. campus, ${campusFacts.libraryAreaSqm} sq.m. library & athletics`,
        subtitleHi: `${campusFacts.campusAreaSqm} वर्ग मी. परिसर, ${campusFacts.libraryAreaSqm} वर्ग मी. पुस्तकालय व खेलकूद`,
        detailsEn:
          `A spacious ${campusFacts.campusAreaSqm} sq.m. campus at I.T.I. Rampur with ${campusFacts.classroomsCount} classrooms, a ${campusFacts.libraryAreaSqm} sq.m. library, inter-house sports meets, yoga assemblies, and verified student safety & health records.`,
        detailsHi:
          `आई.टी.आई. रामपुर में ${campusFacts.campusAreaSqm} वर्ग मी. परिसर, ${campusFacts.classroomsCount} कक्षाएँ, ${campusFacts.libraryAreaSqm} वर्ग मी. पुस्तकालय, अंतर-हाउस खेलकूद, योग और नियमित स्वास्थ्य परीक्षण।`,
        highlightsEn: ['Inter-House Sports & Yoga', `${campusFacts.libraryAreaSqm} sq.m. School Library`, 'Campus Safety & Health Care'],
        highlightsHi: ['अंतर-हाउस खेल व योग अभ्यास', `${campusFacts.libraryAreaSqm} वर्ग मी. समृद्ध पुस्तकालय`, 'सुरक्षित परिवहन व स्वास्थ्य रिकॉर्ड'],
        bgHex: '#E0CAD7',
        borderClass: 'border-[#D2B6C7]',
        accentTextClass: 'text-[#8C3762]',
        imageSrc: curriculumSportsImg,
        imageAlt: '3D Pixar illustration of an orange basketball and golden championship trophy with glowing motion swirl',
      },
    ],
    [campusFacts]
  );

  const campusLifeCards = useMemo(
    () => [
      {
        id: 'playground',
        imageSrc: campusPlaygroundImg,
        titleEn: `${campusFacts.campusAreaSqm} sq.m. Campus & Outdoor Sports`,
        titleHi: `${campusFacts.campusAreaSqm} वर्ग मी. परिसर एवं खेल मैदान`,
        descEn: 'Outdoor football and athletics turf, basketball courts, landscaped courtyards, and Ritambhara annual cultural assemblies at I.T.I. Rampur.',
        descHi: 'आई.टी.आई. रामपुर परिसर के फुटबॉल व खेल मैदान, हरित प्रांगण और ऋतंभरा वार्षिक समारोह की झलक देखें।',
        isVideoTrigger: true,
        galleryIdx: 0,
      },
      {
        id: 'studio',
        imageSrc: earlyYearsImg,
        titleEn: 'Foundational Years & Fine Arts',
        titleHi: 'प्रारंभिक शिक्षा एवं ललित कला कक्ष',
        descEn: 'Dedicated classrooms for Nursery to UKG alongside Kathak, Dance, and Painting studios for creative expression.',
        descHi: 'नर्सरी से UKG कक्ष तथा कथक, नृत्य और चित्रकला स्टूडियो जहाँ सृजनात्मक प्रतिभा निखरती है।',
        isVideoTrigger: false,
        galleryIdx: 2,
      },
      {
        id: 'lab',
        imageSrc: classroomImg,
        titleEn: `${campusFacts.labsCount} Laboratories & ${campusFacts.libraryAreaSqm} sq.m. Library`,
        titleHi: `${campusFacts.labsCount} प्रयोगशालाएँ एवं ${campusFacts.libraryAreaSqm} वर्ग मी. पुस्तकालय`,
        descEn: `${campusFacts.classroomsCount} well-ventilated classrooms, dedicated Science & Computer laboratories, and a ${campusFacts.libraryAreaSqm} sq.m. reading library supporting Class I–XII.`,
        descHi: `${campusFacts.classroomsCount} हवादार कक्षाएँ, विज्ञान व कंप्यूटर प्रयोगशालाएँ और कक्षा 1 से 12 के लिए ${campusFacts.libraryAreaSqm} वर्ग मी. पुस्तकालय।`,
        isVideoTrigger: false,
        galleryIdx: 1,
      },
    ],
    [campusFacts]
  );

  const galleryItems: CampusGalleryItem[] = useMemo(
    () => [
      {
        src: heritageCampusHeroImg,
        title: isHi ? 'सेंट जेवियर्स पब्लिक स्कूल, कोरबा प्रांगण (प्रदर्शनात्मक चित्र)' : "St. Xavier's Public School, Korba Campus (Illustrative)",
        caption: isHi
          ? 'आई.टी.आई. रामपुर, कोरबा परिसर का प्रदर्शनात्मक दृश्य — वास्तविक विद्यालय फ़ोटो प्रबंधन की स्वीकृति पर जोड़ी जाएँगी।'
          : 'Illustrative campus concept at I.T.I. Rampur, Korba — actual campus photography & area figures pending school confirmation.',
        tag: isHi ? 'प्रदर्शनात्मक · परिसर' : 'Illustrative · Campus',
      },
      {
        src: steamRoboticsLabImg || classroomImg,
        title: isHi ? 'विज्ञान एवं कंप्यूटर प्रयोगशालाएँ (प्रदर्शनात्मक चित्र)' : 'Science & Computing Labs (Illustrative)',
        caption: isHi
          ? 'भौतिकी, रसायन, जीव विज्ञान एवं कंप्यूटर प्रयोगशालाओं का प्रदर्शनात्मक दृश्य (विद्यालय पुष्टि उपरांत अद्यतन)।'
          : 'Illustrative laboratory concept representing Physics, Chemistry, Biology & Computer facilities pending school confirmation.',
        tag: isHi ? 'प्रदर्शनात्मक · प्रयोगशाला' : 'Illustrative · Labs',
      },
      {
        src: libraryMonographImg || earlyYearsImg,
        title: isHi ? 'पुस्तकालय एवं पठन कक्ष (प्रदर्शनात्मक चित्र)' : 'School Library & Reading Hall (Illustrative)',
        caption: isHi
          ? 'नर्सरी से कक्षा 12 के विद्यार्थियों के लिए पठन कक्ष की प्रदर्शनात्मक झलक — वास्तविक फ़ोटो शीघ्र।'
          : 'Illustrative reading hall preview for Nursery–Class XII — real school library photography to be supplied by the school.',
        tag: isHi ? 'प्रदर्शनात्मक · पुस्तकालय' : 'Illustrative · Library',
      },
      {
        src: campusPlaygroundImg,
        title: isHi ? 'खेल मैदान एवं सह-पाठ्यक्रम गतिविधि (प्रदर्शनात्मक)' : 'Outdoor Athletics & Playgrounds (Illustrative)',
        caption: isHi
          ? 'खेल मैदान एवं सह-पाठ्यक्रम गतिविधियों का प्रदर्शनात्मक दृश्य (सैंपल डिज़ाइन डेमो)।'
          : 'Illustrative preview of basketball, football, and athletics activities for the design proposal.',
        tag: isHi ? 'प्रदर्शनात्मक · खेल' : 'Illustrative · Athletics',
      },
    ],
    [isHi]
  );

  const upcomingEvents = useMemo(() => {
    const alignments = ['left', 'center', 'right'] as const;
    const dotColors = ['bg-[#1C4E63]', 'bg-[#F59E0B]', 'bg-[#F25C38]'] as const;
    const icons = ['atom', 'music', 'sports'] as const;
    return state.config.events.map((evt, idx) => ({
      id: evt.id,
      titleEn: evt.titleEn,
      titleHi: evt.titleHi,
      dateEn: evt.dateLabel,
      dateHi: evt.dateLabel,
      descEn: evt.descriptionEn || `${evt.titleEn} at St. Xavier's Public School, I.T.I. Rampur, Korba.`,
      descHi: evt.descriptionHi || `${evt.titleHi} — सेंट जेवियर्स पब्लिक स्कूल, आई.टी.आई. रामपुर, कोरबा।`,
      iconKind: evt.category === 'cultural' ? 'music' : evt.category === 'sports' ? 'sports' : icons[idx % icons.length],
      align: alignments[idx % alignments.length],
      dotColor: dotColors[idx % dotColors.length],
    }));
  }, [state.config.events]);

  const cleanPhoneDisplay = state.config.phone.replace(/\s*\([^)]*\)/g, '').trim();
  const phoneDigits = cleanPhoneDisplay.replace(/\D/g, '');
  const telHref = phoneDigits ? `tel:+${phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits}` : '#contact';
  const mailHref = state.config.email.includes('@') ? `mailto:${state.config.email}` : '#contact';
  const cleanPrincipalName = state.config.principalName.replace(/\s*\([^)]*\)/g, '').trim();

  const leaders: LeaderEntry[] = useMemo(
    () => getEffectiveLeaders(state.config),
    [state.config]
  );

  const navLinks = useMemo(
    () => [
      { href: '#about', label: isHi ? 'परिचय' : 'About Us' },
      { href: '#academics', label: isHi ? 'शिक्षा' : 'Academics' },
      { href: '#admissions', label: isHi ? 'प्रवेश' : 'Admissions' },
      { href: '#campus-life', label: isHi ? 'परिसर जीवन' : 'Campus Life' },
      { href: '#events', label: isHi ? 'कार्यक्रम' : 'Events' },
      { href: '#contact', label: isHi ? 'संपर्क' : 'Contact' },
    ],
    [isHi]
  );

  const scrollToAnchor = useCallback((href: string) => {
    const id = href.replace(/^#/, '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (typeof window !== 'undefined') {
        try {
          window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}#${id}`);
        } catch {
          // ignore
        }
      }
    }
  }, []);

  const handleNewsletterSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setNewsletterError(null);
      const check = validateNewsletterEmail(newsletterEmail);
      if (!check.valid) {
        setNewsletterError(isHi ? check.errorHi ?? '' : check.errorEn ?? '');
        return;
      }
      setNewsletterSaving(true);
      const saved = await store.subscribeToNewsletter(check.normalized, language);
      setNewsletterSaving(false);
      if (saved) {
        setNewsletterSubscribed(check.normalized);
        setNewsletterEmail('');
      } else {
        setNewsletterError(
          isHi
            ? 'सदस्यता अभी सहेजी नहीं जा सकी। कृपया बाद में प्रयास करें।'
            : 'Could not save subscription right now. Please try again.'
        );
      }
    },
    [newsletterEmail, isHi, store, language]
  );

  return {
    state,
    language,
    setLanguage,
    isHi,
    variantId,
    setVariantId,
    variantSpec,
    mobileNavOpen,
    openMobileNav,
    closeMobileNav,
    tourOpen,
    openTour,
    closeTour,
    effectiveLightboxIndex,
    openLightbox,
    closeLightbox,
    setLightboxIndex,
    activeCurriculumIdx,
    setActiveCurriculumIdx,
    showFeeTable,
    setShowFeeTable,
    sortedFeeStructures,
    curriculumTracks,
    activeTrack: curriculumTracks[activeCurriculumIdx] ?? curriculumTracks[0],
    campusLifeCards,
    galleryItems,
    upcomingEvents,
    leaders,
    navLinks,
    scrollToAnchor,
    newsletterEmail,
    setNewsletterEmail,
    newsletterError,
    newsletterSubscribed,
    newsletterSaving,
    handleNewsletterSubmit,
    cleanPhoneDisplay,
    telHref,
    mailHref,
    cleanPrincipalName,
    campusFacts,
    factCheckSummary,
  };
}

export type LandingController = ReturnType<typeof useLandingController>;
