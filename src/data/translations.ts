import type { ApplicationStatus, EligibilityStatus, Language, SchemeCategory } from '../types';

export interface TranslationStrings {
  brand: string;
  tagline: string;
  nav: {
    overview: string;
    schemes: string;
    assistant: string;
    applications: string;
    profile: string;
  };
  auth: {
    signIn: string;
    register: string;
    logout: string;
    welcomeTitle: string;
    welcomeSubtitle: string;
    continueGoogle: string;
    orEmail: string;
    fullName: string;
    email: string;
    password: string;
    createAccount: string;
    signingIn: string;
    emailNotEnabledHint: string;
    verifyEmailBanner: string;
    resendVerification: string;
    verificationSent: string;
    guestNote: string;
    close: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchButton: string;
    askAiButton: string;
    demoBanner: string;
  };
  dashboard: {
    totalSchemes: string;
    savedSchemes: string;
    totalApplications: string;
    approvedCount: string;
    statusOverview: string;
    statusSubtitle: string;
    featuredTitle: string;
    viewAll: string;
    recentApps: string;
    noAppsYet: string;
    noAppsHint: string;
    exploreCta: string;
    signInToSave: string;
  };
  categories: Record<'all' | SchemeCategory, string>;
  eligibility: Record<EligibilityStatus, string>;
  appStatus: Record<ApplicationStatus, string>;
  schemesPage: {
    title: string;
    subtitle: string;
    aiSearchBadge: string;
    aiSearchButton: string;
    aiSearching: string;
    clearSearch: string;
    allCategories: string;
    noResults: string;
    demoRecord: string;
    checkEligibility: string;
    saveScheme: string;
    saved: string;
    startApplication: string;
    viewDetails: string;
    resultsCount: string;
  };
  checker: {
    title: string;
    disclaimer: string;
    age: string;
    annualIncome: string;
    education: string;
    category: string;
    gender: string;
    occupation: string;
    additionalChecks: string;
    useProfile: string;
    evaluate: string;
    resultHeading: string;
    metTitle: string;
    unmetTitle: string;
    pendingTitle: string;
    officialPortal: string;
    openPortal: string;
    portalHint: string;
    portalBlockedHint: string;
    documentsTitle: string;
    stepsTitle: string;
    trackApplication: string;
    saveToBookmarks: string;
    close: string;
    selectOption: string;
    eduOptions: Record<string, string>;
    genderOptions: Record<string, string>;
    catOptions: Record<string, string>;
    occOptions: Record<string, string>;
  };
  assistant: {
    title: string;
    subtitle: string;
    placeholder: string;
    send: string;
    thinking: string;
    voiceStart: string;
    voiceStop: string;
    voiceListening: string;
    voiceUnsupported: string;
    recommendedSchemes: string;
    quickPromptsTitle: string;
    quickPrompts: string[];
    greeting: string;
    clearChat: string;
    disclaimer: string;
    retryHint: string;
  };
  applications: {
    title: string;
    subtitle: string;
    tabApplications: string;
    tabSaved: string;
    emptyApps: string;
    emptySaved: string;
    statusLabel: string;
    referenceLabel: string;
    referencePlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    saveChanges: string;
    saving: string;
    savedToast: string;
    remove: string;
    openScheme: string;
    signInRequiredTitle: string;
    signInRequiredBody: string;
  };
  profile: {
    title: string;
    subtitle: string;
    accountInfo: string;
    eligibilityProfile: string;
    eligibilityProfileHint: string;
    displayName: string;
    state: string;
    preferredLang: string;
    saveProfile: string;
    saving: string;
    savedSuccess: string;
    deployTitle: string;
    deploySteps: string[];
  };
  footer: {
    disclaimer: string;
    portalRef: string;
    copyright: string;
  };
  common: {
    loading: string;
    error: string;
    cancel: string;
    demoTag: string;
    inr: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationStrings> = {
  en: {
    brand: 'GOVCONNECT AI',
    tagline: 'AI Opportunity Navigator',
    nav: {
      overview: 'Dashboard',
      schemes: 'Schemes',
      assistant: 'AI Assistant',
      applications: 'Applications',
      profile: 'Profile',
    },
    auth: {
      signIn: 'Sign In',
      register: 'Register',
      logout: 'Sign Out',
      welcomeTitle: 'Access your citizen workspace',
      welcomeSubtitle:
        'Sign in to save schemes, store eligibility preferences, and track application statuses securely in Firestore.',
      continueGoogle: 'Continue with Google',
      orEmail: 'or use email and password',
      fullName: 'Full name',
      email: 'Email address',
      password: 'Password',
      createAccount: 'Create Account',
      signingIn: 'Signing in…',
      emailNotEnabledHint:
        'Email/Password sign-in is not yet enabled in Firebase Console. Enable it under Authentication > Sign-in method, or use Continue with Google.',
      verifyEmailBanner:
        'Please verify your email address before saving profile or application updates.',
      resendVerification: 'Resend verification link',
      verificationSent: 'Verification email sent. Check your inbox.',
      guestNote: 'You can browse all schemes, run eligibility checks, and chat with the AI assistant before signing in.',
      close: 'Close',
    },
    hero: {
      kicker: 'Multilingual civic navigation · Demonstration catalog',
      title: 'Navigate government schemes with clarity and confidence',
      subtitle:
        'Discover welfare programs across education, agriculture, healthcare, employment, women welfare, social welfare, and housing in English, Telugu, or Hindi.',
      searchPlaceholder: 'Describe what support you need, e.g., “college scholarship for low-income family”',
      searchButton: 'Find Schemes',
      askAiButton: 'Ask AI Assistant',
      demoBanner:
        'Demonstration data: Sample scheme records are provided for hackathon demonstration. Always confirm official eligibility rules and application links on the authorized government portal.',
    },
    dashboard: {
      totalSchemes: 'Available schemes',
      savedSchemes: 'Saved schemes',
      totalApplications: 'My applications',
      approvedCount: 'Approved',
      statusOverview: 'Application status overview',
      statusSubtitle: 'Live breakdown of your tracked application records.',
      featuredTitle: 'Featured scheme categories',
      viewAll: 'Browse all schemes',
      recentApps: 'Recent applications',
      noAppsYet: 'No applications tracked yet',
      noAppsHint: 'Check your eligibility on any scheme and add it to your tracker to monitor progress.',
      exploreCta: 'Explore schemes',
      signInToSave: 'Sign in to sync saved schemes and application progress across devices.',
    },
    categories: {
      all: 'All Categories',
      education: 'Education',
      agriculture: 'Agriculture',
      healthcare: 'Healthcare',
      employment: 'Employment',
      women_welfare: 'Women Welfare',
      social_welfare: 'Social Welfare',
      housing: 'Housing',
    },
    eligibility: {
      eligible: 'Eligible (Self-Check)',
      potentially_eligible: 'Potentially Eligible',
      not_eligible: 'Not Eligible (Self-Check)',
      unchecked: 'Not Checked',
    },
    appStatus: {
      not_started: 'Not Started',
      applied: 'Applied',
      under_review: 'Under Review',
      approved: 'Approved',
      rejected: 'Rejected',
    },
    schemesPage: {
      title: 'Government Scheme Directory',
      subtitle: 'Filter by category or search in plain language. Every record clearly indicates demonstration status.',
      aiSearchBadge: 'AI Match',
      aiSearchButton: 'Smart Search',
      aiSearching: 'Matching…',
      clearSearch: 'Clear',
      allCategories: 'All',
      noResults: 'No demonstration schemes matched your current filter.',
      demoRecord: 'Demonstration record',
      checkEligibility: 'Check Eligibility',
      saveScheme: 'Save',
      saved: 'Saved',
      startApplication: 'Track Application',
      viewDetails: 'Details & Criteria',
      resultsCount: 'schemes shown',
    },
    checker: {
      title: 'Interactive Eligibility Checker',
      disclaimer:
        'Preliminary self-check only: GOVCONNECT AI never issues official eligibility confirmation. Final approval rests solely with the authorized government department.',
      age: 'Age (years)',
      annualIncome: 'Annual household income (₹)',
      education: 'Highest education level',
      category: 'Social category',
      gender: 'Gender',
      occupation: 'Primary occupation',
      additionalChecks: 'Additional conditions checklist',
      useProfile: 'Fill from profile',
      evaluate: 'Check Result',
      resultHeading: 'Preliminary assessment',
      metTitle: 'Criteria appearing met',
      unmetTitle: 'Criteria not met',
      pendingTitle: 'Still needs confirmation',
      officialPortal: 'National Citizen Portal Directory',
      openPortal: 'Open Official Portal',
      portalHint:
        'Your self-check indicates you meet or may meet the listed criteria. Verify official scheme guidelines and apply directly via the official government gateway below.',
      portalBlockedHint:
        'Based on your current answers, one or more listed conditions are not met. Review the details above or explore alternative schemes before applying.',
      documentsTitle: 'Required documents (typical)',
      stepsTitle: 'Application steps',
      trackApplication: 'Add to My Applications',
      saveToBookmarks: 'Save Scheme',
      close: 'Close',
      selectOption: 'Select…',
      eduOptions: {
        none: 'No formal schooling',
        school: 'Primary / Middle school',
        high_school: 'High school (10th / 12th)',
        undergraduate: 'Undergraduate / Diploma',
        graduate: 'Graduate or above',
      },
      genderOptions: {
        female: 'Female',
        male: 'Male',
        other: 'Other / Prefer not to say',
      },
      catOptions: {
        General: 'General',
        EWS: 'EWS',
        OBC: 'OBC',
        SC: 'SC',
        ST: 'ST',
      },
      occOptions: {
        student: 'Student',
        farmer: 'Farmer / Agricultural Worker',
        entrepreneur: 'Self-Employed / Entrepreneur',
        worker: 'Salaried / Informal Worker',
        senior: 'Senior Citizen / Retired',
        homemaker: 'Homemaker',
        unemployed: 'Job Seeker',
      },
    },
    assistant: {
      title: 'AI Opportunity Assistant',
      subtitle: 'Ask questions by typing or speaking in English, Telugu, or Hindi. Powered by server-side Gemini API.',
      placeholder: 'Ask about scholarships, farming subsidies, health cover, or housing…',
      send: 'Send',
      thinking: 'Analyzing catalog…',
      voiceStart: 'Speak question',
      voiceStop: 'Stop listening',
      voiceListening: 'Listening… speak clearly',
      voiceUnsupported: 'Voice input is not supported in this browser. Please type your question.',
      recommendedSchemes: 'Matching demonstration schemes',
      quickPromptsTitle: 'Try asking',
      quickPrompts: [
        'I am a student from a low-income family looking for a college scholarship.',
        'What support is available for small farmers to improve irrigation?',
        'Are there schemes for women entrepreneurs starting a small business?',
        'Housing assistance for first-time home builders.',
      ],
      greeting:
        'Hello! I am GOVCONNECT AI. Tell me about your household, occupation, or goal and I will help identify relevant schemes from our demonstration directory and explain what documents to prepare.',
      clearChat: 'Clear chat',
      disclaimer:
        'AI responses provide preliminary navigation using demonstration records and do not confirm official eligibility.',
      retryHint: 'Please try again in a moment.',
    },
    applications: {
      title: 'My Applications & Saved Schemes',
      subtitle: 'Record portal reference numbers, add notes, and update your application status persistently in Firestore.',
      tabApplications: 'Tracked Applications',
      tabSaved: 'Saved Schemes',
      emptyApps: 'You have not started tracking any applications yet.',
      emptySaved: 'You have not bookmarked any schemes yet.',
      statusLabel: 'Application status',
      referenceLabel: 'Portal reference number',
      referencePlaceholder: 'Optional ID after applying',
      notesLabel: 'Document & follow-up notes',
      notesPlaceholder: 'Track pending certificates, deadlines, or office visits…',
      saveChanges: 'Update Record',
      saving: 'Saving…',
      savedToast: 'Application updated.',
      remove: 'Remove',
      openScheme: 'Eligibility & Portal',
      signInRequiredTitle: 'Sign in to access My Applications',
      signInRequiredBody:
        'Your saved schemes and application history are stored privately under your authenticated account in Firebase Firestore.',
    },
    profile: {
      title: 'Citizen Profile & Deployment Guide',
      subtitle: 'Save optional eligibility details once to pre-fill interactive checks and improve AI recommendations.',
      accountInfo: 'Account summary',
      eligibilityProfile: 'Saved eligibility details',
      eligibilityProfileHint: 'Stored privately in your Firestore user document and never shared publicly.',
      displayName: 'Display name',
      state: 'State / Union Territory',
      preferredLang: 'Preferred language',
      saveProfile: 'Save Profile',
      saving: 'Saving…',
      savedSuccess: 'Profile saved to Firestore.',
      deployTitle: 'Deployment checklist',
      deploySteps: [
        'Verify GEMINI_API_KEY is configured as a server-side secret in your hosting environment (Settings > Secrets).',
        'Enable Email/Password in Firebase Authentication Console if you want password registration alongside Google Sign-In.',
        'Review and deploy firestore.rules before sharing broadly.',
        'Build with npm run build and launch the full-stack server with npm start (port 3000).',
      ],
    },
    footer: {
      disclaimer:
        'GOVCONNECT AI displays demonstration records for hackathon navigation. Verify official scheme rules and applications on authorized government portals.',
      portalRef: 'National Portal of India',
      copyright: 'GOVCONNECT AI · AI Opportunity Navigator',
    },
    common: {
      loading: 'Loading…',
      error: 'Something went wrong',
      cancel: 'Cancel',
      demoTag: 'Demo Data',
      inr: '₹',
    },
  },
  te: {
    brand: 'GOVCONNECT AI',
    tagline: 'ఏఐ అవకాశాల మార్గదర్శి',
    nav: {
      overview: 'డాష్‌బోర్డ్',
      schemes: 'పథకాలు',
      assistant: 'ఏఐ సహాయకుడు',
      applications: 'దరఖాస్తులు',
      profile: 'ప్రొఫైల్',
    },
    auth: {
      signIn: 'సైన్ ఇన్',
      register: 'నమోదు చేసుకోండి',
      logout: 'సైన్ అవుట్',
      welcomeTitle: 'మీ పౌర ఖాతాలోకి ప్రవేశించండి',
      welcomeSubtitle:
        'పథకాలను సేవ్ చేయడానికి, అర్హత వివరాలను భద్రపరచడానికి మరియు దరఖాస్తుల స్థితిని ట్రాక్ చేయడానికి సైన్ ఇన్ చేయండి.',
      continueGoogle: 'Google తో కొనసాగండి',
      orEmail: 'లేదా ఇమెయిల్ మరియు పాస్‌వర్డ్ ఉపయోగించండి',
      fullName: 'పూర్తి పేరు',
      email: 'ఇమెయిల్ చిరునామా',
      password: 'పాస్‌వర్డ్',
      createAccount: 'ఖాతా సృష్టించండి',
      signingIn: 'సైన్ ఇన్ అవుతోంది…',
      emailNotEnabledHint:
        'Firebase Console లో ఇమెయిల్/పాస్‌వర్డ్ సైన్-ఇన్ ఇంకా ప్రారంభించబడలేదు. దయచేసి Authentication > Sign-in method లో ప్రారంభించండి లేదా Google తో కొనసాగండి.',
      verifyEmailBanner:
        'ప్రొఫైల్ లేదా దరఖాస్తు వివరాలు సేవ్ చేసే ముందు మీ ఇమెయిల్ చిరునామాను ధృవీకరించండి.',
      resendVerification: 'ధృవీకరణ లింక్ మళ్లీ పంపండి',
      verificationSent: 'ధృవీకరణ ఇమెయిల్ పంపబడింది. మీ ఇన్‌బాక్స్ తనిఖీ చేయండి.',
      guestNote: 'సైన్ ఇన్ చేయకుండానే పథకాలను చూడవచ్చు, అర్హత తనిఖీ చేయవచ్చు మరియు ఏఐ సహాయకుడితో మాట్లాడవచ్చు.',
      close: 'మూసివేయి',
    },
    hero: {
      kicker: 'బహుభాషా ప్రభుత్వ సేవల మార్గదర్శి · నమూనా డేటా',
      title: 'ప్రభుత్వ పథకాలను సులభంగా మరియు స్పష్టంగా తెలుసుకోండి',
      subtitle:
        'విద్య, వ్యవసాయం, ఆరోగ్యం, ఉపాధి, మహిళా సంక్షేమం, సామాజిక సంక్షేమం మరియు గృహనిర్మాణ పథకాలను తెలుగు, ఇంగ్లీష్ లేదా హిందీలో కనుగొనండి.',
      searchPlaceholder: 'మీకు కావాల్సిన సహాయాన్ని వ్రాయండి, ఉదా: “తక్కువ ఆదాయ విద్యార్థి స్కాలర్‌షిప్”',
      searchButton: 'పథకాలను కనుగొనండి',
      askAiButton: 'ఏఐ సహాయకుడిని అడగండి',
      demoBanner:
        'నమూనా డేటా: ఈ పథకాల వివరాలు హ్యాకథాన్ ప్రదర్శన కోసం మాత్రమే. దరఖాస్తు చేసే ముందు అధికారిక ప్రభుత్వ పోర్టల్‌లో నియమాలు మరియు అర్హతను తప్పనిసరిగా నిర్ధారించుకోండి.',
    },
    dashboard: {
      totalSchemes: 'అందుబాటులో ఉన్న పథకాలు',
      savedSchemes: 'సేవ్ చేసిన పథకాలు',
      totalApplications: 'నా దరఖాస్తులు',
      approvedCount: 'ఆమోదించబడినవి',
      statusOverview: 'దరఖాస్తు స్థితి అవలోకనం',
      statusSubtitle: 'మీ ట్రాక్ చేసిన దరఖాస్తుల ప్రస్తుత వివరాలు.',
      featuredTitle: 'ప్రధాన పథకాల విభాగాలు',
      viewAll: 'అన్ని పథకాలను చూడండి',
      recentApps: 'ఇటీవలి దరఖాస్తులు',
      noAppsYet: 'ఇంకా దరఖాస్తులు ట్రాక్ చేయలేదు',
      noAppsHint: 'ఏదైనా పథకం అర్హతను తనిఖీ చేసి మీ జాబితాలో చేర్చండి.',
      exploreCta: 'పథకాలను చూడండి',
      signInToSave: 'మీ సేవ్ చేసిన పథకాలు మరియు దరఖాస్తులను భద్రపరచడానికి సైన్ ఇన్ చేయండి.',
    },
    categories: {
      all: 'అన్ని విభాగాలు',
      education: 'విద్య',
      agriculture: 'వ్యవసాయం',
      healthcare: 'ఆరోగ్యం',
      employment: 'ఉపాధి',
      women_welfare: 'మహిళా సంక్షేమం',
      social_welfare: 'సామాజిక సంక్షేమం',
      housing: 'గృహనిర్మాణం',
    },
    eligibility: {
      eligible: 'అర్హత కనిపిస్తోంది (స్వీయ-తనిఖీ)',
      potentially_eligible: 'అర్హత ఉండవచ్చు',
      not_eligible: 'అర్హత లేదు (స్వీయ-తనిఖీ)',
      unchecked: 'తనిఖీ చేయలేదు',
    },
    appStatus: {
      not_started: 'ప్రారంభించలేదు',
      applied: 'దరఖాస్తు చేశారు',
      under_review: 'పరిశీలనలో ఉంది',
      approved: 'ఆమోదించబడింది',
      rejected: 'తిరస్కరించబడింది',
    },
    schemesPage: {
      title: 'ప్రభుత్వ పథకాల డైరెక్టరీ',
      subtitle: 'విభాగం వారీగా ఫిల్టర్ చేయండి లేదా సాధారణ భాషలో శోధించండి.',
      aiSearchBadge: 'ఏఐ సరిపోలిక',
      aiSearchButton: 'స్మార్ట్ శోధన',
      aiSearching: 'శోధిస్తోంది…',
      clearSearch: 'క్లియర్',
      allCategories: 'అన్నీ',
      noResults: 'మీ ఫిల్టర్‌కు సరిపోయే పథకాలు కనుగొనబడలేదు.',
      demoRecord: 'నమూనా రికార్డు',
      checkEligibility: 'అర్హత తనిఖీ చేయండి',
      saveScheme: 'సేవ్ చేయి',
      saved: 'సేవ్ చేయబడింది',
      startApplication: 'దరఖాస్తు ట్రాక్ చేయి',
      viewDetails: 'వివరాలు & నియమాలు',
      resultsCount: 'పథకాలు చూపబడుతున్నాయి',
    },
    checker: {
      title: 'ఇంటరాక్టివ్ అర్హత తనిఖీ',
      disclaimer:
        'ఇది ప్రాథమిక స్వీయ-తనిఖీ మాత్రమే: GOVCONNECT AI అధికారిక అర్హత ధృవీకరణ ఇవ్వదు. తుది నిర్ణయం సంబంధిత ప్రభుత్వ శాఖదే.',
      age: 'వయస్సు (సంవత్సరాలు)',
      annualIncome: 'వార్షిక కుటుంబ ఆదాయం (₹)',
      education: 'అత్యధిక విద్యా స్థాయి',
      category: 'సామాజిక వర్గం',
      gender: 'లింగం',
      occupation: 'ప్రధాన వృత్తి',
      additionalChecks: 'అదనపు షరతుల చెక్‌లిస్ట్',
      useProfile: 'ప్రొఫైల్ నుండి నింపు',
      evaluate: 'ఫలితం చూడండి',
      resultHeading: 'ప్రాథమిక అంచనా',
      metTitle: 'సరిపోతున్న షరతులు',
      unmetTitle: 'సరిపోని షరతులు',
      pendingTitle: 'ఇంకా నిర్ధారించాల్సినవి',
      officialPortal: 'జాతీయ పౌర పోర్టల్ డైరెక్టరీ',
      openPortal: 'అధికారిక పోర్టల్ తెరవండి',
      portalHint:
        'మీ సమాధానాల ప్రకారం నమోదు చేసిన షరతులు సరిపోతున్నాయి. దరఖాస్తు చేసే ముందు దిగువ అధికారిక ప్రభుత్వ పోర్టల్‌లో వివరాలు నిర్ధారించుకోండి.',
      portalBlockedHint:
        'ప్రస్తుత సమాధానాల ప్రకారం కొన్ని షరతులు సరిపోవడం లేదు. దరఖాస్తు చేసే ముందు వివరాలు సమీక్షించండి లేదా ఇతర పథకాలను చూడండి.',
      documentsTitle: 'అవసరమైన పత్రాలు',
      stepsTitle: 'దరఖాస్తు దశలు',
      trackApplication: 'నా దరఖాస్తులలో చేర్చు',
      saveToBookmarks: 'పథకం సేవ్ చేయి',
      close: 'మూసివేయి',
      selectOption: 'ఎంచుకోండి…',
      eduOptions: {
        none: 'అధికారిక విద్య లేదు',
        school: 'ప్రాథమిక / మాధ్యమిక పాఠశాల',
        high_school: 'హైస్కూల్ (10వ / ఇంటర్)',
        undergraduate: 'డిగ్రీ / డిప్లొమా',
        graduate: 'గ్రాడ్యుయేట్ లేదా ఆపై',
      },
      genderOptions: {
        female: 'మహిళ',
        male: 'పురుషుడు',
        other: 'ఇతరులు / తెలియజేయకూడదు',
      },
      catOptions: {
        General: 'జనరల్',
        EWS: 'EWS',
        OBC: 'OBC',
        SC: 'SC',
        ST: 'ST',
      },
      occOptions: {
        student: 'విద్యార్థి',
        farmer: 'రైతు / వ్యవసాయ కార్మికుడు',
        entrepreneur: 'స్వయం ఉపాధి / వ్యాపారవేత్త',
        worker: 'ఉద్యోగి / కార్మికుడు',
        senior: 'సీనియర్ సిటిజన్ / విశ్రాంత',
        homemaker: 'గృహిణి',
        unemployed: 'ఉద్యోగ అన్వేషకుడు',
      },
    },
    assistant: {
      title: 'ఏఐ అవకాశాల సహాయకుడు',
      subtitle: 'తెలుగు, ఇంగ్లీష్ లేదా హిందీలో టైప్ చేసి లేదా మాట్లాడి అడగండి.',
      placeholder: 'స్కాలర్‌షిప్‌లు, రైతు సహాయం, ఆరోగ్య బీమా లేదా గృహనిర్మాణం గురించి అడగండి…',
      send: 'పంపండి',
      thinking: 'పథకాలను పరిశీలిస్తోంది…',
      voiceStart: 'మాట్లాడి అడగండి',
      voiceStop: 'ఆపండి',
      voiceListening: 'వింటోంది… స్పష్టంగా మాట్లాడండి',
      voiceUnsupported: 'ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ అందుబాటులో లేదు. దయచేసి టైప్ చేయండి.',
      recommendedSchemes: 'సరిపోయే నమూనా పథకాలు',
      quickPromptsTitle: 'ఇవి అడిగి చూడండి',
      quickPrompts: [
        'నేను తక్కువ ఆదాయ కుటుంబం నుండి వచ్చిన విద్యార్థిని. కాలేజ్ స్కాలర్‌షిప్ పథకాలు చెప్పండి.',
        'చిన్న రైతులకు నీటిపారుదల సబ్సిడీ పథకాలు ఉన్నాయా?',
        'చిన్న వ్యాపారం ప్రారంభించే మహిళలకు ఏ పథకాలు అందుబాటులో ఉన్నాయి?',
        'మొదటిసారి ఇల్లు నిర్మించుకునే వారికి గృహనిర్మాణ సహాయం గురించి చెప్పండి.',
      ],
      greeting:
        'నమస్కారం! నేను GOVCONNECT AI. మీ వృత్తి, ఆదాయం లేదా అవసరాన్ని తెలియజేయండి; మా నమూనా జాబితాలోని సరిపోయే పథకాలు మరియు అవసరమైన పత్రాల వివరాలను అందిస్తాను.',
      clearChat: 'చాట్ క్లియర్ చేయండి',
      disclaimer: 'ఏఐ సమాధానాలు నమూనా డేటాపై ఆధారపడిన ప్రాథమిక మార్గదర్శకం మాత్రమే.',
      retryHint: 'దయచేసి కొద్దిసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.',
    },
    applications: {
      title: 'నా దరఖాస్తులు & సేవ్ చేసిన పథకాలు',
      subtitle: 'రిఫరెన్స్ నంబర్, నోట్స్ మరియు దరఖాస్తు స్థితిని Firestore లో సురక్షితంగా భద్రపరచండి.',
      tabApplications: 'ట్రాక్ చేస్తున్న దరఖాస్తులు',
      tabSaved: 'సేవ్ చేసిన పథకాలు',
      emptyApps: 'మీరు ఇంకా ఏ దరఖాస్తులను ట్రాక్ చేయడం ప్రారంభించలేదు.',
      emptySaved: 'మీరు ఇంకా ఏ పథకాలను సేవ్ చేయలేదు.',
      statusLabel: 'దరఖాస్తు స్థితి',
      referenceLabel: 'పోర్టల్ రిఫరెన్స్ నంబర్',
      referencePlaceholder: 'దరఖాస్తు చేసిన తర్వాత వచ్చే ఐడి',
      notesLabel: 'పత్రాలు & ఫాలో-అప్ నోట్స్',
      notesPlaceholder: 'అవసరమైన సర్టిఫికేట్లు లేదా గడువు తేదీలను ఇక్కడ వ్రాయండి…',
      saveChanges: 'అప్‌డేట్ చేయండి',
      saving: 'సేవ్ అవుతోంది…',
      savedToast: 'దరఖాస్తు వివరాలు అప్‌డేట్ అయ్యాయి.',
      remove: 'తొలగించు',
      openScheme: 'అర్హత & పోర్టల్',
      signInRequiredTitle: 'మీ దరఖాస్తులను చూడటానికి సైన్ ఇన్ చేయండి',
      signInRequiredBody: 'మీ సేవ్ చేసిన పథకాలు మరియు దరఖాస్తు చరిత్ర మీ ఖాతాలో ప్రైవేట్‌గా నిల్వ చేయబడతాయి.',
    },
    profile: {
      title: 'పౌర ప్రొఫైల్ & డిప్లాయ్‌మెంట్ గైడ్',
      subtitle: 'మీ అర్హత వివరాలను ఒక్కసారి సేవ్ చేస్తే తనిఖీలలో స్వయంచాలకంగా నింపబడతాయి.',
      accountInfo: 'ఖాతా వివరాలు',
      eligibilityProfile: 'సేవ్ చేసిన అర్హత వివరాలు',
      eligibilityProfileHint: 'ఇది మీ Firestore ఖాతాలో ప్రైవేట్‌గా నిల్వ చేయబడుతుంది.',
      displayName: 'ప్రదర్శన పేరు',
      state: 'రాష్ట్రం / కేంద్రపాలిత ప్రాంతం',
      preferredLang: 'ప్రాధాన్య భాష',
      saveProfile: 'ప్రొఫైల్ సేవ్ చేయండి',
      saving: 'సేవ్ అవుతోంది…',
      savedSuccess: 'ప్రొఫైల్ Firestore లో సేవ్ చేయబడింది.',
      deployTitle: 'డిప్లాయ్‌మెంట్ సూచనలు',
      deploySteps: [
        'హోస్టింగ్ ఎన్విరాన్‌మెంట్‌లో GEMINI_API_KEY సర్వర్ సీక్రెట్‌గా ఉందో లేదో నిర్ధారించండి.',
        'ఇమెయిల్/పాస్‌వర్డ్ లాగిన్ కావాలంటే Firebase Console లో దానిని ప్రారంభించండి.',
        'విస్తృతంగా పంచుకునే ముందు firestore.rules ను సమీక్షించి డిప్లాయ్ చేయండి.',
        'npm run build చేసి npm start తో సర్వర్‌ను ప్రారంభించండి.',
      ],
    },
    footer: {
      disclaimer:
        'GOVCONNECT AI హ్యాకథాన్ ప్రదర్శన కోసం నమూనా రికార్డులను చూపిస్తుంది. అధికారిక నియమాలను ప్రభుత్వ పోర్టల్స్‌లో ధృవీకరించండి.',
      portalRef: 'భారత జాతీయ పోర్టల్',
      copyright: 'GOVCONNECT AI · ఏఐ అవకాశాల మార్గదర్శి',
    },
    common: {
      loading: 'లోడ్ అవుతోంది…',
      error: 'ఏదో లోపం జరిగింది',
      cancel: 'రద్దు చేయండి',
      demoTag: 'నమూనా డేటా',
      inr: '₹',
    },
  },
  hi: {
    brand: 'GOVCONNECT AI',
    tagline: 'एआई अवसर मार्गदर्शक',
    nav: {
      overview: 'डैशबोर्ड',
      schemes: 'योजनाएं',
      assistant: 'एआई सहायक',
      applications: 'आवेदन',
      profile: 'प्रोफ़ाइल',
    },
    auth: {
      signIn: 'साइन इन',
      register: 'पंजीकरण करें',
      logout: 'साइन आउट',
      welcomeTitle: 'अपने नागरिक कार्यक्षेत्र में प्रवेश करें',
      welcomeSubtitle:
        'योजनाओं को सहेजने, पात्रता विवरण सुरक्षित रखने और आवेदनों की स्थिति ट्रैक करने के लिए साइन इन करें।',
      continueGoogle: 'Google के साथ जारी रखें',
      orEmail: 'या ईमेल और पासवर्ड का उपयोग करें',
      fullName: 'पूरा नाम',
      email: 'ईमेल पता',
      password: 'पासवर्ड',
      createAccount: 'खाता बनाएं',
      signingIn: 'साइन इन हो रहा है…',
      emailNotEnabledHint:
        'Firebase Console में ईमेल/पासवर्ड साइन-इन अभी सक्षम नहीं है। कृपया Authentication > Sign-in method में सक्षम करें या Google के साथ जारी रखें।',
      verifyEmailBanner:
        'प्रोफ़ाइल या आवेदन सहेजने से पहले कृपया अपना ईमेल पता सत्यापित करें।',
      resendVerification: 'सत्यापन लिंक पुनः भेजें',
      verificationSent: 'सत्यापन ईमेल भेजा गया। कृपया अपना इनबॉक्स देखें।',
      guestNote: 'साइन इन किए बिना भी आप योजनाएं देख सकते हैं, पात्रता जाँच सकते हैं और एआई सहायक से बात कर सकते हैं।',
      close: 'बंद करें',
    },
    hero: {
      kicker: 'बहुभाषी सरकारी सेवा मार्गदर्शक · नमूना डेटा',
      title: 'सरकारी योजनाओं को स्पष्टता और विश्वास के साथ खोजें',
      subtitle:
        'शिक्षा, कृषि, स्वास्थ्य, रोजगार, महिला कल्याण, सामाजिक कल्याण और आवास की योजनाएं हिंदी, अंग्रेज़ी या तेलुगु में जानें।',
      searchPlaceholder: 'अपनी आवश्यकता लिखें, जैसे: “कम आय वाले छात्रों के लिए छात्रवृत्ति”',
      searchButton: 'योजनाएं खोजें',
      askAiButton: 'एआई सहायक से पूछें',
      demoBanner:
        'नमूना डेटा: ये योजना रिकॉर्ड हैकाथॉन प्रदर्शन के लिए हैं। आवेदन करने से पहले आधिकारिक सरकारी पोर्टल पर पात्रता नियम अवश्य जांचें।',
    },
    dashboard: {
      totalSchemes: 'उपलब्ध योजनाएं',
      savedSchemes: 'सहेजी गई योजनाएं',
      totalApplications: 'मेरे आवेदन',
      approvedCount: 'स्वीकृत',
      statusOverview: 'आवेदन स्थिति अवलोकन',
      statusSubtitle: 'आपके ट्रैक किए गए आवेदनों का वर्तमान विवरण।',
      featuredTitle: 'प्रमुख योजना श्रेणियां',
      viewAll: 'सभी योजनाएं देखें',
      recentApps: 'हाल के आवेदन',
      noAppsYet: 'अभी कोई आवेदन ट्रैक नहीं किया गया',
      noAppsHint: 'किसी योजना की पात्रता जांचें और प्रगति देखने के लिए उसे ट्रैक करें।',
      exploreCta: 'योजनाएं देखें',
      signInToSave: 'सहेजी गई योजनाओं और आवेदनों को सिंक करने के लिए साइन इन करें।',
    },
    categories: {
      all: 'सभी श्रेणियां',
      education: 'शिक्षा',
      agriculture: 'कृषि',
      healthcare: 'स्वास्थ्य',
      employment: 'रोजगार',
      women_welfare: 'महिला कल्याण',
      social_welfare: 'सामाजिक कल्याण',
      housing: 'आवास',
    },
    eligibility: {
      eligible: 'पात्र (स्व-जाँच)',
      potentially_eligible: 'संभावित रूप से पात्र',
      not_eligible: 'अपात्र (स्व-जाँच)',
      unchecked: 'जाँच नहीं हुई',
    },
    appStatus: {
      not_started: 'प्रारंभ नहीं हुआ',
      applied: 'आवेदन किया गया',
      under_review: 'समीक्षाधीन',
      approved: 'स्वीकृत',
      rejected: 'अस्वीकृत',
    },
    schemesPage: {
      title: 'सरकारी योजना निर्देशिका',
      subtitle: 'श्रेणी चुनें या सामान्य भाषा में खोजें। सभी रिकॉर्ड नमूना स्थिति दिखाते हैं।',
      aiSearchBadge: 'एआई मिलान',
      aiSearchButton: 'स्मार्ट खोज',
      aiSearching: 'खोज रहा है…',
      clearSearch: 'साफ़ करें',
      allCategories: 'सभी',
      noResults: 'आपके फ़िल्टर से कोई नमूना योजना मेल नहीं खाई।',
      demoRecord: 'नमूना रिकॉर्ड',
      checkEligibility: 'पात्रता जांचें',
      saveScheme: 'सहेजें',
      saved: 'सहेजा गया',
      startApplication: 'आवेदन ट्रैक करें',
      viewDetails: 'विवरण एवं नियम',
      resultsCount: 'योजनाएं दिखाई गईं',
    },
    checker: {
      title: 'इंटरैक्टिव पात्रता जाँच',
      disclaimer:
        'यह केवल प्रारंभिक स्व-जाँच है: GOVCONNECT AI आधिकारिक पात्रता की पुष्टि नहीं करता। अंतिम निर्णय संबंधित सरकारी विभाग का होता है।',
      age: 'आयु (वर्ष)',
      annualIncome: 'वार्षिक पारिवारिक आय (₹)',
      education: 'उच्चतम शिक्षा स्तर',
      category: 'सामाजिक वर्ग',
      gender: 'लिंग',
      occupation: 'मुख्य व्यवसाय',
      additionalChecks: 'अतिरिक्त शर्तों की जाँच सूची',
      useProfile: 'प्रोफ़ाइल से भरें',
      evaluate: 'परिणाम देखें',
      resultHeading: 'प्रारंभिक आकलन',
      metTitle: 'पूर्ण होती शर्तें',
      unmetTitle: 'अपूर्ण शर्तें',
      pendingTitle: 'पुष्टि शेष',
      officialPortal: 'राष्ट्रीय नागरिक पोर्टल निर्देशिका',
      openPortal: 'आधिकारिक पोर्टल खोलें',
      portalHint:
        'आपकी स्व-जाँच के अनुसार सूचीबद्ध मानदंड पूरे होते हैं या संभावित हैं। नीचे दिए गए आधिकारिक सरकारी पोर्टल पर नियम सत्यापित कर आवेदन करें।',
      portalBlockedHint:
        'वर्तमान उत्तरों के आधार पर कुछ सूचीबद्ध शर्तें पूरी नहीं होती हैं। आवेदन से पहले विवरण देखें या अन्य योजनाएं खोजें।',
      documentsTitle: 'आवश्यक दस्तावेज़',
      stepsTitle: 'आवेदन के चरण',
      trackApplication: 'मेरे आवेदनों में जोड़ें',
      saveToBookmarks: 'योजना सहेजें',
      close: 'बंद करें',
      selectOption: 'चुनें…',
      eduOptions: {
        none: 'औपचारिक शिक्षा नहीं',
        school: 'प्राथमिक / माध्यमिक विद्यालय',
        high_school: 'हाई स्कूल (10वीं / 12वीं)',
        undergraduate: 'स्नातक / डिप्लोमा',
        graduate: 'स्नातक या उच्चतर',
      },
      genderOptions: {
        female: 'महिला',
        male: 'पुरुष',
        other: 'अन्य / न बताएं',
      },
      catOptions: {
        General: 'सामान्य (General)',
        EWS: 'EWS',
        OBC: 'OBC',
        SC: 'SC',
        ST: 'ST',
      },
      occOptions: {
        student: 'छात्र / छात्रा',
        farmer: 'किसान / कृषि श्रमिक',
        entrepreneur: 'स्वरोजगार / उद्यमी',
        worker: 'कर्मचारी / श्रमिक',
        senior: 'वरिष्ठ नागरिक / सेवानिवृत्त',
        homemaker: 'गृहिणी',
        unemployed: 'रोजगार की तलाश में',
      },
    },
    assistant: {
      title: 'एआई अवसर सहायक',
      subtitle: 'हिंदी, अंग्रेज़ी या तेलुगु में लिखकर या बोलकर प्रश्न पूछें।',
      placeholder: 'छात्रवृत्ति, कृषि सहायता, स्वास्थ्य बीमा या आवास के बारे में पूछें…',
      send: 'भेजें',
      thinking: 'योजनाएं खोज रहा है…',
      voiceStart: 'बोलकर पूछें',
      voiceStop: 'सुनना बंद करें',
      voiceListening: 'सुन रहा है… स्पष्ट रूप से बोलें',
      voiceUnsupported: 'इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है। कृपया टाइप करें।',
      recommendedSchemes: 'संबंधित नमूना योजनाएं',
      quickPromptsTitle: 'यह पूछकर देखें',
      quickPrompts: [
        'मैं कम आय वाले परिवार का छात्र हूँ, कॉलेज छात्रवृत्ति के बारे में बताएं।',
        'छोटे किसानों के लिए सिंचाई सुधार हेतु कौन-सी योजनाएं हैं?',
        'अपना छोटा व्यवसाय शुरू करने वाली महिलाओं के लिए योजनाएं बताएं।',
        'पहली बार घर बनाने के लिए आवास सहायता की जानकारी दें।',
      ],
      greeting:
        'नमस्ते! मैं GOVCONNECT AI हूँ। अपने परिवार, व्यवसाय या आवश्यकता के बारे में बताएं; मैं नमूना निर्देशिका से उपयुक्त योजनाएं और आवश्यक दस्तावेज़ सुझाऊंगा।',
      clearChat: 'चैट साफ़ करें',
      disclaimer: 'एआई उत्तर नमूना रिकॉर्ड पर आधारित प्रारंभिक मार्गदर्शन हैं, आधिकारिक पात्रता पुष्टि नहीं।',
      retryHint: 'कृपया थोड़ी देर बाद पुनः प्रयास करें।',
    },
    applications: {
      title: 'मेरे आवेदन एवं सहेजी गई योजनाएं',
      subtitle: 'पोर्टल संदर्भ संख्या, नोट्स और आवेदन की स्थिति Firestore में सुरक्षित रखें।',
      tabApplications: 'ट्रैक किए गए आवेदन',
      tabSaved: 'सहेजी गई योजनाएं',
      emptyApps: 'आपने अभी कोई आवेदन ट्रैक करना शुरू नहीं किया है।',
      emptySaved: 'आपने अभी कोई योजना सहेजी नहीं है।',
      statusLabel: 'आवेदन स्थिति',
      referenceLabel: 'पोर्टल संदर्भ संख्या',
      referencePlaceholder: 'आवेदन के बाद मिला आईडी (वैकल्पिक)',
      notesLabel: 'दस्तावेज़ और फ़ॉलो-अप नोट्स',
      notesPlaceholder: 'आवश्यक प्रमाणपत्र या अंतिम तिथि नोट करें…',
      saveChanges: 'अपडेट करें',
      saving: 'सहेज रहा है…',
      savedToast: 'आवेदन अपडेट हो गया।',
      remove: 'हटाएं',
      openScheme: 'पात्रता एवं पोर्टल',
      signInRequiredTitle: 'मेरे आवेदन देखने के लिए साइन इन करें',
      signInRequiredBody: 'आपकी सहेजी गई योजनाएं और आवेदन इतिहास आपके खाते में निजी रूप से सुरक्षित रहते हैं।',
    },
    profile: {
      title: 'नागरिक प्रोफ़ाइल एवं परिनियोजन गाइड',
      subtitle: 'पात्रता विवरण एक बार सहेजें ताकि जाँच फ़ॉर्म स्वतः भर सकें।',
      accountInfo: 'खाता सारांश',
      eligibilityProfile: 'सहेजा गया पात्रता विवरण',
      eligibilityProfileHint: 'यह विवरण आपके निजी Firestore खाते में सुरक्षित रहता है।',
      displayName: 'प्रदर्शित नाम',
      state: 'राज्य / केंद्र शासित प्रदेश',
      preferredLang: 'पसंदीदा भाषा',
      saveProfile: 'प्रोफ़ाइल सहेजें',
      saving: 'सहेज रहा है…',
      savedSuccess: 'प्रोफ़ाइल Firestore में सहेजी गई।',
      deployTitle: 'परिनियोजन चेकलिस्ट',
      deploySteps: [
        'सुनिश्चित करें कि GEMINI_API_KEY आपके होस्टिंग एनवायरनमेंट में सर्वर सीक्रेट के रूप में सेट है।',
        'ईमेल/पासवर्ड पंजीकरण के लिए Firebase Console में इसे सक्षम करें।',
        'सार्वजनिक करने से पहले firestore.rules की समीक्षा कर डिप्लॉय करें।',
        'npm run build चलाएं और npm start से सर्वर शुरू करें।',
      ],
    },
    footer: {
      disclaimer:
        'GOVCONNECT AI हैकाथॉन प्रदर्शन के लिए नमूना रिकॉर्ड दिखाता है। आधिकारिक नियम सरकारी पोर्टल पर जांचें।',
      portalRef: 'भारत का राष्ट्रीय पोर्टल',
      copyright: 'GOVCONNECT AI · एआई अवसर मार्गदर्शक',
    },
    common: {
      loading: 'लोड हो रहा है…',
      error: 'कुछ गड़बड़ हुई',
      cancel: 'रद्द करें',
      demoTag: 'नमूना डेटा',
      inr: '₹',
    },
  },
};
