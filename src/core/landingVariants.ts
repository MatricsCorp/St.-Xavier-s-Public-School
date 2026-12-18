import type { Language } from '../types/school';

export type LandingVariantId =
  | 'campus_canvas'
  | 'campus_in_motion'
  | 'horizon_digital_campus';

export interface VariantHighlightStat {
  labelEn: string;
  labelHi: string;
  valueEn: string;
  valueHi: string;
  subEn: string;
  subHi: string;
}

export interface VariantNarrativePillar {
  id: string;
  indexLabel: string;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  bodyEn: string;
  bodyHi: string;
}

export interface VariantHeroCopy {
  kickerEn: string;
  kickerHi: string;
  headlineLine1En: string;
  headlineLine1Hi: string;
  headlineAccentEn: string;
  headlineAccentHi: string;
  subtitleEn: string;
  subtitleHi: string;
  primaryCtaEn: string;
  primaryCtaHi: string;
  secondaryCtaEn: string;
  secondaryCtaHi: string;
  trustLineEn: string;
  trustLineHi: string;
}

export interface LandingVariantSpec {
  id: LandingVariantId;
  code: string;
  nameEn: string;
  nameHi: string;
  pitchAudienceEn: string;
  pitchAudienceHi: string;
  summaryEn: string;
  summaryHi: string;
  layoutStyle: 'illustrated_storyteller' | 'kinetic_motion_showcase' | 'executive_bento';
  themeTone: 'campus' | 'motion' | 'horizon';
  palettePreview: [string, string, string];
  hero: VariantHeroCopy;
  disclosureStrip: VariantHighlightStat[];
  aboutSection: {
    eyebrowEn: string;
    eyebrowHi: string;
    titleEn: string;
    titleHi: string;
    leadEn: string;
    leadHi: string;
    quoteOrStatementEn: string;
    quoteOrStatementHi: string;
    pillars: VariantNarrativePillar[];
  };
  academicsSection: {
    titleEn: string;
    titleHi: string;
    subtitleEn: string;
    subtitleHi: string;
    electivesLeadEn: string;
    electivesLeadHi: string;
  };
  admissionsSection: {
    kickerEn: string;
    kickerHi: string;
    titleEn: string;
    titleHi: string;
    subtitleEn: string;
    subtitleHi: string;
  };
}

export const DEFAULT_LANDING_VARIANT_ID: LandingVariantId = 'campus_canvas';

