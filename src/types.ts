export type Language = 'en' | 'te' | 'hi';

export type SchemeCategory =
  | 'education'
  | 'agriculture'
  | 'healthcare'
  | 'employment'
  | 'women_welfare'
  | 'social_welfare'
  | 'housing';

export type EligibilityStatus =
  | 'eligible'
  | 'potentially_eligible'
  | 'not_eligible'
  | 'unchecked';

export type ApplicationStatus =
  | 'not_started'
  | 'applied'
  | 'under_review'
  | 'approved'
  | 'rejected';

export type LocalizedText = Record<Language, string>;
export type LocalizedList = Record<Language, string[]>;

export interface SchemeCriteria {
  minAge?: number;
  maxAge?: number;
  maxIncome?: number; // Annual INR ceiling (demonstration value)
  educationRequired?: 'any' | 'school' | 'high_school' | 'undergraduate' | 'graduate';
  genderRequired?: 'any' | 'female';
  targetCategories?: string[]; // e.g., ['General', 'OBC', 'SC', 'ST', 'EWS'] or empty for all
  targetOccupation?: string; // e.g., 'student', 'farmer', 'entrepreneur', 'worker'
  customConditions: LocalizedList;
}

export interface Scheme {
  id: string;
  category: SchemeCategory;
  title: LocalizedText;
  department: LocalizedText;
  summary: LocalizedText;
  benefitSummary: LocalizedText;
  eligibilitySummary: LocalizedText;
  criteria: SchemeCriteria;
  requiredDocuments: LocalizedList;
  applicationSteps: LocalizedList;
  portalLabel: LocalizedText;
  portalUrl: string;
  isDemonstration: true;
  imagePath?: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  preferredLanguage: Language;
  age?: number;
  annualIncome?: number;
  education?: string;
  category?: string;
  state?: string;
  occupation?: string;
  gender?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SavedSchemeRecord {
  ownerId: string;
  schemeId: string;
  schemeTitle: string;
  category: SchemeCategory;
  eligibilityResult: EligibilityStatus;
  savedAt?: unknown;
}

export interface ApplicationRecord {
  id: string;
  ownerId: string;
  schemeId: string;
  schemeTitle: string;
  category: SchemeCategory;
  status: ApplicationStatus;
  eligibilityStatus: EligibilityStatus;
  notes: string;
  referenceNumber: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChecklistAnswers {
  age: string;
  annualIncome: string;
  education: string;
  category: string;
  gender: string;
  occupation: string;
  customChecks: Record<number, boolean>;
}

export interface EligibilityEvaluation {
  status: Exclude<EligibilityStatus, 'unchecked'>;
  metReasons: LocalizedList;
  unmetReasons: LocalizedList;
  pendingReasons: LocalizedList;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  disclaimerNote?: string;
  recommendedSchemeIds?: string[];
  suggestedFollowUps?: string[];
  error?: boolean;
  timestamp: number;
}
