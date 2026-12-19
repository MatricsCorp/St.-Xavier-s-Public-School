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
        "Design proposal preview for St. Xavier's Public School, I.T.I. Rampur, Korba — showcasing CBSE Senior Secondary programmes (Affiliation No. 3330048), practical science labs, fine arts, and bilingual parent communication.",
      subtitleHi:
        'सेंट जेवियर्स पब्लिक स्कूल, आई.टी.आई. रामपुर, कोरबा के लिए प्रस्तावित वेबसाइट डिज़ाइन — नर्सरी से कक्षा 12 सीबीएसई शिक्षा, विज्ञान प्रयोगशालाएँ, ललित कला और अभिभावक पोर्टल।',
      primaryCtaEn: 'Apply for {SHORT_SESSION}',
      primaryCtaHi: 'सत्र {SHORT_SESSION} प्रवेश',
      secondaryCtaEn: 'Take a Virtual Tour',
      secondaryCtaHi: 'वर्चुअल टूर देखें',
      trustLineEn: 'Design demo with sample data · Details pending confirmation by school management',
      trustLineHi: 'सैंपल डेटा सहित डिज़ाइन डेमो · विवरण विद्यालय प्रबंधन द्वारा पुष्टिकरण अधीन',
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
            'Nursery to Class XII academics across Science, Commerce, and Humanities with practical science & computer labs plus transparent digital and printed report cards (figures pending school sign-off).',
          bodyHi:
            'नर्सरी से कक्षा 12 तक विज्ञान, वाणिज्य व कला संकाय, प्रयोगशाला अध्ययन तथा डिजिटल व मुद्रित रिपोर्ट कार्ड (आँकड़े विद्यालय पुष्टि अधीन)।',
        },
        {
          id: 'p2',
          indexLabel: '02',
          titleEn: 'Connected Family Updates',
          titleHi: 'हर परिवार से जुड़ा संवाद',
          subtitleEn: 'Parent Portal, Hindi/English SMS & Printed Circulars',
          subtitleHi: 'अभिभावक पोर्टल, हिन्दी/अंग्रेज़ी SMS और मुद्रित परिपत्र',
          bodyEn:
            'Whether families use the online Parent Portal or basic phones, homework schedules, academic milestones, and circulars from our I.T.I. Rampur office reach every household on time.',
          bodyHi:
            'चाहे अभिभावक डिजिटल पोर्टल चलाएँ या साधारण फ़ोन—गृहकार्य, परीक्षा तिथियाँ और परिपत्र आई.टी.आई. रामपुर कार्यालय से समय पर पहुँचते हैं।',
        },
        {
          id: 'p3',
          indexLabel: '03',
          titleEn: '25 Years of Community Heritage',
          titleHi: '25 वर्षों की शैक्षणिक विरासत',
          subtitleEn: 'Managed by Korba Development Educational Society (Est. 2001)',
          subtitleHi: 'कोरबा डेवलपमेंट एजुकेशनल सोसाइटी द्वारा संचालित (स्था. 2001)',
          bodyEn:
            'Celebrating our 25th anniversary year in Korba with merit scholarships, sibling support programs, and value-centered CBSE Senior Secondary education.',
          bodyHi:
            'कोरबा में 25वें स्थापना वर्ष के साथ मेधावी छात्रों हेतु छात्रवृत्ति एवं शैक्षणिक सहयोग तथा मूल्य-आधारित सीबीएसई शिक्षा।',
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
        'Submit your enquiry directly to our I.T.I. Rampur, Korba admissions office, or sign in to the Parent & Student Portal.',
      subtitleHi:
        'अपना आवेदन सीधे आई.टी.आई. रामपुर, कोरबा कार्यालय के प्रवेश इनबॉक्स में भेजें या अभिभावक व विद्यार्थी पोर्टल खोलें।',
    },
  },

  campus_in_motion: {
    id: 'campus_in_motion',
    code: '02',
    nameEn: 'Campus in Motion',
    nameHi: 'कैंपस इन मोशन',
    pitchAudienceEn: 'Progressive STEM, Innovation Labs & Connected Campus',
    pitchAudienceHi: 'आधुनिक विज्ञान, नवाचार प्रयोगशाला एवं डिजिटल परिसर संस्करण',
    summaryEn:
      'Daylight architectural tech campus in crisp white, carbon ink, and electric cobalt featuring interactive day timeline, robotics studio, stream explorer, live fee estimator, and School OS preview.',
    summaryHi:
      'स्वच्छ श्वेत, कार्बन इंक और इलेक्ट्रिक कोबाल्ट में आधुनिक तकनीकी परिसर — इंटरैक्टिव समय-चक्र, रोबोटिक्स स्टूडियो, संकाय एक्सप्लोरर, शुल्क गणक और डिजिटल स्कूल ओएस झलक।',
    layoutStyle: 'kinetic_motion_showcase',
    themeTone: 'motion',
    palettePreview: ['#FFFFFF', '#0B1220', '#2563EB'],
    hero: {
      kickerEn: "Est. 2001 · CBSE 3330048 · {SESSION}",
      kickerHi: 'स्था. 2001 · सीबीएसई 3330048 · सत्र {SESSION}',
      headlineLine1En: 'Built for curious',
      headlineLine1Hi: 'जिज्ञासा और नवाचार का',
      headlineAccentEn: 'minds in motion.',
      headlineAccentHi: 'आधुनिक परिसर।',
      subtitleEn: 'Labs, CBSE streams, athletics & live parent portal — Korba.',
      subtitleHi: 'लैब, सीबीएसई संकाय, खेल व लाइव पोर्टल — कोरबा।',
      primaryCtaEn: 'Apply for {SHORT_SESSION}',
      primaryCtaHi: 'सत्र {SHORT_SESSION} प्रवेश',
      secondaryCtaEn: 'Explore Campus',
      secondaryCtaHi: 'परिसर देखें',
      trustLineEn: 'Demo preview · Illustrative photos & sample figures',
      trustLineHi: 'डेमो झलक · प्रदर्शनात्मक चित्र व सैंपल आँकड़े',
    },
    disclosureStrip: [
      {
        labelEn: 'Community',
        labelHi: 'समुदाय',
        valueEn: '1,800+',
        valueHi: '1,800+',
        subEn: 'Students · 90 Teachers',
        subHi: 'विद्यार्थी · 90 शिक्षक',
      },
      {
        labelEn: 'Practical Wing',
        labelHi: 'प्रयोगात्मक विंग',
        valueEn: '7 Labs',
        valueHi: '7 लैब',
        subEn: '135 m² · Sci & CS',
        subHi: '135 वर्ग मी. · विज्ञान व CS',
      },
      {
        labelEn: 'Campus Ground',
        labelHi: 'परिसर क्षेत्र',
        valueEn: '12,909 m²',
        valueHi: '12,909 वर्ग मी.',
        subEn: '62 Rooms · 260 m² Library',
        subHi: '62 कक्ष · 260 वर्ग मी. पुस्तकालय',
      },
      {
        labelEn: 'Admissions',
        labelHi: 'प्रवेश खुला',
        valueEn: 'Nur – XII',
        valueHi: 'नर्सरी – XII',
        subEn: 'CBSE 3330048 · till 2030',
        subHi: 'CBSE 3330048 · 2030 तक',
      },
    ],
    aboutSection: {
      eyebrowEn: 'Korba Development Educational Society',
      eyebrowHi: 'कोरबा डेवलपमेंट एजुकेशनल सोसाइटी',
      titleEn: 'Leadership & Legacy',
      titleHi: 'नेतृत्व एवं विरासत',
      leadEn: 'Serving Korba families since 2001.',
      leadHi: 'वर्ष 2001 से कोरबा में समर्पित शिक्षा।',
      quoteOrStatementEn: 'Academics, labs, athletics & arts — balanced daily.',
      quoteOrStatementHi: 'शिक्षा, प्रयोग, खेल और कला — प्रतिदिन संतुलित।',
      pillars: [
        {
          id: 'm1',
          indexLabel: '01.',
          titleEn: 'Hands-On Labs',
          titleHi: 'प्रयोगात्मक लैब',
          subtitleEn: '7 Labs · 135 m²',
          subtitleHi: '7 लैब · 135 वर्ग मी.',
          bodyEn: 'Physics, Chemistry, Biology & CS.',
          bodyHi: 'भौतिकी, रसायन, जीव विज्ञान व कंप्यूटर।',
        },
        {
          id: 'm2',
          indexLabel: '02.',
          titleEn: 'Sports & Turf',
          titleHi: 'खेल मैदान',
          subtitleEn: '12,909 m² Campus',
          subtitleHi: '12,909 वर्ग मी. परिसर',
          bodyEn: 'Basketball, football, track & yoga.',
          bodyHi: 'बास्केटबॉल, फुटबॉल, ट्रैक व योग।',
        },
        {
          id: 'm3',
          indexLabel: '03.',
          titleEn: 'Live School OS',
          titleHi: 'लाइव स्कूल ओएस',
          subtitleEn: '6 Electives · Parent Portal',
          subtitleHi: '6 नए विषय · अभिभावक पोर्टल',
          bodyEn: 'Attendance, fees & circulars in real time.',
          bodyHi: 'उपस्थिति, शुल्क और परिपत्र तुरंत उपलब्ध।',
        },
      ],
    },
    academicsSection: {
      titleEn: 'Streams, Electives & Fees',
      titleHi: 'संकाय, विषय एवं शुल्क',
      subtitleEn: 'Nursery to Class XII · Sample fee schedule.',
      subtitleHi: 'नर्सरी से कक्षा 12 · सैंपल शुल्क तालिका।',
      electivesLeadEn: 'Legal Studies · Entrepreneurship · Psychology · Kathak · Dance · Painting',
      electivesLeadHi: 'लीगल स्टडीज़ · उद्यमिता · मनोविज्ञान · कथक · नृत्य · चित्रकला',
    },
    admissionsSection: {
      kickerEn: 'Admissions Open {SHORT_SESSION} · Nursery – Class IX & Class XI',
      kickerHi: 'प्रवेश प्रारंभ {SHORT_SESSION} · नर्सरी – कक्षा IX एवं कक्षा XI',
      titleEn: 'Enquire or Visit Campus',
      titleHi: 'प्रवेश पूछताछ व परिसर भ्रमण',
      subtitleEn: 'I.T.I. Rampur, Korba · Direct office desk.',
      subtitleHi: 'आई.टी.आई. रामपुर, कोरबा · सीधा कार्यालय संपर्क।',
    },
  },

  horizon_digital_campus: {
    id: 'horizon_digital_campus',
    code: '03',
    nameEn: 'Silver Jubilee Night',
    nameHi: 'रजत जयंती रात्रि',
    pitchAudienceEn: 'Silver Jubilee Flagship · Xavier Green & Night Blue',
    pitchAudienceHi: 'रजत जयंती मुख्य स्वरूप · जेवियर हरा एवं रात्रि नीला',
    summaryEn:
      'Editorial Silver Jubilee showcase featuring Xavier green and Night blue themes, liquid-glass hero crest stage, 5 growth pillars, campus life video, smart school preview, and admissions.',
    summaryHi:
      'जेवियर हरा व रात्रि नीले रंगों में रजत जयंती वेबसाइट — लिक्विड-ग्लास मुख्य मंच, विकास के 5 स्तंभ, परिसर जीवन वीडियो, स्मार्ट स्कूल झलक और प्रवेश पूछताछ।',
    layoutStyle: 'executive_bento',
    themeTone: 'horizon',
    palettePreview: ['#03120c', '#e8c25a', '#04102a'],
    hero: {
      kickerEn: 'SILVER JUBILEE · 2001 – 2026',
      kickerHi: 'रजत जयंती · 2001 – 2026',
      headlineLine1En: 'Every Child is a',
      headlineLine1Hi: 'हर बच्चा संभावनाओं का',
      headlineAccentEn: 'World of Possibilities.',
      headlineAccentHi: 'एक अनंत संसार है।',
      subtitleEn:
        "At St. Xavier's, we nurture talent, ignite curiosity and create a future full of opportunities.",
      subtitleHi:
        'सेंट जेवियर्स में हम प्रतिभा को निखारते हैं, जिज्ञासा जगाते हैं और अवसरों से भरा उज्ज्वल भविष्य गढ़ते हैं।',
      primaryCtaEn: 'Explore Our School',
      primaryCtaHi: 'हमारा विद्यालय देखें',
      secondaryCtaEn: 'Virtual Campus Tour',
      secondaryCtaHi: 'वर्चुअल परिसर भ्रमण',
      trustLineEn: 'Discover. Imagine. Express. Become.',
      trustLineHi: 'खोजें। कल्पना करें। अभिव्यक्त हों। बनें।',
    },
    disclosureStrip: [
      {
        labelEn: 'Year founded',
        labelHi: 'स्थापना वर्ष',
        valueEn: '2001',
        valueHi: '2001',
        subEn: '25 Years in Korba',
        subHi: 'कोरबा में 25 वर्ष',
      },
      {
        labelEn: 'Students',
        labelHi: 'विद्यार्थी',
        valueEn: '1,800',
        valueHi: '1,800',
        subEn: 'Nursery to Class 12',
        subHi: 'नर्सरी से कक्षा 12',
      },
      {
        labelEn: 'Teachers',
        labelHi: 'शिक्षक',
        valueEn: '90',
        valueHi: '90',
        subEn: 'CBSE Faculty',
        subHi: 'सीबीएसई संकाय',
      },
      {
        labelEn: 'CBSE affiliation',
        labelHi: 'सीबीएसई संबद्धता',
        valueEn: '3330048',
        valueHi: '3330048',
        subEn: '62 Classrooms · 7 Labs',
        subHi: '62 कक्षाएँ · 7 प्रयोगशालाएँ',
      },
    ],
    aboutSection: {
      eyebrowEn: '25 YEARS IN KORBA',
      eyebrowHi: 'कोरबा में 25 गौरवशाली वर्ष',
      titleEn: 'Nursery to Class 12, on one campus',
      titleHi: 'नर्सरी से कक्षा 12, एक ही परिसर में',
      leadEn:
        "Since 2001, St. Xavier's has grown into a CBSE school where 1,800 students learn with 90 teachers, from their first day in Nursery to their board exams in Class 12.",
      leadHi:
        'वर्ष 2001 से सेंट जेवियर्स एक ऐसे सीबीएसई विद्यालय के रूप में विकसित हुआ है जहाँ 1,800 विद्यार्थी 90 शिक्षकों के साथ नर्सरी के पहले दिन से कक्षा 12 की बोर्ड परीक्षा तक सीखते हैं।',
      quoteOrStatementEn:
        'A school day here runs on care and routine: the morning assembly, a class teacher who knows every name, and parents who hear how the day went.',
      quoteOrStatementHi:
        'यहाँ विद्यालय का दिन देखभाल और नियमितता पर चलता है: प्रातःकालीन प्रार्थना, हर नाम जानने वाले कक्षा शिक्षक, और दिन की पूरी जानकारी पाने वाले अभिभावक।',
      pillars: [
        {
          id: 'academic',
          indexLabel: '01',
          titleEn: 'Academic Excellence',
          titleHi: 'शैक्षणिक उत्कृष्टता',
          subtitleEn: 'Nursery to Class 12 · CBSE Senior Secondary',
          subtitleHi: 'नर्सरी से कक्षा 12 · सीबीएसई उच्चतर माध्यमिक',
          bodyEn: 'CBSE learning from Nursery to Class 12, with Science, Commerce and Humanities in the senior school.',
          bodyHi: 'नर्सरी से कक्षा 12 तक सीबीएसई शिक्षण, तथा सीनियर सेकेंडरी में विज्ञान, वाणिज्य एवं कला संकाय।',
        },
        {
          id: 'sports',
          indexLabel: '02',
          titleEn: 'Sports & Performing Arts',
          titleHi: 'खेल एवं प्रदर्शन कला',
          subtitleEn: 'Courts, fields and stage',
          subtitleHi: 'खेल मैदान व मंच',
          bodyEn: 'Courts, fields and a stage where students train, compete and perform all through the year.',
          bodyHi: 'खेल मैदान और मंच जहाँ विद्यार्थी पूरे वर्ष अभ्यास, प्रतियोगिता और कला प्रदर्शन करते हैं।',
        },
        {
          id: 'innovation',
          indexLabel: '03',
          titleEn: 'Innovation & Technology',
          titleHi: 'नवाचार एवं प्रौद्योगिकी',
          subtitleEn: 'Science labs, Computer lab & School app',
          subtitleHi: 'विज्ञान लैब, कंप्यूटर लैब व स्कूल ऐप',
          bodyEn: 'Science and computer laboratories, and a school app that keeps every parent informed.',
          bodyHi: 'विज्ञान एवं कंप्यूटर प्रयोगशालाएँ तथा एक स्कूल ऐप जो हर अभिभावक को सूचित रखता है।',
        },
      ],
    },
    academicsSection: {
      titleEn: 'Five ways every child grows here',
      titleHi: 'यहाँ हर बच्चे के समग्र विकास के पाँच आयाम',
      subtitleEn: 'Academic Excellence, Sports & Performing Arts, Innovation & Technology, Holistic Development, and A Strong Alumni Network.',
      subtitleHi: 'शैक्षणिक उत्कृष्टता, खेल एवं कला, नवाचार व तकनीक, समग्र विकास और सशक्त पूर्व-छात्र नेटवर्क।',
      electivesLeadEn: 'Mathematics · Biology · Commerce · Humanities · Computer Science',
      electivesLeadHi: 'गणित · जीव विज्ञान · वाणिज्य · कला · कंप्यूटर विज्ञान',
    },
    admissionsSection: {
      kickerEn: 'ADMISSIONS',
      kickerHi: 'प्रवेश',
      titleEn: 'Come and see the lights on',
      titleHi: 'परिसर पधारें और कक्षाओं की रोशनी देखें',
      subtitleEn: 'Book a visit, meet the teachers and see the classrooms for yourself.',
      subtitleHi: 'परिसर भ्रमण निर्धारित करें, शिक्षकों से मिलें और कक्षाएँ स्वयं देखें।',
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
  if (
    normalized === '3' ||
    normalized === 'digital' ||
    normalized === 'horizon' ||
    normalized === 'steam' ||
    normalized === 'lights' ||
    normalized === 'school_os'
  ) {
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
