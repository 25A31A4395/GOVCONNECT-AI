import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, Lock, Rocket, Save } from 'lucide-react';
import type { Language, UserProfile } from '../types';
import type { TranslationStrings } from '../data/translations';

interface ProfileViewProps {
  language: Language;
  t: TranslationStrings;
  userEmail: string | null;
  userProfile: UserProfile | null;
  isSignedIn: boolean;
  onLanguageChange: (lang: Language) => void;
  onOpenAuth: () => void;
  onSaveProfile: (data: {
    displayName: string;
    preferredLanguage: Language;
    age?: number;
    annualIncome?: number;
    education: string;
    category: string;
    state: string;
    occupation: string;
    gender: string;
  }) => Promise<void>;
}

export function ProfileView({
  language,
  t,
  userEmail,
  userProfile,
  isSignedIn,
  onLanguageChange,
  onOpenAuth,
  onSaveProfile,
}: ProfileViewProps) {
  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(
    userProfile?.preferredLanguage || language,
  );
  const [age, setAge] = useState(userProfile?.age !== undefined ? String(userProfile.age) : '');
  const [annualIncome, setAnnualIncome] = useState(
    userProfile?.annualIncome !== undefined ? String(userProfile.annualIncome) : '',
  );
  const [education, setEducation] = useState(userProfile?.education || '');
  const [category, setCategory] = useState(userProfile?.category || '');
  const [stateName, setStateName] = useState(userProfile?.state || '');
  const [occupation, setOccupation] = useState(userProfile?.occupation || '');
  const [gender, setGender] = useState(userProfile?.gender || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!userProfile) return;
    setDisplayName(userProfile.displayName || '');
    setPreferredLanguage(userProfile.preferredLanguage || language);
    setAge(userProfile.age !== undefined ? String(userProfile.age) : '');
    setAnnualIncome(
      userProfile.annualIncome !== undefined ? String(userProfile.annualIncome) : '',
    );
    setEducation(userProfile.education || '');
    setCategory(userProfile.category || '');
    setStateName(userProfile.state || '');
    setOccupation(userProfile.occupation || '');
    setGender(userProfile.gender || '');
  }, [userProfile, language]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const parsedAge = age.trim() === '' ? undefined : Number(age);
      const parsedInc = annualIncome.trim() === '' ? undefined : Number(annualIncome);
      await onSaveProfile({
        displayName: displayName.trim().slice(0, 100) || userEmail?.split('@')[0] || 'Citizen',
        preferredLanguage,
        age: parsedAge !== undefined && !Number.isNaN(parsedAge) ? parsedAge : undefined,
        annualIncome: parsedInc !== undefined && !Number.isNaN(parsedInc) ? parsedInc : undefined,
        education,
        category,
        state: stateName.trim().slice(0, 80),
        occupation,
        gender,
      });
      onLanguageChange(preferredLanguage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3A] tracking-tight">
          {t.profile.title}
        </h1>
        <p className="text-sm text-[#526277] max-w-2xl">{t.profile.subtitle}</p>
      </div>

      {!isSignedIn ? (
        <div className="bg-white border border-[#DDE3EC] rounded-xl p-8 text-center space-y-4">
          <div className="w-11 h-11 rounded-xl bg-[#F4F6F9] text-[#0B1F3A] mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
            {t.auth.welcomeTitle}
          </h2>
          <p className="text-sm text-[#526277] max-w-md mx-auto">{t.profile.eligibilityProfileHint}</p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#122E52] transition-colors"
          >
            {t.auth.signIn}
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#DDE3EC] rounded-xl p-6 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E9EEF5]">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
                {t.profile.eligibilityProfile}
              </h2>
              <p className="text-xs text-[#526277] mt-0.5">{t.profile.eligibilityProfileHint}</p>
            </div>
            {userEmail && <span className="text-xs font-mono text-[#526277]">{userEmail}</span>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#0B1F3A] mb-1">
                {t.profile.displayName}
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0B1F3A] mb-1">
                {t.profile.preferredLang}
              </label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as Language)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
              >
                <option value="en">English</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0B1F3A] mb-1">{t.checker.age}</label>
              <input
                type="number"
                min={0}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0B1F3A] mb-1">
                {t.checker.annualIncome}
              </label>
              <input
                type="number"
                min={0}
                max={100000000}
                value={annualIncome}
                onChange={(e) => setAnnualIncome(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0B1F3A] mb-1">
                {t.checker.education}
              </label>
              <select
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
              >
                <option value="">{t.checker.selectOption}</option>
                {Object.entries(t.checker.eduOptions).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0B1F3A] mb-1">
                {t.checker.category}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
              >
                <option value="">{t.checker.selectOption}</option>
                {Object.entries(t.checker.catOptions).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0B1F3A] mb-1">
                {t.checker.gender}
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
              >
                <option value="">{t.checker.selectOption}</option>
                {Object.entries(t.checker.genderOptions).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0B1F3A] mb-1">
                {t.checker.occupation}
              </label>
              <select
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
              >
                <option value="">{t.checker.selectOption}</option>
                {Object.entries(t.checker.occOptions).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#0B1F3A] mb-1">
                {t.profile.state}
              </label>
              <input
                type="text"
                maxLength={80}
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="e.g., Andhra Pradesh / Telangana / Maharashtra"
                className="w-full px-3 py-2 text-sm border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#122E52] transition-colors disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{saving ? t.profile.saving : t.profile.saveProfile}</span>
            </button>
          </div>
        </form>
      )}

      {/* Deployment Checklist Card */}
      <section className="bg-white border border-[#DDE3EC] rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2.5 text-[#0B1F3A]">
          <Rocket className="w-5 h-5 text-[#0D7377]" />
          <h2 className="font-display text-lg font-semibold">{t.profile.deployTitle}</h2>
        </div>
        <ul className="space-y-2.5 text-sm text-[#334155]">
          {t.profile.deploySteps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#0D7377] shrink-0 mt-0.5" />
              <span>{step}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