export const LANDING_VARIANTS: Record<LandingVariantId, LandingVariantSpec> = {
  campus_canvas: {
    id: 'campus_canvas',
    code: '01',
    nameEn: 'Campus Canvas',
    nameHi: 'कैंपस कैनवास',
    pitchAudienceEn: 'Warm Parent & Foundational Family Appeal',
    pitchAudienceHi: 'अभिभावकों व प्राथमिक कक्षाओं के लिए आत्मीय स्वरूप',
    summaryEn: 'Approachable sky-and-amber showcase with interactive 3D campus diorama, pastel curriculum cards, and family-first storytelling.',
    summaryHi: '3D परिसर चित्रण, इंटरैक्टिव पाठ्यक्रम कार्ड और सहज पारिवारिक संवाद के साथ आत्मीय प्रस्तुति।',
    layoutStyle: 'illustrated_storyteller',
    themeTone: 'campus',
    palettePreview: ['#F4F9FD', '#F25C38', '#1A2E4C'],
    hero: {
      kickerEn: 'Admissions Open {SESSION} · Nursery – Class IX & XI (CBSE Senior Secondary)',
      kickerHi: 'प्रवेश प्रारंभ {SESSION} · नर्सरी से कक्षा IX व XI (सीबीएसई)',
      headlineLine1En: 'Where Curiosity',
      headlineLine1Hi: 'जहाँ जिज्ञासा मिलती है',
      headlineAccentEn: 'Meets Bright Futures',
      headlineAccentHi: 'उज्ज्वल भविष्य से',
      subtitleEn:
        "Celebrating our 25th year in I.T.I. Rampur, Korba — St. Xavier's Public School combines CBSE Senior Secondary excellence (Affiliation No. 3330048) with STEAM, fine arts, and national exam preparation.",
      subtitleHi:
        'सेंट जेवियर्स पब्लिक स्कूल, आई.टी.आई. रामपुर, कोरबा में 25 वर्षों की गौरवशाली परंपरा के साथ नर्सरी से कक्षा 12 तक सीबीएसई शिक्षा, STEAM प्रोजेक्ट और समग्र विकास।',
      primaryCtaEn: 'Apply for {SHORT_SESSION}',
      primaryCtaHi: 'सत्र {SHORT_SESSION} प्रवेश',
      secondaryCtaEn: 'Take a Virtual Tour',
      secondaryCtaHi: 'वर्चुअल टूर देखें',
      trustLineEn: 'CBSE Senior Secondary · Est. 2001 (25th Year) · Korba Development Educational Society',
      trustLineHi: 'सीबीएसई उच्चतर माध्यमिक · स्था. 2001 (25वाँ वर्ष) · कोरबा डेवलपमेंट एजुकेशनल सोसाइटी',
    },
    disclosureStrip: [
      {
        labelEn: 'Grade Span',
        labelHi: 'कक्षा स्तर',
        valueEn: 'Nursery – Class XII',
        valueHi: 'नर्सरी – कक्षा 12',
        subEn: 'CBSE 3330048 · Code 15245',
        subHi: 'CBSE 3330048 · कोड 15245',
      },
      {
        labelEn: 'School Community',
        labelHi: 'विद्यार्थी एवं शिक्षक',
        valueEn: '1,800+ Students',
        valueHi: '1,800+ विद्यार्थी',
        subEn: '90 Teachers · Est. 2001',
        subHi: '90 शिक्षक · स्था. 2001',
      },
      {
        labelEn: 'Infrastructure',
        labelHi: 'परिसर सुविधा',
        valueEn: '62 Classrooms · 7 Labs',
        valueHi: '62 कक्ष · 7 लैब',
        subEn: '12,909 sq.m. · Korba',
        subHi: '12,909 वर्ग मी. · कोरबा',
      },
      {
        labelEn: 'Parent Access',
        labelHi: 'अभिभावक पहुँच',
        valueEn: 'Zero Exclusion',
        valueHi: 'शून्य-बहिष्कार',
        subEn: 'Portal, SMS & Print',
        subHi: 'पोर्टल, SMS व मुद्रित सेवा',
      },
    ],
    aboutSection: {
      eyebrowEn: 'Korba Development Educational Society',
      eyebrowHi: 'कोरबा डेवलपमेंट एजुकेशनल सोसाइटी',
      titleEn: 'Our Promise to Korba Families',
      titleHi: 'कोरबा के परिवारों से हमारी प्रतिबद्धता',
      leadEn: '25 years of trusted CBSE Senior Secondary education, transparent governance, and care from Nursery to Class XII.',
      leadHi: '25 वर्षों की विश्वसनीय सीबीएसई शिक्षा, पारदर्शी प्रशासन और नर्सरी से कक्षा 12 तक समग्र देखभाल।',
      quoteOrStatementEn:
        'Every child from Nursery to Class XII receives disciplined academics, creative space, and direct home-school communication.',
      quoteOrStatementHi:
        'नर्सरी से कक्षा 12 तक हर विद्यार्थी को संतुलित शिक्षण, रचनात्मक अवसर और अभिभावकों से सीधा संवाद मिलता है।',
      pillars: [
        {
          id: 'p1',
          indexLabel: '01',
          titleEn: 'CBSE Senior Secondary Rigour',
          titleHi: 'सीबीएसई उच्चतर माध्यमिक गुणवत्ता',
          subtitleEn: 'Affiliation No. 3330048 · School Code 15245 (Valid till 2030)',
          subtitleHi: 'संबद्धता क्र. 3330048 · विद्यालय कोड 15245 (2030 तक मान्य)',
          bodyEn:
            'Nursery to Class XII education with 90 experienced teachers, interdisciplinary projects, national-level exam preparation, and transparent digital & printed report cards.',
          bodyHi:
            'नर्सरी से कक्षा 12 तक 90 अनुभवी शिक्षकों का मार्गदर्शन, अंतर्विषयक प्रोजेक्ट, राष्ट्रीय परीक्षा तैयारी तथा पारदर्शी डिजिटल व मुद्रित रिपोर्ट कार्ड।',
        },
        {
          id: 'p2',
          indexLabel: '02',
          titleEn: 'Zero Parent Exclusion',
          titleHi: 'शून्य-बहिष्कार अभिभावक जुड़ाव',
          subtitleEn: 'Parent Portal, Hindi/English SMS & Printed Circulars',
          subtitleHi: 'अभिभावक पोर्टल, हिन्दी/अंग्रेज़ी SMS और मुद्रित परिपत्र',
          bodyEn:
            'Whether families use the online Parent Portal or basic phones, attendance alerts, fee receipts, and circulars from our I.T.I. Rampur office reach every household on time.',
          bodyHi:
            'चाहे अभिभावक डिजिटल पोर्टल चलाएँ या साधारण फ़ोन—उपस्थिति सूचना, फ़ीस रसीद और परिपत्र आई.टी.आई. रामपुर कार्यालय से समय पर पहुँचते हैं।',
        },
        {
          id: 'p3',
          indexLabel: '03',
          titleEn: '25 Years of Community Heritage',
          titleHi: '25 वर्षों की शैक्षणिक विरासत',
          subtitleEn: 'Managed by Korba Development Educational Society (Est. 2001)',
          subtitleHi: 'कोरबा डेवलपमेंट एजुकेशनल सोसाइटी द्वारा संचालित (स्था. 2001)',
          bodyEn:
            'Celebrating our 25th anniversary year in Korba with a separate merit scholarship & educational aid ledger audited independently from school tuition accounts.',
          bodyHi:
            'कोरबा में 25वें स्थापना वर्ष के साथ मेधावी छात्रों हेतु अलग छात्रवृत्ति एवं शैक्षणिक सहायता बहीखाता, जो स्कूल खातों से पृथक एवं पारदर्शी है।',
        },
      ],
    },
    academicsSection: {
      titleEn: 'Our Dynamic CBSE Curriculum',
      titleHi: 'हमारा गतिशील सीबीएसई पाठ्यक्रम',
      subtitleEn:
        'Nursery through Class XII — Mathematics, Biology, Commerce, Humanities, Computer Science & newly introduced CBSE electives.',
      subtitleHi:
        'नर्सरी से कक्षा 12 तक गणित, जीव विज्ञान, कॉमर्स, आर्ट्स, कंप्यूटर साइंस एवं 6 नए वैकल्पिक विषय।',
      electivesLeadEn: 'Legal Studies · Entrepreneurship · Psychology · Kathak · Dance · Painting',
      electivesLeadHi: 'लीगल स्टडीज़ · उद्यमिता · मनोविज्ञान · कथक · नृत्य · चित्रकला',
    },
    admissionsSection: {
      kickerEn: 'Admissions {SHORT_SESSION} · Open for Nursery – Class IX & Class XI',
      kickerHi: 'प्रवेश सत्र {SHORT_SESSION} · नर्सरी – कक्षा IX एवं कक्षा XI प्रवेश खुला है',
      titleEn: 'Start Your Admission Enquiry',
      titleHi: 'ऑनलाइन प्रवेश पूछताछ एवं डिजिटल पोर्टल',
      subtitleEn:
        'Submit your enquiry directly to our I.T.I. Rampur, Korba admissions office, or sign in to the Parent, Teacher, or School Admin portal.',
      subtitleHi:
        'अपना आवेदन सीधे आई.टी.आई. रामपुर, कोरबा कार्यालय के प्रवेश इनबॉक्स में भेजें या अभिभावक, शिक्षक व प्रशासन पोर्टल खोलें।',
    },
  },

  campus_in_motion: {
    id: 'campus_in_motion',
    code: '02',
    nameEn: 'Campus in Motion',
    nameHi: 'कैंपस इन मोशन',
    pitchAudienceEn: 'Active Student Life, Interactive Labs & Athletics Showcase',
    pitchAudienceHi: 'जीवंत विद्यार्थी गतिविधियाँ, प्रयोगात्मक विज्ञान व खेलकूद संस्करण',
    summaryEn:
      'High-energy daylight sand & deep forest green website featuring real student activity reels, scroll-responsive 7 STEAM laboratories showcase, interactive campus grounds, and CBSE admissions.',
    summaryHi:
      'छात्र गतिविधियों के लाइव दृश्य, स्क्रॉल-सक्रिय 7 विज्ञान प्रयोगशालाएँ, खेल मैदान चयनकर्ता और सीबीएसई प्रवेश पोर्टल वाला जीवंत संस्करण।',
    layoutStyle: 'kinetic_motion_showcase',
    themeTone: 'motion',
    palettePreview: ['#F5F4EE', '#0E2F26', '#F2B441'],
    hero: {
      kickerEn: "St. Xavier's Public School, Korba · CBSE 3330048 · {SESSION}",
      kickerHi: 'सेंट जेवियर्स पब्लिक स्कूल, कोरबा · सीबीएसई 3330048 · सत्र {SESSION}',
      headlineLine1En: 'The day never',
      headlineLine1Hi: 'जहाँ हर दिन',
      headlineAccentEn: 'stands still',
      headlineAccentHi: 'गतिशील है सीखना',
      subtitleEn:
        'Sport, science, classical arts, and CBSE academics across our 12,909 sq.m. campus at I.T.I. Rampur, Korba — Nursery through Class XII.',
      subtitleHi:
        'आई.टी.आई. रामपुर, कोरबा के 12,909 वर्ग मी. परिसर में खेल, विज्ञान प्रयोगशाला, ललित कला और नर्सरी से कक्षा XII तक सीबीएसई शिक्षा।',
      primaryCtaEn: 'Apply for {SHORT_SESSION}',
      primaryCtaHi: 'सत्र {SHORT_SESSION} प्रवेश',
      secondaryCtaEn: 'Explore Labs & Sports',
      secondaryCtaHi: 'प्रयोगशाला व खेल देखें',
      trustLineEn: 'Nursery – Class XII · 7 Specialized Labs · Football, Basketball & Fine Arts · Est. 2001',
      trustLineHi: 'नर्सरी से कक्षा 12 · 7 प्रयोगशालाएँ · फुटबॉल, बास्केटबॉल व ललित कला · स्था. 2001',
    },
    disclosureStrip: [
      {
        labelEn: 'Student Community',
        labelHi: 'विद्यार्थी एवं शिक्षक',
        valueEn: '1,800+ Learners',
        valueHi: '1,800+ विद्यार्थी',
        subEn: '90 Experienced Teachers',
        subHi: '90 अनुभवी शिक्षक',
      },
      {
        labelEn: 'Practical Labs',
        labelHi: 'प्रयोगात्मक विंग',
        valueEn: '7 Labs (135 m²)',
        valueHi: '7 लैब (135 वर्ग मी.)',
        subEn: 'Physics, Chem, Bio & CS',
        subHi: 'विज्ञान व कंप्यूटर प्रयोगशालाएँ',
      },
      {
        labelEn: 'Sports & Campus',
        labelHi: 'खेल व परिसर',
        valueEn: '12,909 sq.m.',
        valueHi: '12,909 वर्ग मी.',
        subEn: '62 Classrooms · 260 m² Library',
        subHi: '62 कक्ष · 260 वर्ग मी. पुस्तकालय',
      },
      {
        labelEn: 'Admissions Open',
        labelHi: 'प्रवेश सत्र',
        valueEn: 'Nursery – IX & XI',
        valueHi: 'नर्सरी – IX व XI',
        subEn: 'CBSE 3330048 (till 2030)',
        subHi: 'CBSE 3330048 (2030 तक)',
      },
    ],
    aboutSection: {
      eyebrowEn: 'Korba Development Educational Society · 25th Anniversary Year',
      eyebrowHi: 'कोरबा डेवलपमेंट एजुकेशनल सोसाइटी · रजत जयंती वर्ष',
      titleEn: 'Leadership, Heritage & Institutional Governance',
      titleHi: 'नेतृत्व, शैक्षणिक विरासत एवं पारदर्शी संचालन',
      leadEn:
        'Guided by Chairman & Founder Pramod Jha, Director Pranjal Jha, Manager Dr. D.K. Anand, and Principal Rita Mukherjee — nurturing Korba learners since 2001.',
      leadHi:
        'अध्यक्ष एवं संस्थापक प्रमोद झा, निदेशक प्रांजल झा, प्रबंधक डॉ. डी.के. आनंद व प्राचार्या रीता मुखर्जी के मार्गदर्शन में वर्ष 2001 से कोरबा में गुणवत्तापूर्ण शिक्षा।',
      quoteOrStatementEn:
        'Every student balances CBSE board mastery across Maths, Biology, Commerce, and Humanities with laboratory experimentation, daily athletics, and creative expression.',
      quoteOrStatementHi:
        'प्रत्येक विद्यार्थी गणित, जीव विज्ञान, वाणिज्य एवं कला के साथ प्रयोगशाला अध्ययन, खेलकूद और सृजनात्मक कला में समान रूप से आगे बढ़ता है।',
      pillars: [
        {
          id: 'm1',
          indexLabel: '01.',
          titleEn: 'Pour, Watch & Ask Why',
          titleHi: 'प्रयोग, अवलोकन एवं जिज्ञासा',
          subtitleEn: '7 Laboratories · 135 sq.m. Hands-On Wing',
          subtitleHi: '7 प्रयोगशालाएँ · 135 वर्ग मी. विज्ञान विंग',
          bodyEn:
            'Dedicated Chemistry, Physics, Biology, and Computer labs enable students to observe real chemical reactions and interdisciplinary STEAM projects firsthand.',
          bodyHi:
            'रसायन, भौतिकी, जीव विज्ञान और कंप्यूटर प्रयोगशालाओं में विद्यार्थी स्वयं प्रयोग करके वैज्ञानिक सिद्धांतों को समझते हैं।',
        },
        {
          id: 'm2',
          indexLabel: '02.',
          titleEn: 'Courts, Turf & Team Discipline',
          titleHi: 'खेल मैदान एवं टीम अनुशासन',
          subtitleEn: 'Basketball, Football, Athletics & Yoga',
          subtitleHi: 'बास्केटबॉल, फुटबॉल, एथलेटिक्स व योग',
          bodyEn:
            'Full outdoor grounds on our 12,909 sq.m. campus keep morning sports, inter-house tournaments, and physical wellness central to school life.',
          bodyHi:
            '12,909 वर्ग मीटर परिसर में बास्केटबॉल, फुटबॉल और वार्षिक खेल महोत्सव विद्यार्थियों में टीम भावना व स्वास्थ्य विकसित करते हैं।',
        },
        {
          id: 'm3',
          indexLabel: '03.',
          titleEn: 'New Electives & Parent Portal',
          titleHi: 'नए सीबीएसई विषय एवं अभिभावक पोर्टल',
          subtitleEn: 'Legal Studies, Psychology, Kathak & Live Alerts',
          subtitleHi: 'लीगल स्टडीज़, मनोविज्ञान, कथक व त्वरित सूचना',
          bodyEn:
            'Alongside 6 newly added CBSE electives, parents stay informed with attendance alerts, digital receipts, and printable circulars.',
          bodyHi:
            '6 नए वैकल्पिक विषयों के साथ-साथ अभिभावकों को डिजिटल पोर्टल, SMS और मुद्रित परिपत्रों द्वारा हर गतिविधि की सूचना मिलती है।',
        },
      ],
    },
    academicsSection: {
      titleEn: 'Senior Secondary Streams, New Electives & Fees',
      titleHi: 'सीनियर सेकेंडरी संकाय, नए विषय एवं शुल्क विवरण',
      subtitleEn:
        'From Nursery to Class XII: core streams, interdisciplinary exam preparation, six newly introduced CBSE subjects, and transparent annual fees.',
      subtitleHi:
        'नर्सरी से कक्षा 12 तक मुख्य संकाय, राष्ट्रीय परीक्षा तैयारी, छह नए सीबीएसई वैकल्पिक विषय व पारदर्शी वार्षिक शुल्क तालिका देखें।',
      electivesLeadEn: 'Newly Added CBSE Subjects: Legal Studies · Entrepreneurship · Psychology · Kathak · Dance · Painting',
      electivesLeadHi: 'नए शामिल विषय: लीगल स्टडीज़ · उद्यमिता · मनोविज्ञान · कथक · नृत्य · चित्रकला',
    },
    admissionsSection: {
      kickerEn: 'Admissions Open {SHORT_SESSION} · Nursery – Class IX & Class XI',
      kickerHi: 'प्रवेश प्रारंभ {SHORT_SESSION} · नर्सरी – कक्षा IX एवं कक्षा XI',
      titleEn: 'Visit Campus or Submit Enquiry Online',
      titleHi: 'परिसर भ्रमण व ऑनलाइन प्रवेश पूछताछ',
      subtitleEn:
        'Submit your admission enquiry directly to the I.T.I. Rampur, Korba office or enter the Parent, Teacher, or Admin School OS.',
      subtitleHi:
        'अपना आवेदन सीधे आई.टी.आई. रामपुर, कोरबा कार्यालय भेजें या अभिभावक, शिक्षक व प्रशासन पोर्टल खोलें।',
    },
  },

  horizon_digital_campus: {
    id: 'horizon_digital_campus',
    code: '03',
    nameEn: 'Horizon Digital & STEAM',
    nameHi: 'होराइज़न डिजिटल एवं STEAM',
    pitchAudienceEn: 'Modern Digital Campus & Senior Secondary STEAM Pitch',
    pitchAudienceHi: 'आधुनिक डिजिटल स्कूल OS एवं STEAM संकाय प्रस्तुति',
    summaryEn:
      'High-contrast midnight slate & cobalt executive bento showcasing our 7 STEAM labs, Senior Secondary competitive edge, and connected Parent & Admin School OS.',
    summaryHi:
      'आधुनिक नेवी-कोबाल्ट बेंटो ग्रिड में 7 विज्ञान व कंप्यूटर लैब, सीनियर सेकेंडरी तैयारी और एकीकृत डिजिटल स्कूल OS का प्रत्यक्ष प्रदर्शन।',
    layoutStyle: 'executive_bento',
    themeTone: 'horizon',
    palettePreview: ['#0B1628', '#1D4ED8', '#F8FAFC'],
    hero: {
      kickerEn: 'CBSE Senior Secondary 3330048 · 7 STEAM Labs · Digital Parent OS',
      kickerHi: 'सीबीएसई 3330048 · 7 STEAM प्रयोगशालाएँ · डिजिटल अभिभावक पोर्टल',
      headlineLine1En: 'Future-Ready',
      headlineLine1Hi: 'भविष्य-उन्मुख सीबीएसई शिक्षा',
      headlineAccentEn: 'CBSE & Connected Campus',
      headlineAccentHi: 'एवं स्मार्ट स्कूल OS परिसर',
      subtitleEn:
        "Experience Korba's 25-year academic flagship re-engineered for modern families: 7 science & computing laboratories, real-world problem-solving projects, national exam coaching, and real-time Parent Portal visibility.",
      subtitleHi:
        'कोरबा के 25 वर्षीय प्रतिष्ठित संस्थान का आधुनिक डिजिटल स्वरूप: 7 विज्ञान व कंप्यूटर प्रयोगशालाएँ, रियल-वर्ल्ड प्रोजेक्ट, राष्ट्रीय परीक्षा तैयारी और अभिभावकों हेतु लाइव पोर्टल।',
      primaryCtaEn: 'Apply Online for {SHORT_SESSION}',
      primaryCtaHi: 'ऑनलाइन प्रवेश आवेदन {SHORT_SESSION}',
      secondaryCtaEn: 'Explore Connected Portals',
      secondaryCtaHi: 'डिजिटल पोर्टल देखें',
      trustLineEn: 'I.T.I. Rampur, Korba 495677 · Nursery – Class XII · 90 Faculty · 1,800+ Learners',
      trustLineHi: 'आई.टी.आई. रामपुर, कोरबा 495677 · नर्सरी से कक्षा 12 · 90 शिक्षक · 1,800+ विद्यार्थी',
    },
    disclosureStrip: [
      {
        labelEn: 'Student Strength',
        labelHi: 'विद्यार्थी संख्या',
        valueEn: '1,800+',
        valueHi: '1,800+',
        subEn: 'Nursery through Class XII',
        subHi: 'नर्सरी से कक्षा XII',
      },
      {
        labelEn: 'Dedicated Labs',
        labelHi: 'प्रयोगशालाएँ',
        valueEn: '7 Labs (135 m²)',
        valueHi: '7 लैब (135 वर्ग मी.)',
        subEn: 'Physics, Bio, Chem & CS',
        subHi: 'विज्ञान व कंप्यूटर लैब',
      },
      {
        labelEn: 'Campus Footprint',
        labelHi: 'कैंपस क्षेत्रफल',
        valueEn: '12,909 sq.m.',
        valueHi: '12,909 वर्ग मी.',
        subEn: '62 Rooms · 260 m² Library',
        subHi: '62 कक्ष · 260 वर्ग मी. लाइब्रेरी',
      },
      {
        labelEn: 'Faculty & Heritage',
        labelHi: 'शिक्षक एवं परंपरा',
        valueEn: '90 Teachers · 25th Yr',
        valueHi: '90 शिक्षक · 25वाँ वर्ष',
        subEn: 'CBSE 3330048 (till 2030)',
        subHi: 'CBSE 3330048 (2030 तक)',
      },
    ],
    aboutSection: {
      eyebrowEn: 'Why St. Xavier’s Digital Campus OS',
      eyebrowHi: 'आधुनिक डिजिटल कैंपस OS की विशेषताएँ',
      titleEn: 'Built for Academic Performance & Complete Parent Transparency',
      titleHi: 'उत्कृष्ट शैक्षणिक परिणाम व पूर्ण अभिभावक पारदर्शिता',
      leadEn:
        'A unified public website and school operations platform tailored specifically for Director Pranjal Jha, Principal Rita Mukherjee, teachers, and Korba parents.',
      leadHi:
        'विद्यालय प्रबंधन, प्राचार्या, शिक्षकों और कोरबा के अभिभावकों के लिए विशेष रूप से तैयार एकीकृत वेबसाइट एवं डिजिटल स्कूल प्रबंधन प्रणाली।',
      quoteOrStatementEn:
        'Zero missed attendance notices, sequential immutable fee receipts, role-gated academic approvals, and multilingual access for every smartphone and keypad family.',
      quoteOrStatementHi:
        'समय पर उपस्थिति अलर्ट, क्रमांकित डिजिटल फ़ीस रसीद, अनुमोदित परीक्षा परिणाम और हर परिवार तक हिन्दी व अंग्रेज़ी में सीधी पहुँच।',
      pillars: [
        {
          id: 'd1',
          indexLabel: '01',
          titleEn: 'Senior Secondary & Competitive Track',
          titleHi: 'सीनियर सेकेंडरी एवं प्रतियोगी तैयारी',
          subtitleEn: 'PCM · PCB · Commerce · Humanities · Computer Science',
          subtitleHi: 'गणित · जीव विज्ञान · कॉमर्स · आर्ट्स · कंप्यूटर साइंस',
          bodyEn:
            'Interdisciplinary problem-solving across 7 specialized laboratories with structured preparation for national-level university & engineering/medical entrance exams.',
          bodyHi:
            '7 आधुनिक प्रयोगशालाओं में प्रयोगात्मक अध्ययन तथा राष्ट्रीय स्तर की प्रवेश परीक्षाओं के लिए सुव्यवस्थित मार्गदर्शन।',
        },
        {
          id: 'd2',
          indexLabel: '02',
          titleEn: 'Instant Parent & Fee Visibility',
          titleHi: 'तत्काल अभिभावक व फ़ीस पारदर्शिता',
          subtitleEn: 'WhatsApp, Hindi/English SMS & Printable Receipts',
          subtitleHi: 'व्हाट्सऐप, द्विभाषी SMS व प्रिंट योग्य रसीद',
          bodyEn:
            'Parents view attendance calendars, homework digests, sequential receipts, and published report cards in one tap—backed by automatic SMS/print fallback.',
          bodyHi:
            'अभिभावक एक क्लिक में उपस्थिति कैलेंडर, गृहकार्य, फ़ीस रसीद और रिपोर्ट कार्ड देख सकते हैं—साथ ही SMS व प्रिंट विकल्प भी उपलब्ध हैं।',
        },
        {
          id: 'd3',
          indexLabel: '03',
          titleEn: 'New-Age CBSE Electives Matrix',
          titleHi: 'नए युग के सीबीएसई वैकल्पिक विषय',
          subtitleEn: 'Law, Business, Mind & Classical Arts',
          subtitleHi: 'विधि, उद्यमिता, मनोविज्ञान व कला',
          bodyEn:
            'Newly introduced electives—Legal Studies, Entrepreneurship, Psychology, Kathak, Dance, and Painting—equip students for law, management, design, and humanities careers.',
          bodyHi:
            'लीगल स्टडीज़, उद्यमिता, मनोविज्ञान, कथक, नृत्य एवं चित्रकला जैसे नए विषय विद्यार्थियों को आधुनिक करियर मार्गों के लिए तैयार करते हैं।',
        },
      ],
    },
    academicsSection: {
      titleEn: 'STEAM Streams, Electives & Fee Transparency',
      titleHi: 'STEAM संकाय, नए विषय एवं पारदर्शी शुल्क',
      subtitleEn:
        'Explore CBSE Senior Secondary streams, our six newly added electives, and full Nursery–Class XII annual fee structure in one structured view.',
      subtitleHi:
        'सीबीएसई संकायों, छह नए वैकल्पिक विषयों और नर्सरी से कक्षा 12 की पारदर्शी वार्षिक शुल्क तालिका देखें।',
      electivesLeadEn: '6 Newly Added Electives: Legal Studies · Entrepreneurship · Psychology · Kathak · Dance · Painting',
      electivesLeadHi: '6 नए विषय: लीगल स्टडीज़ · उद्यमिता · मनोविज्ञान · कथक · नृत्य · चित्रकला',
    },
    admissionsSection: {
      kickerEn: 'Digital Admissions Desk · Session {SHORT_SESSION} (Nursery – IX & XI)',
      kickerHi: 'डिजिटल प्रवेश डेस्क · सत्र {SHORT_SESSION} (नर्सरी – IX व XI)',
      titleEn: 'Enrol Online or Launch Your School Portal',
      titleHi: 'ऑनलाइन प्रवेश पूछताछ भेजें या पोर्टल खोलें',
      subtitleEn:
        'Every web enquiry routes straight to the I.T.I. Rampur admissions inbox with an instant reference number and office alert.',
      subtitleHi:
        'प्रत्येक ऑनलाइन आवेदन सीधे आई.टी.आई. रामपुर प्रवेश डेस्क पर तुरंत संदर्भ क्रमांक और सूचना के साथ दर्ज होता है।',
    },
  },
};

