import type { Scheme } from '../types';

/**
 * Demonstration catalog for GOVCONNECT AI.
 * IMPORTANT: All scheme records below are clearly marked demonstration entries
 * created for navigation testing and hackathon presentation. They do NOT represent
 * official eligibility guarantees or custom scheme URLs. Citizens are directed to
 * India's verified national portals (myscheme.gov.in / india.gov.in) to confirm
 * official guidelines and active application forms.
 */

export const HERO_IMAGE = '/src/assets/images/hero_civic_architecture_1797954434815.jpg';

export const CATEGORY_IMAGES: Partial<Record<Scheme['category'], string>> = {
  education: '/src/assets/images/category_education_1797954434755.jpg',
  agriculture: '/src/assets/images/category_agriculture_1797954435838.jpg',
  healthcare: '/src/assets/images/category_healthcare_1797954436464.jpg',
  housing: '/src/assets/images/category_housing_welfare_1797954436872.jpg',
};

export const SCHEMES_CATALOG: Scheme[] = [
  // ---- EDUCATION (2) ----
  {
    id: 'edu-merit-scholarship',
    category: 'education',
    isDemonstration: true,
    imagePath: '/src/assets/images/category_education_1797954434755.jpg',
    title: {
      en: 'Higher Education Merit Scholarship (Demo)',
      te: 'ఉన్నత విద్య మెరిట్ స్కాలర్‌షిప్ (నమూనా)',
      hi: 'उच्च शिक्षा मेरिट छात्रवृत्ति (नमूना)',
    },
    department: {
      en: 'Education & Youth Services (Demo Record)',
      te: 'విద్య & యువజన సేవలు (నమూనా రికార్డు)',
      hi: 'शिक्षा एवं युवा सेवाएं (नमूना रिकॉर्ड)',
    },
    summary: {
      en: 'Illustrative financial assistance for students pursuing undergraduate or diploma studies from modest-income households.',
      te: 'తక్కువ ఆదాయ కుటుంబాల విద్యార్థుల డిగ్రీ లేదా డిప్లొమా చదువుల కోసం నమూనా ఆర్థిక సహాయ పథకం.',
      hi: 'सीमित आय वाले परिवारों के स्नातक या डिप्लोमा छात्रों के लिए नमूना वित्तीय सहायता।',
    },
    benefitSummary: {
      en: 'Demonstration entry: tuition & book allowance overview (verify official amounts on portal).',
      te: 'నమూనా వివరం: ట్యూషన్ & పుస్తకాల సహాయం (అధికారిక మొత్తాలను పోర్టల్‌లో తనిఖీ చేయండి).',
      hi: 'नमूना विवरण: ट्यूशन और पुस्तक सहायता (आधिकारिक राशि पोर्टल पर जांचें)।',
    },
    eligibilitySummary: {
      en: 'Ages 17–25 · Household income up to ₹2,50,000 (demo) · High school completed',
      te: 'వయస్సు 17–25 · కుటుంబ ఆదాయం ₹2,50,000 వరకు (నమూనా) · ఇంటర్/12వ తరగతి పూర్తి',
      hi: 'आयु 17–25 · पारिवारिक आय ₹2,50,000 तक (नमूना) · हाई स्कूल उत्तीर्ण',
    },
    criteria: {
      minAge: 17,
      maxAge: 25,
      maxIncome: 250000,
      educationRequired: 'high_school',
      genderRequired: 'any',
      targetCategories: [],
      targetOccupation: 'student',
      customConditions: {
        en: [
          'Enrolled in a recognized college, university, or polytechnic institution.',
          'Possesses an active bank account linked to applicant name.',
        ],
        te: [
          'గుర్తింపు పొందిన కళాశాల, విశ్వవిద్యాలయం లేదా పాలిటెక్నిక్‌లో చేరి ఉండాలి.',
          'దరఖాస్తుదారుని పేరుతో చురుకైన బ్యాంక్ ఖాతా ఉండాలి.',
        ],
        hi: [
          'मान्यता प्राप्त कॉलेज, विश्वविद्यालय या पॉलिटेक्निक में नामांकित हों।',
          'आवेदक के नाम से सक्रिय बैंक खाता होना चाहिए।',
        ],
      },
    },
    requiredDocuments: {
      en: ['Identity proof', 'Income certificate', 'Previous exam mark sheet', 'Institution enrollment proof', 'Bank passbook copy'],
      te: ['గుర్తింపు కార్డు', 'ఆదాయ ధృవీకరణ పత్రం', 'మునుపటి మార్కుల జాబితా', 'విద్యాసంస్థ ప్రవేశ రుజువు', 'బ్యాంక్ పాస్‌బుక్ నకలు'],
      hi: ['पहचान प्रमाण', 'आय प्रमाण पत्र', 'पिछली परीक्षा की अंकतालिका', 'संस्थान नामांकन प्रमाण', 'बैंक पासबुक प्रति'],
    },
    applicationSteps: {
      en: [
        'Review official scholarship listings on the National Portal.',
        'Gather income certificate, academic records, and bank details.',
        'Submit your application through the authorized portal and save the acknowledgment ID.',
      ],
      te: [
        'జాతీయ పోర్టల్‌లో అధికారిక స్కాలర్‌షిప్ వివరాలను పరిశీలించండి.',
        'ఆదాయ పత్రం, విద్యా రికార్డులు మరియు బ్యాంక్ వివరాలను సిద్ధం చేసుకోండి.',
        'అధికారిక పోర్టల్‌లో దరఖాస్తు చేసి రిఫరెన్స్ ఐడిని భద్రపరచండి.',
      ],
      hi: [
        'राष्ट्रीय पोर्टल पर आधिकारिक छात्रवृत्ति सूची की समीक्षा करें।',
        'आय प्रमाण पत्र, शैक्षणिक रिकॉर्ड और बैंक विवरण एकत्र करें।',
        'अधिकृत पोर्टल पर आवेदन जमा करें और संदर्भ संख्या सहेजें।',
      ],
    },
    portalLabel: {
      en: 'Verify on myScheme National Directory',
      te: 'myScheme జాతీయ డైరెక్టరీలో నిర్ధారించండి',
      hi: 'myScheme राष्ट्रीय निर्देशिका पर जांचें',
    },
    portalUrl: 'https://www.myscheme.gov.in/',
  },
  {
    id: 'edu-digital-skills',
    category: 'education',
    isDemonstration: true,
    title: {
      en: 'Digital & Technical Skills Fellowship (Demo)',
      te: 'డిజిటల్ & సాంకేతిక నైపుణ్య ఫెలోషిప్ (నమూనా)',
      hi: 'डिजिटल एवं तकनीकी कौशल फ़ेलोशिप (नमूना)',
    },
    department: {
      en: 'Skill Development Division (Demo Record)',
      te: 'నైపుణ్యాభివృద్ధి విభాగం (నమూనా రికార్డు)',
      hi: 'कौशल विकास प्रभाग (नमूना रिकॉर्ड)',
    },
    summary: {
      en: 'Sample fellowship covering certified training in software, data literacy, and civic digital tools for young graduates.',
      te: 'యువ గ్రాడ్యుయేట్లకు సాఫ్ట్‌వేర్, డేటా మరియు డిజిటల్ నైపుణ్య శిక్షణ కోసం నమూనా ఫెలోషిప్.',
      hi: 'युवा स्नातकों के लिए सॉफ्टवेयर और डिजिटल कौशल प्रशिक्षण हेतु नमूना फ़ेलोशिप।',
    },
    benefitSummary: {
      en: 'Demonstration entry: training fee waiver & certification directory.',
      te: 'నమూనా వివరం: శిక్షణ రుసుము మినహాయింపు & సర్టిఫికేషన్ మార్గదర్శి.',
      hi: 'नमूना विवरण: प्रशिक्षण शुल्क छूट एवं प्रमाणन निर्देशिका।',
    },
    eligibilitySummary: {
      en: 'Ages 18–32 · Income up to ₹4,00,000 (demo) · High school or higher',
      te: 'వయస్సు 18–32 · ఆదాయం ₹4,00,000 వరకు (నమూనా) · హైస్కూల్ లేదా ఆపై',
      hi: 'आयु 18–32 · आय ₹4,00,000 तक (नमूना) · हाई स्कूल या उच्चतर',
    },
    criteria: {
      minAge: 18,
      maxAge: 32,
      maxIncome: 400000,
      educationRequired: 'high_school',
      genderRequired: 'any',
      targetCategories: [],
      customConditions: {
        en: ['Available to commit to short-term digital coursework or vocational assessments.'],
        te: ['స్వల్పకాలిక డిజిటల్ కోర్సులు లేదా వృత్తిపరమైన శిక్షణకు హాజరు కాగలరు.'],
        hi: ['अल्पकालिक डिजिटल पाठ्यक्रम या व्यावसायिक मूल्यांकन में भाग लेने हेतु उपलब्ध।'],
      },
    },
    requiredDocuments: {
      en: ['Government photo ID', 'Latest education certificate', 'Residence proof'],
      te: ['ప్రభుత్వ ఫోటో గుర్తింపు కార్డు', 'తాజా విద్యా ధృవీకరణ పత్రం', 'నివాస రుజువు'],
      hi: ['सरकारी फोटो पहचान पत्र', 'नवीनतम शिक्षा प्रमाण पत्र', 'निवास प्रमाण'],
    },
    applicationSteps: {
      en: [
        'Explore verified skill programs on myScheme.',
        'Select an accredited training center in your district.',
        'Register and keep your enrollment confirmation.',
      ],
      te: [
        'myScheme పోర్టల్‌లో అధికారిక నైపుణ్య కార్యక్రమాలను చూడండి.',
        'మీ జిల్లాలో గుర్తింపు పొందిన శిక్షణా కేంద్రాన్ని ఎంచుకోండి.',
        'నమోదు చేసుకుని ప్రవేశ ధృవీకరణను భద్రపరచండి.',
      ],
      hi: [
        'myScheme पर सत्यापित कौशल कार्यक्रम देखें।',
        'अपने जिले में मान्यता प्राप्त प्रशिक्षण केंद्र चुनें।',
        'पंजीकरण करें और नामांकन पुष्टि सहेजें।',
      ],
    },
    portalLabel: {
      en: 'Verify on myScheme National Directory',
      te: 'myScheme జాతీయ డైరెక్టరీలో నిర్ధారించండి',
      hi: 'myScheme राष्ट्रीय निर्देशिका पर जांचें',
    },
    portalUrl: 'https://www.myscheme.gov.in/',
  },

  // ---- AGRICULTURE (2) ----
  {
    id: 'agri-farmer-support',
    category: 'agriculture',
    isDemonstration: true,
    imagePath: '/src/assets/images/category_agriculture_1797954435838.jpg',
    title: {
      en: 'Smallholder Farmer Income Support (Demo)',
      te: 'చిన్న రైతుల ఆదాయ సహాయ పథకం (నమూనా)',
      hi: 'लघु किसान आय सहायता योजना (नमूना)',
    },
    department: {
      en: 'Agriculture & Rural Welfare (Demo Record)',
      te: 'వ్యవసాయ & గ్రామీణ సంక్షేమం (నమూనా రికార్డు)',
      hi: 'कृषि एवं ग्रामीण कल्याण (नमूना रिकॉर्ड)',
    },
    summary: {
      en: 'Illustrative direct benefit guidance for landholding small and marginal farming families seeking seasonal input assistance.',
      te: 'చిన్న మరియు సన్నకారు రైతు కుటుంబాలకు సాగు పెట్టుబడి సహాయం కోసం నమూనా మార్గదర్శకం.',
      hi: 'छोटे और सीमांत किसान परिवारों को मौसमी खेती सहायता हेतु नमूना मार्गदर्शन।',
    },
    benefitSummary: {
      en: 'Demonstration entry: seasonal direct transfer guidance (check official portal for exact rules).',
      te: 'నమూనా వివరం: సీజనల్ ప్రత్యక్ష సహాయ మార్గదర్శి (అధికారిక నియమాలను పోర్టల్‌లో చూడండి).',
      hi: 'नमूना विवरण: मौसमी प्रत्यक्ष सहायता (सटीक नियम आधिकारिक पोर्टल पर जांचें)।',
    },
    eligibilitySummary: {
      en: 'Ages 18–75 · Income up to ₹3,00,000 (demo) · Agricultural landholding family',
      te: 'వయస్సు 18–75 · ఆదాయం ₹3,00,000 వరకు (నమూనా) · వ్యవసాయ భూమి కలిగిన కుటుంబం',
      hi: 'आयु 18–75 · आय ₹3,00,000 तक (नमूना) · कृषि भूमि धारक परिवार',
    },
    criteria: {
      minAge: 18,
      maxAge: 75,
      maxIncome: 300000,
      educationRequired: 'any',
      genderRequired: 'any',
      targetCategories: [],
      targetOccupation: 'farmer',
      customConditions: {
        en: [
          'Family holds cultivable agricultural land recorded in state land records.',
          'Bank account is enabled for direct benefit transfers.',
        ],
        te: [
          'రాష్ట్ర భూ రికార్డులలో కుటుంబం పేరుతో సాగు భూమి నమోదు అయి ఉండాలి.',
          'ప్రత్యక్ష నగదు బదిలీ కోసం బ్యాంక్ ఖాతా సిద్ధంగా ఉండాలి.',
        ],
        hi: [
          'राज्य भूमि रिकॉर्ड में परिवार के नाम कृषि योग्य भूमि दर्ज होनी चाहिए।',
          'प्रत्यक्ष लाभ अंतरण के लिए बैंक खाता सक्रिय होना चाहिए।',
        ],
      },
    },
    requiredDocuments: {
      en: ['Identity proof', 'Land ownership record', 'Bank account details', 'Mobile number for OTP'],
      te: ['గుర్తింపు పత్రం', 'భూ యాజమాన్య పత్రం', 'బ్యాంక్ ఖాతా వివరాలు', 'OTP కోసం మొబైల్ నంబర్'],
      hi: ['पहचान प्रमाण', 'भूमि स्वामित्व रिकॉर्ड', 'बैंक खाता विवरण', 'OTP हेतु मोबाइल नंबर'],
    },
    applicationSteps: {
      en: [
        'Confirm farmer welfare schemes listed on the National Portal of India.',
        'Verify land record name matches identity and bank records.',
        'Apply via official online portal or local agriculture facilitation center.',
      ],
      te: [
        'భారత జాతీయ పోర్టల్‌లో రైతు సంక్షేమ పథకాలను పరిశీలించండి.',
        'భూ రికార్డు పేరు మరియు బ్యాంక్ వివరాలు సరిపోతున్నాయో లేదో నిర్ధారించండి.',
        'అధికారిక పోర్టల్ లేదా మీసేవ/వ్యవసాయ కేంద్రం ద్వారా దరఖాస్తు చేయండి.',
      ],
      hi: [
        'भारत के राष्ट्रीय पोर्टल पर किसान कल्याण योजनाओं की पुष्टि करें।',
        'सुनिश्चित करें कि भूमि रिकॉर्ड का नाम पहचान और बैंक विवरण से मेल खाता है।',
        'आधिकारिक पोर्टल या स्थानीय कृषि केंद्र के माध्यम से आवेदन करें।',
      ],
    },
    portalLabel: {
      en: 'Open National Portal of India',
      te: 'భారత జాతీయ పోర్టల్ తెరవండి',
      hi: 'भारत का राष्ट्रीय पोर्टल खोलें',
    },
    portalUrl: 'https://www.india.gov.in/',
  },
  {
    id: 'agri-micro-irrigation',
    category: 'agriculture',
    isDemonstration: true,
    title: {
      en: 'Micro-Irrigation & Water Efficiency Aid (Demo)',
      te: 'సూక్ష్మ నీటిపారుదల & నీటి సామర్థ్య సహాయం (నమూనా)',
      hi: 'सूक्ष्म सिंचाई एवं जल दक्षता सहायता (नमूना)',
    },
    department: {
      en: 'Water & Horticulture Services (Demo Record)',
      te: 'నీటిపారుదల & ఉద్యానవన సేవలు (నమూనా రికార్డు)',
      hi: 'जल एवं बागवानी सेवाएं (नमूना रिकॉर्ड)',
    },
    summary: {
      en: 'Sample subsidy guide for drip and sprinkler irrigation equipment helping reduce farm water consumption.',
      te: 'డ్రిప్ మరియు స్ప్రింక్లర్ పరికరాలపై సబ్సిడీ సమాచారం కోసం నమూనా మార్గదర్శి.',
      hi: 'ड्रिप और स्प्रिंकलर सिंचाई उपकरणों हेतु नमूना सब्सिडी मार्गदर्शिका।',
    },
    benefitSummary: {
      en: 'Demonstration entry: capital subsidy overview for water-saving systems.',
      te: 'నమూనా వివరం: నీటిని ఆదా చేసే పరికరాలకు సబ్సిడీ వివరాలు.',
      hi: 'नमूना विवरण: जल-बचत प्रणालियों पर सब्सिडी की जानकारी।',
    },
    eligibilitySummary: {
      en: 'Ages 18–75 · Active cultivator with access to a water source',
      te: 'వయస్సు 18–75 · నీటి వనరు కలిగిన రైతులు',
      hi: 'आयु 18–75 · जल स्रोत तक पहुंच रखने वाले सक्रिय किसान',
    },
    criteria: {
      minAge: 18,
      maxAge: 75,
      educationRequired: 'any',
      genderRequired: 'any',
      targetCategories: [],
      targetOccupation: 'farmer',
      customConditions: {
        en: ['Own or lease agricultural land with an identifiable irrigation source.'],
        te: ['సాగునీటి వనరు ఉన్న స్వంత లేదా కౌలు భూమి కలిగి ఉండాలి.'],
        hi: ['पहचान योग्य सिंचाई स्रोत के साथ स्व-स्वामित्व या पट्टे की कृषि भूमि हो।'],
      },
    },
    requiredDocuments: {
      en: ['Land record extract', 'Water source declaration', 'Vendor quotation', 'Bank passbook'],
      te: ['భూ రికార్డు నకలు', 'నీటి వనరు ప్రకటన', 'సప్లయర్ కొటేషన్', 'బ్యాంక్ పాస్‌బుక్'],
      hi: ['भूमि रिकॉर्ड उद्धरण', 'जल स्रोत घोषणा', 'विक्रेता कोटेशन', 'बैंक पासबुक'],
    },
    applicationSteps: {
      en: [
        'Check state horticulture department listings via india.gov.in.',
        'Obtain an equipment estimate from an approved supplier.',
        'Submit documentation and wait for field verification.',
      ],
      te: [
        'india.gov.in ద్వారా రాష్ట్ర ఉద్యానవన శాఖ వివరాలను చూడండి.',
        'ఆమోదిత సరఫరాదారు నుండి పరికరాల అంచనా తీసుకోండి.',
        'పత్రాలను సమర్పించి క్షేత్ర స్థాయి పరిశీలన కోసం వేచి ఉండండి.',
      ],
      hi: [
        'india.gov.in पर राज्य बागवानी विभाग की सूची देखें।',
        'अनुमोदित आपूर्तिकर्ता से उपकरण का अनुमान प्राप्त करें।',
        'दस्तावेज़ जमा करें और स्थल सत्यापन की प्रतीक्षा करें।',
      ],
    },
    portalLabel: {
      en: 'Open National Portal of India',
      te: 'భారత జాతీయ పోర్టల్ తెరవండి',
      hi: 'भारत का राष्ट्रीय पोर्टल खोलें',
    },
    portalUrl: 'https://www.india.gov.in/',
  },

  // ---- HEALTHCARE (2) ----
  {
    id: 'health-family-cover',
    category: 'healthcare',
    isDemonstration: true,
    imagePath: '/src/assets/images/category_healthcare_1797954436464.jpg',
    title: {
      en: 'Family Cashless Health Coverage (Demo)',
      te: 'కుటుంబ నగదు రహిత ఆరోగ్య బీమా (నమూనా)',
      hi: 'परिवार कैशलेस स्वास्थ्य सुरक्षा (नमूना)',
    },
    department: {
      en: 'Public Health Authority (Demo Record)',
      te: 'ప్రజా ఆరోగ్య విభాగం (నమూనా రికార్డు)',
      hi: 'लोक स्वास्थ्य प्राधिकरण (नमूना रिकॉर्ड)',
    },
    summary: {
      en: 'Illustrative secondary and tertiary hospitalization coverage guide for economically vulnerable families.',
      te: 'ఆర్థికంగా వెనుకబడిన కుటుంబాల ఆసుపత్రి చికిత్స సహాయం కోసం నమూనా మార్గదర్శి.',
      hi: 'आर्थिक रूप से कमजोर परिवारों के अस्पताल उपचार हेतु नमूना स्वास्थ्य सुरक्षा जानकारी।',
    },
    benefitSummary: {
      en: 'Demonstration entry: empanelled hospital coverage verification guide.',
      te: 'నమూనా వివరం: గుర్తింపు పొందిన ఆసుపత్రులలో చికిత్స వివరాలు.',
      hi: 'नमूना विवरण: सूचीबद्ध अस्पतालों में उपचार कवरेज मार्गदर्शिका।',
    },
    eligibilitySummary: {
      en: 'All ages · Household income up to ₹3,00,000 (demo)',
      te: 'అన్ని వయస్సుల వారు · కుటుంబ ఆదాయం ₹3,00,000 వరకు (నమూనా)',
      hi: 'सभी आयु वर्ग · पारिवारिक आय ₹3,00,000 तक (नमूना)',
    },
    criteria: {
      minAge: 0,
      maxAge: 100,
      maxIncome: 300000,
      educationRequired: 'any',
      genderRequired: 'any',
      targetCategories: [],
      customConditions: {
        en: ['Household does not hold an equivalent employer-paid comprehensive health policy.'],
        te: ['కుటుంబానికి సమానమైన ఉద్యోగ సంబంధిత ఆరోగ్య బీమా లేకపోవడం.'],
        hi: ['परिवार के पास समकक्ष नियोक्ता-प्रदत्त स्वास्थ्य बीमा पॉलिसी नहीं है।'],
      },
    },
    requiredDocuments: {
      en: ['Family ration / household card', 'Identity proof for members', 'Income / eligibility slip'],
      te: ['రేషన్ / కుటుంబ కార్డు', 'కుటుంబ సభ్యుల గుర్తింపు పత్రాలు', 'ఆదాయ ధృవీకరణ పత్రం'],
      hi: ['परिवार राशन कार्ड', 'सदस्यों का पहचान प्रमाण', 'आय / पात्रता प्रमाण'],
    },
    applicationSteps: {
      en: [
        'Verify your household record via the National Portal or myScheme directory.',
        'Visit an authorized health kiosk if card generation is needed.',
        'Present your verified card at empanelled hospitals.',
      ],
      te: [
        'జాతీయ పోర్టల్ లేదా myScheme లో మీ కుటుంబ అర్హతను తనిఖీ చేయండి.',
        'అవసరమైతే సమీప ఆరోగ్య సేవా కేంద్రాన్ని సందర్శించండి.',
        'గుర్తింపు పొందిన ఆసుపత్రులలో ధృవీకరించిన కార్డును చూపించండి.',
      ],
      hi: [
        'राष्ट्रीय पोर्टल या myScheme पर अपने परिवार का रिकॉर्ड जांचें।',
        'कार्ड बनवाने हेतु अधिकृत स्वास्थ्य केंद्र पर जाएं।',
        'सूचीबद्ध अस्पतालों में सत्यापित कार्ड प्रस्तुत करें।',
      ],
    },
    portalLabel: {
      en: 'Verify on myScheme National Directory',
      te: 'myScheme జాతీయ డైరెక్టరీలో నిర్ధారించండి',
      hi: 'myScheme राष्ट्रीय निर्देशिका पर जांचें',
    },
    portalUrl: 'https://www.myscheme.gov.in/',
  },
  {
    id: 'health-maternal-care',
    category: 'healthcare',
    isDemonstration: true,
    title: {
      en: 'Maternal & Early Child Nutrition Support (Demo)',
      te: 'మాతా & శిశు పోషకాహార సహాయం (నమూనా)',
      hi: 'मातृ एवं शिशु पोषण सहायता (नमूना)',
    },
    department: {
      en: 'Health & Nutrition Mission (Demo Record)',
      te: 'ఆరోగ్య & పోషకాహార మిషన్ (నమూనా రికార్డు)',
      hi: 'स्वास्थ्य एवं पोषण मिशन (नमूना रिकॉर्ड)',
    },
    summary: {
      en: 'Demonstration overview of prenatal checkup reminders and nutrition support for expectant and new mothers.',
      te: 'గర్భిణీ మరియు బాలింతల ఆరోగ్య తనిఖీలు మరియు పోషకాహార సహాయం కోసం నమూనా వివరాలు.',
      hi: 'गर्भवती एवं नई माताओं की जांच और पोषण सहायता हेतु नमूना अवलोकन।',
    },
    benefitSummary: {
      en: 'Demonstration entry: phased care & institutional delivery guidance.',
      te: 'నమూనా వివరం: ప్రసవ పూర్వ & పోషకాహార సహాయ సమాచారం.',
      hi: 'नमूना विवरण: प्रसव पूर्व देखभाल एवं पोषण सहायता मार्गदर्शन।',
    },
    eligibilitySummary: {
      en: 'Women ages 18–45 · Registered at primary health center',
      te: 'మహిళలు (18–45 సం.) · ప్రాథమిక ఆరోగ్య కేంద్రంలో నమోదు',
      hi: 'महिलाएं (18–45 वर्ष) · प्राथमिक स्वास्थ्य केंद्र में पंजीकृत',
    },
    criteria: {
      minAge: 18,
      maxAge: 45,
      genderRequired: 'female',
      educationRequired: 'any',
      targetCategories: [],
      customConditions: {
        en: ['Registered at a local public health center or Anganwadi facility.'],
        te: ['స్థానిక ప్రాథమిక ఆరోగ్య కేంద్రం లేదా అంగన్‌వాడీలో నమోదై ఉండాలి.'],
        hi: ['स्थानीय प्राथमिक स्वास्थ्य केंद्र या आंगनवाड़ी केंद्र में पंजीकृत हों।'],
      },
    },
    requiredDocuments: {
      en: ['Maternal health card', 'Identity proof', 'Bank account details'],
      te: ['మాతృ ఆరోగ్య కార్డు', 'గుర్తింపు పత్రం', 'బ్యాంక్ ఖాతా వివరాలు'],
      hi: ['मातृ स्वास्थ्य कार्ड', 'पहचान प्रमाण', 'बैंक खाता विवरण'],
    },
    applicationSteps: {
      en: [
        'Register early at the nearest public clinic or Anganwadi.',
        'Check scheme details on myScheme.gov.in.',
        'Complete recommended prenatal visits to maintain records.',
      ],
      te: [
        'సమీప ప్రభుత్వ ఆరోగ్య కేంద్రం లేదా అంగన్‌వాడీలో నమోదు చేసుకోండి.',
        'myScheme.gov.in లో అధికారిక వివరాలను తనిఖీ చేయండి.',
        'సూచించిన ఆరోగ్య పరీక్షలను పూర్తి చేసి రికార్డులను భద్రపరచండి.',
      ],
      hi: [
        'निकटतम स्वास्थ्य केंद्र या आंगनवाड़ी में पंजीकरण कराएं।',
        'myScheme.gov.in पर योजना विवरण जांचें।',
        'निर्धारित जांचें पूरी कर रिकॉर्ड सुरक्षित रखें।',
      ],
    },
    portalLabel: {
      en: 'Verify on myScheme National Directory',
      te: 'myScheme జాతీయ డైరెక్టరీలో నిర్ధారించండి',
      hi: 'myScheme राष्ट्रीय निर्देशिका पर जांचें',
    },
    portalUrl: 'https://www.myscheme.gov.in/',
  },

  // ---- EMPLOYMENT (2) ----
  {
    id: 'emp-youth-apprentice',
    category: 'employment',
    isDemonstration: true,
    title: {
      en: 'Youth Apprenticeship & Placement Bridge (Demo)',
      te: 'యువజన అప్రెంటిస్‌షిప్ & ఉపాధి మార్గదర్శి (నమూనా)',
      hi: 'युवा अप्रेंटिसशिप एवं रोजगार सेतु (नमूना)',
    },
    department: {
      en: 'Labour & Employment Services (Demo Record)',
      te: 'కార్మిక & ఉపాధి సేవలు (నమూనా రికార్డు)',
      hi: 'श्रम एवं रोजगार सेवाएं (नमूना रिकॉर्ड)',
    },
    summary: {
      en: 'Sample program connecting first-time job seekers with supervised apprenticeships and industry readiness mentoring.',
      te: 'మొదటిసారి ఉద్యోగం కోరే యువతను శిక్షణ మరియు అప్రెంటిస్‌షిప్ అవకాశాలతో కలిపే నమూనా పథకం.',
      hi: 'पहली बार नौकरी खोजने वालों को प्रशिक्षित अप्रेंटिसशिप से जोड़ने हेतु नमूना कार्यक्रम।',
    },
    benefitSummary: {
      en: 'Demonstration entry: stipend-supported placement overview.',
      te: 'నమూనా వివరం: స్టైపెండ్ ఆధారిత ఉపాధి శిక్షణ వివరాలు.',
      hi: 'नमूना विवरण: वजीफा-आधारित प्रशिक्षण एवं प्लेसमेंट जानकारी।',
    },
    eligibilitySummary: {
      en: 'Ages 18–29 · High school or diploma completed · Active job seeker',
      te: 'వయస్సు 18–29 · హైస్కూల్ / డిప్లొమా పూర్తి · ఉద్యోగ అన్వేషకులు',
      hi: 'आयु 18–29 · हाई स्कूल / डिप्लोमा उत्तीर्ण · सक्रिय रोजगार इच्छुक',
    },
    criteria: {
      minAge: 18,
      maxAge: 29,
      educationRequired: 'high_school',
      genderRequired: 'any',
      targetCategories: [],
      customConditions: {
        en: ['Not currently enrolled in full-time daytime degree coursework.'],
        te: ['ప్రస్తుతం పూర్తి-సమయ డేటైమ్ డిగ్రీ కోర్సులో నమోదై లేరు.'],
        hi: ['वर्तमान में पूर्णकालिक नियमित डिग्री पाठ्यक्रम में नामांकित नहीं हैं।'],
      },
    },
    requiredDocuments: {
      en: ['Resume / CV', 'Education certificates', 'Identity proof', 'Bank details'],
      te: ['రెజ్యూమె / సీవీ', 'విద్యా సర్టిఫికేట్లు', 'గుర్తింపు పత్రం', 'బ్యాంక్ వివరాలు'],
      hi: ['बायोडाटा / CV', 'शिक्षा प्रमाण पत्र', 'पहचान प्रमाण', 'बैंक विवरण'],
    },
    applicationSteps: {
      en: [
        'Browse official employment & apprenticeship portals via india.gov.in.',
        'Create a verified candidate profile with your qualifications.',
        'Apply to matching local or remote openings.',
      ],
      te: [
        'india.gov.in ద్వారా అధికారిక ఉపాధి పోర్టల్‌లను చూడండి.',
        'మీ అర్హతలతో అభ్యర్థి ప్రొఫైల్‌ను రూపొందించండి.',
        'సరిపోయే స్థానిక లేదా రిమోట్ అవకాశాలకు దరఖాస్తు చేయండి.',
      ],
      hi: [
        'india.gov.in के माध्यम से आधिकारिक रोजगार पोर्टल देखें।',
        'अपनी योग्यताओं के साथ सत्यापित प्रोफ़ाइल बनाएं।',
        'उपयुक्त स्थानीय या रिमोट अवसरों के लिए आवेदन करें।',
      ],
    },
    portalLabel: {
      en: 'Open National Portal of India',
      te: 'భారత జాతీయ పోర్టల్ తెరవండి',
      hi: 'भारत का राष्ट्रीय पोर्टल खोलें',
    },
    portalUrl: 'https://www.india.gov.in/',
  },
  {
    id: 'emp-micro-enterprise',
    category: 'employment',
    isDemonstration: true,
    title: {
      en: 'Small Business & Artisan Micro-Credit (Demo)',
      te: 'చిన్న వ్యాపార & చేతివృత్తి రుణ సహాయం (నమూనా)',
      hi: 'लघु व्यवसाय एवं शिल्पकार सूक्ष्म ऋण (नमूना)',
    },
    department: {
      en: 'Enterprise Facilitation Desk (Demo Record)',
      te: 'వ్యాపార ప్రోత్సాహక విభాగం (నమూనా రికార్డు)',
      hi: 'उद्यम सुविधा डेस्क (नमूना रिकॉर्ड)',
    },
    summary: {
      en: 'Illustrative working-capital loan guidance for street vendors, traditional artisans, and emerging local shops.',
      te: 'వీధి వ్యాపారులు, చేతివృత్తుల వారు మరియు చిన్న దుకాణదారుల కోసం నమూనా రుణ మార్గదర్శి.',
      hi: 'रेहड़ी-पटरी विक्रेताओं, कारीगरों और छोटे दुकानदारों हेतु नमूना ऋण मार्गदर्शन।',
    },
    benefitSummary: {
      en: 'Demonstration entry: credit guarantee & low-collateral loan directory.',
      te: 'నమూనా వివరం: తక్కువ హామీ రుణాలు & క్రెడిట్ గ్యారెంటీ సమాచారం.',
      hi: 'नमूना विवरण: कम-जमानत ऋण एवं क्रेडिट गारंटी निर्देशिका।',
    },
    eligibilitySummary: {
      en: 'Ages 18–65 · Income up to ₹5,00,000 (demo) · Operating or planning a micro-business',
      te: 'వయస్సు 18–65 · ఆదాయం ₹5,00,000 వరకు (నమూనా) · చిన్న వ్యాపార ప్రణాళిక',
      hi: 'आयु 18–65 · आय ₹5,00,000 तक (नमूना) · लघु व्यवसाय संचालक या इच्छुक',
    },
    criteria: {
      minAge: 18,
      maxAge: 65,
      maxIncome: 500000,
      educationRequired: 'any',
      genderRequired: 'any',
      targetCategories: [],
      customConditions: {
        en: ['Has a simple business outline or proof of ongoing small trade/craft activity.'],
        te: ['చిన్న వ్యాపార ప్రణాళిక లేదా ప్రస్తుత వృత్తి రుజువు కలిగి ఉండాలి.'],
        hi: ['साधारण व्यवसाय योजना या चल रहे लघु व्यापार/शिल्प का प्रमाण हो।'],
      },
    },
    requiredDocuments: {
      en: ['Identity & address proof', 'Basic business summary', 'Bank statement (6 months)'],
      te: ['గుర్తింపు & చిరునామా పత్రం', 'వ్యాపార సారాంశం', '6 నెలల బ్యాంక్ స్టేట్‌మెంట్'],
      hi: ['पहचान एवं पता प्रमाण', 'व्यवसाय सारांश', '6 माह का बैंक विवरण'],
    },
    applicationSteps: {
      en: [
        'Compare micro-credit schemes listed on myScheme.',
        'Prepare a clear cost estimate for tools or inventory.',
        'Submit through an authorized participating bank or portal.',
      ],
      te: [
        'myScheme లో మైక్రో-క్రెడిట్ పథకాలను పోల్చి చూడండి.',
        'పరికరాలు లేదా సరుకు కోసం స్పష్టమైన ఖర్చు అంచనా సిద్ధం చేయండి.',
        'అధికారిక బ్యాంక్ లేదా పోర్టల్ ద్వారా దరఖాస్తు చేయండి.',
      ],
      hi: [
        'myScheme पर सूचीबद्ध सूक्ष्म-ऋण योजनाओं की तुलना करें।',
        'उपकरण या स्टॉक हेतु स्पष्ट लागत अनुमान तैयार करें।',
        'अधिकृत बैंक या पोर्टल के माध्यम से आवेदन जमा करें।',
      ],
    },
    portalLabel: {
      en: 'Verify on myScheme National Directory',
      te: 'myScheme జాతీయ డైరెక్టరీలో నిర్ధారించండి',
      hi: 'myScheme राष्ट्रीय निर्देशिका पर जांचें',
    },
    portalUrl: 'https://www.myscheme.gov.in/',
  },

  // ---- WOMEN WELFARE (2) ----
  {
    id: 'women-entrepreneur-grant',
    category: 'women_welfare',
    isDemonstration: true,
    title: {
      en: 'Women Entrepreneurship & SHG Support (Demo)',
      te: 'మహిళా పారిశ్రామికవేత్త & స్వయం సహాయక సంఘాల సహాయం (నమూనా)',
      hi: 'महिला उद्यमिता एवं स्वयं सहायता समूह सहयोग (नमूना)',
    },
    department: {
      en: 'Women & Child Welfare (Demo Record)',
      te: 'మహిళా & శిశు సంక్షేమం (నమూనా రికార్డు)',
      hi: 'महिला एवं बाल कल्याण (नमूना रिकॉर्ड)',
    },
    summary: {
      en: 'Demonstration scheme highlighting seed funding, mentoring, and market linkages for women-led businesses and self-help groups.',
      te: 'మహిళా వ్యాపారాలు మరియు స్వయం సహాయక సంఘాలకు ప్రారంభ మూలధనం, మార్గదర్శకం కోసం నమూనా పథకం.',
      hi: 'महिला नेतृत्व वाले व्यवसायों और समूहों के लिए सीड फंडिंग एवं मार्गदर्शन हेतु नमूना योजना।',
    },
    benefitSummary: {
      en: 'Demonstration entry: mentorship & enterprise grant directory.',
      te: 'నమూనా వివరం: మార్గదర్శకత్వం & వ్యాపార సహాయ డైరెక్టరీ.',
      hi: 'नमूना विवरण: मेंटरशिप एवं उद्यम अनुदान निर्देशिका।',
    },
    eligibilitySummary: {
      en: 'Women ages 18–60 · Income up to ₹4,00,000 (demo)',
      te: 'మహిళలు (18–60 సం.) · ఆదాయం ₹4,00,000 వరకు (నమూనా)',
      hi: 'महिलाएं (18–60 वर्ष) · आय ₹4,00,000 तक (नमूना)',
    },
    criteria: {
      minAge: 18,
      maxAge: 60,
      maxIncome: 400000,
      genderRequired: 'female',
      educationRequired: 'any',
      targetCategories: [],
      customConditions: {
        en: ['Leading an individual micro-enterprise or active member of a local Self-Help Group.'],
        te: ['వ్యక్తిగత చిన్న వ్యాపారం నిర్వహిస్తున్నారు లేదా స్వయం సహాయక సంఘ సభ్యురాలు.'],
        hi: ['व्यक्तिगत सूक्ष्म उद्यम चला रही हों या स्थानीय स्वयं सहायता समूह की सदस्य हों।'],
      },
    },
    requiredDocuments: {
      en: ['Applicant identity proof', 'Business plan or SHG resolution', 'Bank passbook copy'],
      te: ['దరఖాస్తుదారు గుర్తింపు పత్రం', 'వ్యాపార ప్రణాళిక లేదా SHG తీర్మానం', 'బ్యాంక్ పాస్‌బుక్ నకలు'],
      hi: ['आवेदक पहचान प्रमाण', 'व्यवसाय योजना या समूह प्रस्ताव', 'बैंक पासबुक प्रति'],
    },
    applicationSteps: {
      en: [
        'Explore women-led enterprise schemes on myScheme.',
        'Coordinate with your district livelihood mission or bank.',
        'Submit the proposal and track verification status.',
      ],
      te: [
        'myScheme లో మహిళా ఉపాధి పథకాలను పరిశీలించండి.',
        'జిల్లా జీవనోపాధి మిషన్ లేదా బ్యాంక్‌ను సంప్రదించండి.',
        'ప్రతిపాదనను సమర్పించి స్థితిని ట్రాక్ చేయండి.',
      ],
      hi: [
        'myScheme पर महिला उद्यम योजनाओं का अन्वेषण करें।',
        'अपने जिला आजीविका मिशन या बैंक से संपर्क करें।',
        'प्रस्ताव जमा करें और स्थिति ट्रैक करें।',
      ],
    },
    portalLabel: {
      en: 'Verify on myScheme National Directory',
      te: 'myScheme జాతీయ డైరెక్టరీలో నిర్ధారించండి',
      hi: 'myScheme राष्ट्रीय निर्देशिका पर जांचें',
    },
    portalUrl: 'https://www.myscheme.gov.in/',
  },
  {
    id: 'women-safe-hostel',
    category: 'women_welfare',
    isDemonstration: true,
    title: {
      en: 'Working Women Safe Residence Guide (Demo)',
      te: 'ఉద్యోగస్తులైన మహిళల సురక్షిత వసతి గైడ్ (నమూనా)',
      hi: 'कामकाजी महिला सुरक्षित आवास मार्गदर्शिका (नमूना)',
    },
    department: {
      en: 'Women Empowerment Services (Demo Record)',
      te: 'మహిళా సాధికారత సేవలు (నమూనా రికార్డు)',
      hi: 'महिला सशक्तिकरण सेवाएं (नमूना रिकॉर्ड)',
    },
    summary: {
      en: 'Sample resource pointing to affordable, safe hostel accommodation programs for working women relocating for jobs or training.',
      te: 'ఉద్యోగం లేదా శిక్షణ కోసం వేరే నగరాలకు వెళ్లే మహిళలకు సురక్షిత వసతి గృహాల నమూనా సమాచారం.',
      hi: 'नौकरी या प्रशिक्षण हेतु अन्य शहरों में कार्यरत महिलाओं के सुरक्षित हॉस्टल हेतु नमूना जानकारी।',
    },
    benefitSummary: {
      en: 'Demonstration entry: subsidized residence directory.',
      te: 'నమూనా వివరం: రాయితీ వసతి గృహాల డైరెక్టరీ.',
      hi: 'नमूना विवरण: रियायती आवास निर्देशिका।',
    },
    eligibilitySummary: {
      en: 'Women ages 18–55 · Working or enrolled in job training away from home',
      te: 'మహిళలు (18–55 సం.) · ఉద్యోగం లేదా శిక్షణలో ఉన్నవారు',
      hi: 'महिलाएं (18–55 वर्ष) · कार्यरत या प्रशिक्षण में नामांकित',
    },
    criteria: {
      minAge: 18,
      maxAge: 55,
      genderRequired: 'female',
      educationRequired: 'any',
      targetCategories: [],
      customConditions: {
        en: ['Employed or pursuing verified vocational training outside home town.'],
        te: ['స్వగ్రామం వెలుపల ఉద్యోగం లేదా వృత్తి శిక్షణలో ఉన్నారు.'],
        hi: ['गृह नगर से बाहर कार्यरत या सत्यापित व्यावसायिक प्रशिक्षण ले रही हों।'],
      },
    },
    requiredDocuments: {
      en: ['Identity proof', 'Employer or training center letter', 'Emergency contact details'],
      te: ['గుర్తింపు పత్రం', 'ఉద్యోగ లేదా శిక్షణ సంస్థ లేఖ', 'అత్యవసర సంప్రదింపు వివరాలు'],
      hi: ['पहचान प्रमाण', 'नियोक्ता या प्रशिक्षण केंद्र पत्र', 'आपातकालीन संपर्क विवरण'],
    },
    applicationSteps: {
      en: [
        'Locate approved hostels via the National Portal of India.',
        'Check vacancy availability and house guidelines.',
        'Apply with employment or enrollment verification.',
      ],
      te: [
        'భారత జాతీయ పోర్టల్‌లో ఆమోదిత వసతి గృహాలను కనుగొనండి.',
        'ఖాళీలు మరియు నిబంధనలను తనిఖీ చేయండి.',
        'ఉద్యోగ లేదా ప్రవేశ రుజువుతో దరఖాస్తు చేయండి.',
      ],
      hi: [
        'भारत के राष्ट्रीय पोर्टल पर अनुमोदित हॉस्टल खोजें।',
        'उपलब्धता और नियम जांचें।',
        'रोजगार या नामांकन प्रमाण के साथ आवेदन करें।',
      ],
    },
    portalLabel: {
      en: 'Open National Portal of India',
      te: 'భారత జాతీయ పోర్టల్ తెరవండి',
      hi: 'भारत का राष्ट्रीय पोर्टल खोलें',
    },
    portalUrl: 'https://www.india.gov.in/',
  },

  // ---- SOCIAL WELFARE (2) ----
  {
    id: 'social-senior-pension',
    category: 'social_welfare',
    isDemonstration: true,
    title: {
      en: 'Senior Citizen Monthly Pension Support (Demo)',
      te: 'సీనియర్ సిటిజన్ నెలవారీ పింఛన్ సహాయం (నమూనా)',
      hi: 'वरिष्ठ नागरिक मासिक पेंशन सहायता (नमूना)',
    },
    department: {
      en: 'Social Justice & Welfare (Demo Record)',
      te: 'సామాజిక న్యాయం & సంక్షేమం (నమూనా రికార్డు)',
      hi: 'सामाजिक न्याय एवं कल्याण (नमूना रिकॉर्ड)',
    },
    summary: {
      en: 'Illustrative monthly social security pension guide for older citizens without independent retirement income.',
      te: 'పదవీ విరమణ ఆదాయం లేని వృద్ధులకు నెలవారీ సామాజిక భద్రతా పింఛన్ నమూనా వివరాలు.',
      hi: 'स्वतंत्र सेवानिवृत्ति आय के बिना वरिष्ठ नागरिकों हेतु नमूना मासिक पेंशन जानकारी।',
    },
    benefitSummary: {
      en: 'Demonstration entry: monthly pension guidance (confirm exact amount per state on portal).',
      te: 'నమూనా వివరం: నెలవారీ పింఛన్ మార్గదర్శి (రాష్ట్ర వారీ మొత్తాలను పోర్టల్‌లో నిర్ధారించండి).',
      hi: 'नमूना विवरण: मासिक पेंशन मार्गदर्शन (राज्यवार राशि पोर्टल पर जांचें)।',
    },
    eligibilitySummary: {
      en: 'Age 60+ · Income up to ₹1,50,000 (demo)',
      te: 'వయస్సు 60+ · ఆదాయం ₹1,50,000 వరకు (నమూనా)',
      hi: 'आयु 60+ · आय ₹1,50,000 तक (नमूना)',
    },
    criteria: {
      minAge: 60,
      maxAge: 120,
      maxIncome: 150000,
      educationRequired: 'any',
      genderRequired: 'any',
      targetCategories: [],
      customConditions: {
        en: ['Not receiving another overlapping government retirement pension.'],
        te: ['మరొక ప్రభుత్వ పదవీ విరమణ పింఛన్ పొందుతుండకూడదు.'],
        hi: ['किसी अन्य समान सरकारी सेवानिवृत्ति पेंशन के लाभार्थी नहीं हैं।'],
      },
    },
    requiredDocuments: {
      en: ['Age & identity proof', 'Income / BPL declaration', 'Bank passbook', 'Passport photograph'],
      te: ['వయస్సు & గుర్తింపు పత్రం', 'ఆదాయ / బీపీఎల్ పత్రం', 'బ్యాంక్ పాస్‌బుక్', 'పాస్‌పోర్ట్ ఫోటో'],
      hi: ['आयु एवं पहचान प्रमाण', 'आय / बीपीएल घोषणा', 'बैंक पासबुक', 'पासपोर्ट फोटो'],
    },
    applicationSteps: {
      en: [
        'Check state old-age pension portals through myScheme.',
        'Submit age, residence, and bank verification documents.',
        'Keep the receipt to track approval status.',
      ],
      te: [
        'myScheme ద్వారా రాష్ట్ర వృద్ధాప్య పింఛన్ వివరాలను చూడండి.',
        'వయస్సు, నివాసం మరియు బ్యాంక్ పత్రాలను సమర్పించండి.',
        'స్థితిని ట్రాక్ చేయడానికి రశీదును భద్రపరచండి.',
      ],
      hi: [
        'myScheme के माध्यम से राज्य वृद्धावस्था पेंशन पोर्टल जांचें।',
        'आयु, निवास और बैंक सत्यापन दस्तावेज़ जमा करें।',
        'स्थिति ट्रैक करने के लिए रसीद सुरक्षित रखें।',
      ],
    },
    portalLabel: {
      en: 'Verify on myScheme National Directory',
      te: 'myScheme జాతీయ డైరెక్టరీలో నిర్ధారించండి',
      hi: 'myScheme राष्ट्रीय निर्देशिका पर जांचें',
    },
    portalUrl: 'https://www.myscheme.gov.in/',
  },
  {
    id: 'social-assistive-devices',
    category: 'social_welfare',
    isDemonstration: true,
    title: {
      en: 'Disability Assistive Device Program (Demo)',
      te: 'దివ్యాంగుల సహాయ పరికరాల పథకం (నమూనా)',
      hi: 'दिव्यांगजन सहायक उपकरण कार्यक्रम (नमूना)',
    },
    department: {
      en: 'Empowerment of Persons with Disabilities (Demo Record)',
      te: 'దివ్యాంగుల సాధికారత విభాగం (నమూనా రికార్డు)',
      hi: 'दिव्यांगजन सशक्तिकरण प्रभाग (नमूना रिकॉर्ड)',
    },
    summary: {
      en: 'Demonstration overview covering mobility aids, hearing devices, and accessibility tools for eligible citizens.',
      te: 'దివ్యాంగులకు అవసరమైన చలన, వినికిడి మరియు సహాయ పరికరాల నమూనా సమాచారం.',
      hi: 'पात्र नागरिकों को गतिशीलता और श्रवण सहायक उपकरण प्रदान करने हेतु नमूना जानकारी।',
    },
    benefitSummary: {
      en: 'Demonstration entry: assistive kit evaluation & distribution guide.',
      te: 'నమూనా వివరం: సహాయ పరికరాల అంచనా & పంపిణీ మార్గదర్శి.',
      hi: 'नमूना विवरण: सहायक उपकरण मूल्यांकन एवं वितरण मार्गदर्शिका।',
    },
    eligibilitySummary: {
      en: 'All ages · Income up to ₹3,00,000 (demo) · Valid disability certificate',
      te: 'అన్ని వయస్సుల వారు · ఆదాయం ₹3,00,000 వరకు (నమూనా) · చెల్లుబాటు అయ్యే సర్టిఫికేట్',
      hi: 'सभी आयु वर्ग · आय ₹3,00,000 तक (नमूना) · वैध दिव्यांगता प्रमाण पत्र',
    },
    criteria: {
      minAge: 0,
      maxAge: 120,
      maxIncome: 300000,
      educationRequired: 'any',
      genderRequired: 'any',
      targetCategories: [],
      customConditions: {
        en: ['Holds a valid government-issued disability assessment certificate.'],
        te: ['ప్రభుత్వం జారీ చేసిన చెల్లుబాటు అయ్యే దివ్యాంగుల ధృవీకరణ పత్రం కలిగి ఉండాలి.'],
        hi: ['सरकार द्वारा जारी वैध दिव्यांगता प्रमाण पत्र धारक हों।'],
      },
    },
    requiredDocuments: {
      en: ['Disability certificate', 'Identity proof', 'Income certificate', 'Recent photograph'],
      te: ['దివ్యాంగుల సర్టిఫికేట్', 'గుర్తింపు పత్రం', 'ఆదాయ ధృవీకరణ పత్రం', 'తాజా ఫోటో'],
      hi: ['दिव्यांगता प्रमाण पत्र', 'पहचान प्रमाण', 'आय प्रमाण पत्र', 'हाल का फोटो'],
    },
    applicationSteps: {
      en: [
        'Locate authorized assessment camps via india.gov.in.',
        'Bring medical certificates for specialist device sizing.',
        'Collect acknowledgment for scheduled delivery.',
      ],
      te: [
        'india.gov.in ద్వారా అధికారిక శిబిరాల వివరాలను కనుగొనండి.',
        'వైద్య ధృవీకరణ పత్రాలతో అసెస్‌మెంట్‌కు హాజరు కండి.',
        'పరికర పంపిణీ కోసం రశీదును పొందండి.',
      ],
      hi: [
        'india.gov.in के माध्यम से अधिकृत मूल्यांकन शिविरों का पता लगाएं।',
        'उपकरण निर्धारण हेतु चिकित्सा प्रमाण पत्र साथ लाएं।',
        'निर्धारित वितरण हेतु पावती प्राप्त करें।',
      ],
    },
    portalLabel: {
      en: 'Open National Portal of India',
      te: 'భారత జాతీయ పోర్టల్ తెరవండి',
      hi: 'भारत का राष्ट्रीय पोर्टल खोलें',
    },
    portalUrl: 'https://www.india.gov.in/',
  },

  // ---- HOUSING (2) ----
  {
    id: 'housing-home-construction',
    category: 'housing',
    isDemonstration: true,
    imagePath: '/src/assets/images/category_housing_welfare_1797954436872.jpg',
    title: {
      en: 'Affordable Home Construction Aid (Demo)',
      te: 'సరసమైన గృహ నిర్మాణ సహాయం (నమూనా)',
      hi: 'किफायती गृह निर्माण सहायता (नमूना)',
    },
    department: {
      en: 'Housing & Urban/Rural Affairs (Demo Record)',
      te: 'గృహనిర్మాణ & పట్టణ/గ్రామీణ వ్యవహారాలు (నమూనా రికార్డు)',
      hi: 'आवास एवं शहरी/ग्रामीण मामले (नमूना रिकॉर्ड)',
    },
    summary: {
      en: 'Illustrative financial assistance guide for eligible families constructing or upgrading their first permanent residence.',
      te: 'మొదటి పక్కా ఇంటిని నిర్మించుకునే అర్హత గల కుటుంబాల కోసం నమూనా ఆర్థిక సహాయ మార్గదర్శి.',
      hi: 'पहला पक्का घर बनाने या सुधारने वाले पात्र परिवारों के लिए नमूना सहायता मार्गदर्शन।',
    },
    benefitSummary: {
      en: 'Demonstration entry: milestone-based construction subsidy guide.',
      te: 'నమూనా వివరం: దశలవారీ గృహ నిర్మాణ సబ్సిడీ వివరాలు.',
      hi: 'नमूना विवरण: चरणबद्ध निर्माण सब्सिडी मार्गदर्शिका।',
    },
    eligibilitySummary: {
      en: 'Ages 21–70 · Household income up to ₹6,00,000 (demo) · No existing pucca home',
      te: 'వయస్సు 21–70 · ఆదాయం ₹6,00,000 వరకు (నమూనా) · స్వంత పక్కా ఇల్లు లేకపోవడం',
      hi: 'आयु 21–70 · आय ₹6,00,000 तक (नमूना) · पहले से पक्का घर नहीं',
    },
    criteria: {
      minAge: 21,
      maxAge: 70,
      maxIncome: 600000,
      educationRequired: 'any',
      genderRequired: 'any',
      targetCategories: [],
      customConditions: {
        en: [
          'Household does not already own a permanent (pucca) house anywhere in the country.',
          'Land title or local allotment letter is available for verification.',
        ],
        te: [
          'కుటుంబానికి దేశంలో ఎక్కడా ఇప్పటికే పక్కా ఇల్లు లేకపోవడం.',
          'పరిశీలన కోసం భూమి పట్టా లేదా కేటాయింపు పత్రం అందుబాటులో ఉండాలి.',
        ],
        hi: [
          'परिवार के पास देश में कहीं भी पहले से पक्का मकान नहीं है।',
          'सत्यापन हेतु भूमि दस्तावेज़ या आवंटन पत्र उपलब्ध हो।',
        ],
      },
    },
    requiredDocuments: {
      en: ['Identity proof', 'Income certificate', 'Land / site document', 'Bank account details', 'Non-ownership affidavit'],
      te: ['గుర్తింపు పత్రం', 'ఆదాయ ధృవీకరణ పత్రం', 'స్థలం / పట్టా పత్రం', 'బ్యాంక్ ఖాతా వివరాలు', 'స్వంత ఇల్లు లేదనే ప్రమాణ పత్రం'],
      hi: ['पहचान प्रमाण', 'आय प्रमाण पत्र', 'भूमि / प्लॉट दस्तावेज़', 'बैंक खाता विवरण', 'अस्वामित्व शपथ पत्र'],
    },
    applicationSteps: {
      en: [
        'Verify active urban or rural housing schemes on myScheme.',
        'Collect land title and household income documents.',
        'Apply via the official portal or municipal/panchayat office.',
      ],
      te: [
        'myScheme పోర్టల్‌లో పట్టణ లేదా గ్రామీణ గృహనిర్మాణ పథకాలను తనిఖీ చేయండి.',
        'స్థలం పత్రాలు మరియు ఆదాయ ధృవీకరణ పత్రాలను సేకరించండి.',
        'అధికారిక పోర్టల్ లేదా మున్సిపల్/పంచాయతీ కార్యాలయంలో దరఖాస్తు చేయండి.',
      ],
      hi: [
        'myScheme पर सक्रिय शहरी या ग्रामीण आवास योजनाएं जांचें।',
        'भूमि स्वामित्व और आय प्रमाण पत्र एकत्र करें।',
        'आधिकारिक पोर्टल या नगर/पंचायत कार्यालय में आवेदन करें।',
      ],
    },
    portalLabel: {
      en: 'Verify on myScheme National Directory',
      te: 'myScheme జాతీయ డైరెక్టరీలో నిర్ధారించండి',
      hi: 'myScheme राष्ट्रीय निर्देशिका पर जांचें',
    },
    portalUrl: 'https://www.myscheme.gov.in/',
  },
  {
    id: 'housing-urban-rental',
    category: 'housing',
    isDemonstration: true,
    title: {
      en: 'Urban Migrant Rental Housing Guide (Demo)',
      te: 'పట్టణ వలస కార్మికుల అద్దె గృహ గైడ్ (నమూనా)',
      hi: 'शहरी प्रवासी किराया आवास मार्गदर्शिका (नमूना)',
    },
    department: {
      en: 'Urban Housing Mission (Demo Record)',
      te: 'పట్టణ గృహనిర్మాణ మిషన్ (నమూనా రికార్డు)',
      hi: 'शहरी आवास मिशन (नमूना रिकॉर्ड)',
    },
    summary: {
      en: 'Sample guide to affordable public rental complexes situated near industrial and transit hubs for migrant workers.',
      te: 'వలస కార్మికులకు పని ప్రదేశాలకు దగ్గరలో సరసమైన అద్దె గృహాల నమూనా సమాచారం.',
      hi: 'प्रवासी श्रमिकों के लिए कार्यस्थलों के पास किफायती किराये के आवास हेतु नमूना जानकारी।',
    },
    benefitSummary: {
      en: 'Demonstration entry: affordable rental unit eligibility overview.',
      te: 'నమూనా వివరం: తక్కువ అద్దె గృహాల అర్హత వివరాలు.',
      hi: 'नमूना विवरण: किफायती किराया इकाई पात्रता अवलोकन।',
    },
    eligibilitySummary: {
      en: 'Ages 18–65 · Income up to ₹3,50,000 (demo) · Urban worker or student',
      te: 'వయస్సు 18–65 · ఆదాయం ₹3,50,000 వరకు (నమూనా) · పట్టణ కార్మికుడు లేదా విద్యార్థి',
      hi: 'आयु 18–65 · आय ₹3,50,000 तक (नमूना) · शहरी श्रमिक या छात्र',
    },
    criteria: {
      minAge: 18,
      maxAge: 65,
      maxIncome: 350000,
      educationRequired: 'any',
      genderRequired: 'any',
      targetCategories: [],
      customConditions: {
        en: ['Working or studying in an urban municipal area away from permanent residence.'],
        te: ['శాశ్వత నివాసానికి దూరంగా పట్టణ ప్రాంతంలో పని లేదా చదువుకుంటున్నారు.'],
        hi: ['स्थायी निवास से दूर शहरी क्षेत्र में कार्यरत या अध्ययनरत हैं।'],
      },
    },
    requiredDocuments: {
      en: ['Identity proof', 'Work or college proof', 'Basic income declaration'],
      te: ['గుర్తింపు పత్రం', 'ఉద్యోగ లేదా కళాశాల రుజువు', 'ఆదాయ ప్రకటన'],
      hi: ['पहचान प्रमाण', 'कार्य या कॉलेज प्रमाण', 'आय घोषणा'],
    },
    applicationSteps: {
      en: [
        'Check municipal rental housing listings on india.gov.in.',
        'Submit identity and employment proof to the local housing operator.',
        'Sign the standard rental agreement once allotted.',
      ],
      te: [
        'india.gov.in లో మున్సిపల్ అద్దె గృహ వివరాలను చూడండి.',
        'స్థానిక గృహ నిర్వాహకులకు గుర్తింపు & ఉద్యోగ రుజువును సమర్పించండి.',
        'కేటాయింపు తర్వాత ప్రామాణిక అద్దె ఒప్పందంపై సంతకం చేయండి.',
      ],
      hi: [
        'india.gov.in पर नगर किराया आवास सूची जांचें।',
        'स्थानीय आवास संचालक को पहचान और रोजगार प्रमाण दें।',
        'आवंटन होने पर मानक किराया समझौते पर हस्ताक्षर करें।',
      ],
    },
    portalLabel: {
      en: 'Open National Portal of India',
      te: 'భారత జాతీయ పోర్టల్ తెరవండి',
      hi: 'भारत का राष्ट्रीय पोर्टल खोलें',
    },
    portalUrl: 'https://www.india.gov.in/',
  },
];
