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
          subtitleEn: 'Legal Studies, Psychology, Kathak & Live Updates',
          subtitleHi: 'लीगल स्टडीज़, मनोविज्ञान, कथक व त्वरित सूचना',
          bodyEn:
            'Alongside 6 newly added CBSE electives, families stay connected with class schedules, event calendars, and printable circulars.',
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
        'Submit your admission enquiry directly to the I.T.I. Rampur, Korba office or open the Parent & Student Portal.',
      subtitleHi:
        'अपना आवेदन सीधे आई.टी.आई. रामपुर, कोरबा कार्यालय भेजें या अभिभावक व विद्यार्थी पोर्टल खोलें।',
    },
  },

  horizon_digital_campus: {
    id: 'horizon_digital_campus',
    code: '03',
    nameEn: 'Lit-Window 3D Campus',
    nameHi: 'रोशन 3D कैंपस',
    pitchAudienceEn: 'Dawn 3D Campus, One School Day & Live School OS Preview',
    pitchAudienceHi: 'भोर का 3D परिसर, एक स्कूल दिवस और लाइव स्कूल OS झलक',
    summaryEn:
      'Deep pine green and warm lamp gold 3D campus showcase: dawn windows light up as attendance is marked, five school-day stops walk through operations, paired with the Principal School OS and teacher/parent mobile screens.',
    summaryHi:
      'गहरे देवदार हरे और सुनहरे दीप रंग में भोर का 3D स्कूल परिसर—उपस्थिति पर रोशन होती खिड़कियाँ, एक पूरा स्कूल दिवस, प्राचार्य स्कूल OS डैशबोर्ड तथा शिक्षक व अभिभावक मोबाइल स्क्रीन।',
    layoutStyle: 'executive_bento',
    themeTone: 'horizon',
    palettePreview: ['#0B2E20', '#CDA643', '#EDF3EC'],
    hero: {
      kickerEn: "St. Xavier's Public School, Korba · CBSE 3330048 · {SESSION}",
      kickerHi: 'सेंट जेवियर्स पब्लिक स्कूल, कोरबा · सीबीएसई 3330048 · सत्र {SESSION}',
      headlineLine1En: 'Every lit window',
      headlineLine1Hi: 'हर रोशन खिड़की',
      headlineAccentEn: 'is a class at work',
      headlineAccentHi: 'एक सक्रिय कक्षा है',
      subtitleEn:
        'A window lights up when its teacher marks attendance. Teachers, the office and parents all see the same school day, as it happens.',
      subtitleHi:
        'जब शिक्षक उपस्थिति दर्ज करते हैं तो खिड़की रोशन होती है। शिक्षक, कार्यालय और अभिभावक एक ही स्कूल दिवस को होते हुए देखते हैं।',
      primaryCtaEn: 'Ask about admission',
      primaryCtaHi: 'प्रवेश पूछताछ करें',
      secondaryCtaEn: 'Walk through the day',
      secondaryCtaHi: 'स्कूल दिवस देखें',
      trustLineEn: 'Design demo with sample data · I.T.I. Rampur, Korba 495677',
      trustLineHi: 'सैंपल डेटा सहित डिज़ाइन डेमो · आई.टी.आई. रामपुर, कोरबा 495677',
    },
    disclosureStrip: [
      {
        labelEn: 'Student Strength',
        labelHi: 'विद्यार्थी संख्या',
        valueEn: 'About 1,800 Students',
        valueHi: 'लगभग 1,800 विद्यार्थी',
        subEn: 'Nursery through Class 12',
        subHi: 'नर्सरी से कक्षा 12',
      },
      {
        labelEn: 'Dedicated Labs',
        labelHi: 'प्रयोगशालाएँ',
        valueEn: '7 Laboratories',
        valueHi: '7 प्रयोगशालाएँ',
        subEn: 'Physics, Chem, Bio & CS',
        subHi: 'विज्ञान व कंप्यूटर लैब',
      },
      {
        labelEn: 'Campus & Library',
        labelHi: 'कक्षाएँ व पुस्तकालय',
        valueEn: '62 Classrooms',
        valueHi: '62 कक्षाएँ',
        subEn: 'Library & Campus Grounds',
        subHi: 'पुस्तकालय एवं खेल मैदान',
      },
      {
        labelEn: 'Faculty & CBSE',
        labelHi: 'शिक्षक एवं संबद्धता',
        valueEn: '90 Teachers · Est. 2001',
        valueHi: '90 शिक्षक · स्था. 2001',
        subEn: 'CBSE Affiliation 3330048',
        subHi: 'सीबीएसई संबद्धता 3330048',
      },
    ],
    aboutSection: {
      eyebrowEn: 'School OS',
      eyebrowHi: 'स्कूल OS डैशबोर्ड',
      titleEn: 'The principal sees the same building, from any phone or computer',
      titleHi: 'प्राचार्या किसी भी फ़ोन या कंप्यूटर से वही पूरा भवन देखती हैं',
      leadEn:
        'Attendance, fees, exams and parent messages sit in one system. A dark window shows where help is needed first.',
      leadHi:
        'उपस्थिति, शुल्क, परीक्षा और अभिभावक संदेश एक ही प्रणाली में। बिना रोशनी वाली खिड़की बताती है कि सहायता की आवश्यकता कहाँ है।',
      quoteOrStatementEn:
        'A window lights up when its teacher marks attendance. Teachers, the office and parents all see the same school day, as it happens.',
      quoteOrStatementHi:
        'जब शिक्षक उपस्थिति दर्ज करते हैं तो खिड़की रोशन होती है। शिक्षक, कार्यालय और अभिभावक एक ही स्कूल दिवस को होते हुए देखते हैं।',
      pillars: [
        {
          id: 'd1',
          indexLabel: '01',
          titleEn: 'Attendance in One Tap',
          titleHi: 'एक टैप में उपस्थिति',
          subtitleEn: 'Morning bell on teacher phone',
          subtitleHi: 'शिक्षक के फ़ोन से प्रथम कालांश',
          bodyEn: 'Teachers tap only absent roll numbers and parents of absent students receive a calm alert.',
          bodyHi: 'शिक्षक केवल अनुपस्थित अनुक्रमांक चुनते हैं और संबंधित अभिभावकों को सूचना मिलती है।',
        },
        {
          id: 'd2',
          indexLabel: '02',
          titleEn: 'Fees, Exams & Report Cards',
          titleHi: 'शुल्क, परीक्षा एवं रिपोर्ट कार्ड',
          subtitleEn: 'From one organized school office counter',
          subtitleHi: 'एक सुव्यवस्थित कार्यालय काउंटर से',
          bodyEn: 'Fee receipts, certificates and half-yearly report cards stay organised in one system.',
          bodyHi: 'शुल्क रसीद, प्रमाणपत्र और छमाही रिपोर्ट कार्ड एक ही व्यवस्था में तैयार रहते हैं।',
        },
        {
          id: 'd3',
          indexLabel: '03',
          titleEn: 'Hindi or English on Any Phone',
          titleHi: 'हर फ़ोन पर हिन्दी या अंग्रेज़ी',
          subtitleEn: 'Teachers and parents on their own phones',
          subtitleHi: 'शिक्षकों व अभिभावकों के फ़ोन पर',
          bodyEn: 'Parents follow daily attendance, homework, receipts and teacher messages in Hindi or English.',
          bodyHi: 'अभिभावक हिन्दी या अंग्रेज़ी में दैनिक उपस्थिति, गृहकार्य, रसीद और शिक्षक संदेश देख सकते हैं।',
        },
      ],
    },
    academicsSection: {
      titleEn: 'Nursery to Class 12, on one campus',
      titleHi: 'नर्सरी से कक्षा 12, एक ही परिसर में',
      subtitleEn:
        'An enduring legacy of excellence in education, serving Korba since 2001. CBSE affiliation 3330048. 90 teachers, 62 classrooms, 7 laboratories and a library on one campus. About 1,800 students.',
      subtitleHi:
        'वर्ष 2001 से कोरबा में शिक्षा की निरंतर परंपरा। सीबीएसई संबद्धता 3330048। एक ही परिसर में 90 शिक्षक, 62 कक्षाएँ, 7 प्रयोगशालाएँ, पुस्तकालय और लगभग 1,800 विद्यार्थी।',
      electivesLeadEn: 'Legal Studies · Entrepreneurship · Psychology · Kathak · Dance · Painting',
      electivesLeadHi: 'लीगल स्टडीज़ · उद्यमिता · मनोविज्ञान · कथक · नृत्य · चित्रकला',
    },
    admissionsSection: {
      kickerEn: 'Admissions · Session {SHORT_SESSION}',
      kickerHi: 'प्रवेश · सत्र {SHORT_SESSION}',
      titleEn: 'Come and see the lights on',
      titleHi: 'परिसर पधारें और कक्षाओं की रोशनी देखें',
      subtitleEn:
        'Send an enquiry, choose a visit time, and follow your child’s application from your phone.',
      subtitleHi:
        'ऑनलाइन पूछताछ भेजें, भ्रमण का समय चुनें और अपने फ़ोन से अपने बच्चे के आवेदन की जानकारी देखें।',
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