export const LANDING_VARIANT_LIST: LandingVariantSpec[] = [
  LANDING_VARIANTS.campus_canvas,
  LANDING_VARIANTS.campus_in_motion,
  LANDING_VARIANTS.horizon_digital_campus,
];

export const LANDING_VARIANT_STORAGE_KEY = 'sxps_korba_landing_variant_v1';

export function isValidLandingVariantId(value: string | null | undefined): value is LandingVariantId {
  if (!value) return false;
  return Object.prototype.hasOwnProperty.call(LANDING_VARIANTS, value);
}

export function resolveLandingVariantId(rawValue: string | null | undefined): LandingVariantId {
  if (!rawValue) return DEFAULT_LANDING_VARIANT_ID;
  const normalized = rawValue.trim().toLowerCase();
  if (normalized === '1' || normalized === 'canvas' || normalized === 'campus') return 'campus_canvas';
  if (
    normalized === '2' ||
    normalized === 'motion' ||
    normalized === 'campus_in_motion' ||
    normalized === 'activities' ||
    normalized === 'heritage' ||
    normalized === 'broadsheet' ||
    normalized === 'silver_jubilee_broadsheet'
  ) {
    return 'campus_in_motion';
  }
  if (normalized === '3' || normalized === 'digital' || normalized === 'horizon' || normalized === 'steam') {
    return 'horizon_digital_campus';
  }
  if (isValidLandingVariantId(normalized)) return normalized;
  return DEFAULT_LANDING_VARIANT_ID;
}

export function getLandingVariantSpec(variantId: string | null | undefined): LandingVariantSpec {
  return LANDING_VARIANTS[resolveLandingVariantId(variantId)];
}

export function formatVariantCopy(template: string, activeSession: string): string {
  const shortSession = activeSession.trim() || '2026-27';
  const match = shortSession.match(/^(\d{4})-(\d{2})$/);
  const expanded = match ? `${match[1]} – ${match[1].slice(0, 2)}${match[2]}` : shortSession;
  return template.replace(/\{SHORT_SESSION\}/g, shortSession).replace(/\{SESSION\}/g, expanded);
}

export function pickVariantText(en: string, hi: string, language: Language): string {
  return language === 'hi' ? hi : en;
}

export function parseVariantFromSearch(search: string): LandingVariantId | null {
  if (!search) return null;
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  const raw = params.get('variant');
  if (!raw) return null;
  return resolveLandingVariantId(raw);
}
