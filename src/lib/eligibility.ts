import type { ChecklistAnswers, EligibilityEvaluation, EligibilityStatus, Language, Scheme } from '../types';

const EDUCATION_RANK: Record<string, number> = {
  any: 0,
  none: 0,
  school: 1,
  high_school: 2,
  undergraduate: 3,
  graduate: 4,
};

function makeList() {
  return { en: [] as string[], te: [] as string[], hi: [] as string[] };
}

function pushLocalized(
  target: Record<Language, string[]>,
  en: string,
  te: string,
  hi: string,
) {
  target.en.push(en);
  target.te.push(te);
  target.hi.push(hi);
}

export function evaluateSchemeEligibility(
  scheme: Scheme,
  answers: ChecklistAnswers,
): EligibilityEvaluation {
  const metReasons = makeList();
  const unmetReasons = makeList();
  const pendingReasons = makeList();

  const { criteria } = scheme;

  // 1. Age criterion
  if (criteria.minAge !== undefined || criteria.maxAge !== undefined) {
    const ageNum = answers.age.trim() === '' ? NaN : Number(answers.age);
    if (Number.isNaN(ageNum)) {
      pushLocalized(
        pendingReasons,
        'Enter your age to evaluate the listed age guideline.',
        'వయస్సు మార్గదర్శకాన్ని పరిశీలించడానికి మీ వయస్సును నమోదు చేయండి.',
        'आयु मानदंड की जाँच के लिए अपनी आयु दर्ज करें।',
      );
    } else {
      const aboveMin = criteria.minAge === undefined || ageNum >= criteria.minAge;
      const belowMax = criteria.maxAge === undefined || ageNum <= criteria.maxAge;
      const rangeLabel = `${criteria.minAge ?? 0}–${criteria.maxAge ?? '100+'}`;
      if (aboveMin && belowMax) {
        pushLocalized(
          metReasons,
          `Age (${ageNum}) falls within the listed demo range (${rangeLabel} yrs).`,
          `వయస్సు (${ageNum}) నమోదు చేసిన నమూనా పరిధి (${rangeLabel} సం.) లో ఉంది.`,
          `आयु (${ageNum}) सूचीबद्ध नमूना सीमा (${rangeLabel} वर्ष) के भीतर है।`,
        );
      } else {
        pushLocalized(
          unmetReasons,
          `Age (${ageNum}) is outside the listed demo range (${rangeLabel} yrs).`,
          `వయస్సు (${ageNum}) నమోదు చేసిన నమూనా పరిధి (${rangeLabel} సం.) బయట ఉంది.`,
          `आयु (${ageNum}) सूचीबद्ध नमूना सीमा (${rangeLabel} वर्ष) से बाहर है।`,
        );
      }
    }
  }

  // 2. Annual income criterion
  if (criteria.maxIncome !== undefined) {
    const incNum = answers.annualIncome.trim() === '' ? NaN : Number(answers.annualIncome);
    const formattedLimit = criteria.maxIncome.toLocaleString('en-IN');
    if (Number.isNaN(incNum)) {
      pushLocalized(
        pendingReasons,
        `Enter annual household income to check against ₹${formattedLimit}.`,
        `₹${formattedLimit} పరిమితిని తనిఖీ చేయడానికి వార్షిక కుటుంబ ఆదాయాన్ని నమోదు చేయండి.`,
        `₹${formattedLimit} सीमा की जाँच के लिए वार्षिक पारिवारिक आय दर्ज करें।`,
      );
    } else if (incNum <= criteria.maxIncome) {
      pushLocalized(
        metReasons,
        `Reported annual income (₹${incNum.toLocaleString('en-IN')}) is within the ₹${formattedLimit} demo ceiling.`,
        `వార్షిక ఆదాయం (₹${incNum.toLocaleString('en-IN')}) ₹${formattedLimit} నమూనా పరిమితిలో ఉంది.`,
        `वार्षिक आय (₹${incNum.toLocaleString('en-IN')}) ₹${formattedLimit} नमूना सीमा के भीतर है।`,
      );
    } else {
      pushLocalized(
        unmetReasons,
        `Reported annual income (₹${incNum.toLocaleString('en-IN')}) exceeds the ₹${formattedLimit} demo ceiling.`,
        `వార్షిక ఆదాయం (₹${incNum.toLocaleString('en-IN')}) ₹${formattedLimit} నమూనా పరిమితిని మించింది.`,
        `वार्षिक आय (₹${incNum.toLocaleString('en-IN')}) ₹${formattedLimit} नमूना सीमा से अधिक है।`,
      );
    }
  }

  // 3. Education criterion
  if (criteria.educationRequired && criteria.educationRequired !== 'any') {
    if (!answers.education) {
      pushLocalized(
        pendingReasons,
        'Select your education level to compare with the listed requirement.',
        'విద్యార్హత అవసరాన్ని పోల్చడానికి మీ విద్యా స్థాయిని ఎంచుకోండి.',
        'शैक्षणिक आवश्यकता से मिलान करने के लिए अपनी शिक्षा स्तर चुनें।',
      );
    } else {
      const userRank = EDUCATION_RANK[answers.education] ?? 0;
      const reqRank = EDUCATION_RANK[criteria.educationRequired] ?? 0;
      if (userRank >= reqRank) {
        pushLocalized(
          metReasons,
          'Education level meets or exceeds the listed demonstration baseline.',
          'మీ విద్యా స్థాయి నమోదు చేసిన నమూనా ప్రమాణానికి సరిపోతుంది.',
          'आपकी शिक्षा स्तर सूचीबद्ध नमूना मानदंड के अनुरूप है।',
        );
      } else {
        pushLocalized(
          unmetReasons,
          `Listed demo guideline expects at least ${criteria.educationRequired.replace('_', ' ')} level education.`,
          `నమూనా మార్గదర్శకం ప్రకారం కనీసం ${criteria.educationRequired.replace('_', ' ')} స్థాయి విద్య అవసరం.`,
          `नमूना मानदंड के अनुसार न्यूनतम ${criteria.educationRequired.replace('_', ' ')} स्तर की शिक्षा अपेक्षित है।`,
        );
      }
    }
  }

  // 4. Gender criterion
  if (criteria.genderRequired === 'female') {
    if (!answers.gender) {
      pushLocalized(
        pendingReasons,
        'Confirm applicant gender for this women-focused demonstration scheme.',
        'మహిళల సంక్షేమ నమూనా పథకానికి లింగ వివరాలను ఎంచుకోండి.',
        'इस महिला-केंद्रित नमूना योजना के लिए आवेदक का लिंग चुनें।',
      );
    } else if (answers.gender === 'female') {
      pushLocalized(
        metReasons,
        'Applicant profile aligns with the women-focused target group.',
        'దరఖాస్తుదారు మహిళల లక్ష్య వర్గానికి సరిపోతారు.',
        'आवेदक प्रोफ़ाइल महिला-केंद्रित लक्षित समूह के अनुरूप है।',
      );
    } else {
      pushLocalized(
        unmetReasons,
        'This demonstration scheme is intended for women applicants.',
        'ఈ నమూనా పథకం మహిళా దరఖాస్తుదారుల కోసం మాత్రమే రూపొందించబడింది.',
        'यह नमूना योजना महिला आवेदकों के लिए है।',
      );
    }
  }

  // 5. Category criterion
  if (criteria.targetCategories && criteria.targetCategories.length > 0) {
    if (!answers.category) {
      pushLocalized(
        pendingReasons,
        `Select social category (listed demo focus: ${criteria.targetCategories.join(', ')}).`,
        `సామాజిక వర్గాన్ని ఎంచుకోండి (నమూనా లక్ష్యం: ${criteria.targetCategories.join(', ')}).`,
        `सामाजिक वर्ग चुनें (नमूना फोकस: ${criteria.targetCategories.join(', ')})।`,
      );
    } else if (criteria.targetCategories.includes(answers.category)) {
      pushLocalized(
        metReasons,
        `Category (${answers.category}) matches the listed demonstration priority group.`,
        `వర్గం (${answers.category}) నమోదు చేసిన నమూనా ప్రాధాన్య వర్గానికి సరిపోతుంది.`,
        `वर्ग (${answers.category}) सूचीबद्ध नमूना प्राथमिकता समूह से मेल खाता है।`,
      );
    } else {
      pushLocalized(
        unmetReasons,
        `Selected category (${answers.category}) differs from the listed demo group (${criteria.targetCategories.join(', ')}).`,
        `ఎంచుకున్న వర్గం (${answers.category}) నమూనా వర్గాలకు (${criteria.targetCategories.join(', ')}) భిన్నంగా ఉంది.`,
        `चयनित वर्ग (${answers.category}) नमूना समूह (${criteria.targetCategories.join(', ')}) से भिन्न है।`,
      );
    }
  }

  // 6. Custom condition checkboxes
  const customCount = criteria.customConditions.en.length;
  for (let i = 0; i < customCount; i++) {
    const checked = answers.customChecks[i];
    if (checked === true) {
      pushLocalized(
        metReasons,
        criteria.customConditions.en[i],
        criteria.customConditions.te[i],
        criteria.customConditions.hi[i],
      );
    } else {
      pushLocalized(
        pendingReasons,
        criteria.customConditions.en[i],
        criteria.customConditions.te[i],
        criteria.customConditions.hi[i],
      );
    }
  }

  let status: Exclude<EligibilityStatus, 'unchecked'> = 'potentially_eligible';
  if (unmetReasons.en.length > 0) {
    status = 'not_eligible';
  } else if (pendingReasons.en.length === 0 && metReasons.en.length > 0) {
    status = 'eligible';
  } else {
    status = 'potentially_eligible';
  }

  return { status, metReasons, unmetReasons, pendingReasons };
}
