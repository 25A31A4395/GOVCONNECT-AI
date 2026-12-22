import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileText,
  HelpCircle,
  MessageSquare,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import type {
  ChecklistAnswers,
  EligibilityStatus,
  Language,
  Scheme,
  UserProfile,
} from '../types';
import type { TranslationStrings } from '../data/translations';
import { evaluateSchemeEligibility } from '../lib/eligibility';
import { SchemeVisual } from './SchemeVisual';

interface EligibilityDrawerProps {
  scheme: Scheme | null;
  language: Language;
  t: TranslationStrings;
  userProfile: UserProfile | null;
  isSaved: boolean;
  isTracked: boolean;
  onClose: () => void;
  onSaveScheme: (scheme: Scheme, result: EligibilityStatus) => void;
  onTrackApplication: (scheme: Scheme, result: EligibilityStatus) => void;
  onAskAboutScheme?: (scheme: Scheme) => void;
}

export function EligibilityDrawer({
  scheme,
  language,
  t,
  userProfile,
  isSaved,
  isTracked,
  onClose,
  onSaveScheme,
  onTrackApplication,
  onAskAboutScheme,
}: EligibilityDrawerProps) {
  const [answers, setAnswers] = useState<ChecklistAnswers>({
    age: '',
    annualIncome: '',
    education: '',
    category: '',
    gender: '',
    occupation: '',
    customChecks: {},
  });

  useEffect(() => {
    if (!scheme) return;
    setAnswers({
      age: userProfile?.age !== undefined ? String(userProfile.age) : '',
      annualIncome:
        userProfile?.annualIncome !== undefined ? String(userProfile.annualIncome) : '',
      education: userProfile?.education || '',
      category: userProfile?.category || '',
      gender: userProfile?.gender || '',
      occupation: userProfile?.occupation || '',
      customChecks: {},
    });
  }, [scheme, userProfile]);

  const evaluation = useMemo(() => {
    if (!scheme) return null;
    return evaluateSchemeEligibility(scheme, answers);
  }, [scheme, answers]);

  if (!scheme || !evaluation) return null;

  const fillFromProfile = () => {
    if (!userProfile) return;
    setAnswers((prev) => ({
      ...prev,
      age: userProfile.age !== undefined ? String(userProfile.age) : prev.age,
      annualIncome:
        userProfile.annualIncome !== undefined
          ? String(userProfile.annualIncome)
          : prev.annualIncome,
      education: userProfile.education || prev.education,
      category: userProfile.category || prev.category,
      gender: userProfile.gender || prev.gender,
      occupation: userProfile.occupation || prev.occupation,
    }));
  };

  const statusVisual =
    evaluation.status === 'eligible'
      ? {
          icon: CheckCircle2,
          container: 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]',
          label: t.eligibility.eligible,
        }
      : evaluation.status === 'potentially_eligible'
        ? {
            icon: HelpCircle,
            container: 'bg-[#FAF3E0] border-[#E8D090] text-[#7A5910]',
            label: t.eligibility.potentially_eligible,
          }
        : {
            icon: XCircle,
            container: 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]',
            label: t.eligibility.not_eligible,
          };

  const StatusIcon = statusVisual.icon;
  const allowPortalHighlight = evaluation.status !== 'not_eligible';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#071529]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-scheme-title"
    >
      <div className="w-full max-w-2xl bg-white h-full overflow-y-auto thin-scroll flex flex-col shadow-2xl">
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-white border-b border-[#DDE3EC]">
          <div className="min-w-0">
            <p className="text-xs text-[#526277] truncate">
              {t.categories[scheme.category]} · {t.schemesPage.demoRecord}
            </p>
            <h2
              id="drawer-scheme-title"
              className="font-display text-lg font-semibold text-[#0B1F3A] truncate"
            >
              {scheme.title[language]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.checker.close}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#526277] hover:bg-[#F4F6F9] hover:text-[#0B1F3A] shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <SchemeVisual
          category={scheme.category}
          imagePath={scheme.imagePath}
          alt={scheme.title[language]}
          className="h-44 w-full shrink-0"
        />

        <div className="p-6 space-y-6 flex-1">
          {/* Summary */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#0D7377]">{scheme.department[language]}</p>
            <p className="text-sm text-[#0F1E33] leading-relaxed">{scheme.summary[language]}</p>
            <p className="text-xs text-[#526277] leading-relaxed">
              {scheme.benefitSummary[language]}
            </p>
          </div>

          {/* Preliminary Disclaimer */}
          <div className="flex items-start gap-3 p-3.5 rounded-lg bg-[#FAF3E0]/70 border border-[#E8D090] text-xs text-[#61460C] leading-relaxed">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#A67B1B]" />
            <span>{t.checker.disclaimer}</span>
          </div>

          {/* Interactive Eligibility Form */}
          <section className="space-y-4 pt-1 border-t border-[#DDE3EC]">
            <div className="flex items-center justify-between gap-3 pt-4">
              <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
                {t.checker.title}
              </h3>
              {userProfile && (
                <button
                  type="button"
                  onClick={fillFromProfile}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D7377] hover:text-[#095C60] whitespace-nowrap shrink-0"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>{t.checker.useProfile}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#0B1F3A] mb-1">
                  {t.checker.age}
                </label>
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={answers.age}
                  onChange={(e) => setAnswers((p) => ({ ...p, age: e.target.value }))}
                  placeholder="e.g., 21"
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
                  value={answers.annualIncome}
                  onChange={(e) => setAnswers((p) => ({ ...p, annualIncome: e.target.value }))}
                  placeholder="e.g., 180000"
                  className="w-full px-3 py-2 text-sm tabular-nums border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#0B1F3A] mb-1">
                  {t.checker.education}
                </label>
                <select
                  value={answers.education}
                  onChange={(e) => setAnswers((p) => ({ ...p, education: e.target.value }))}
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
                  value={answers.category}
                  onChange={(e) => setAnswers((p) => ({ ...p, category: e.target.value }))}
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
                  value={answers.gender}
                  onChange={(e) => setAnswers((p) => ({ ...p, gender: e.target.value }))}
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
                  value={answers.occupation}
                  onChange={(e) => setAnswers((p) => ({ ...p, occupation: e.target.value }))}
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
            </div>

            {/* Additional conditions checklist */}
            <div className="space-y-2 pt-2">
              <p className="text-xs font-medium text-[#0B1F3A]">{t.checker.additionalChecks}</p>
              <div className="space-y-2">
                {scheme.criteria.customConditions[language].map((cond, idx) => (
                  <label
                    key={idx}
                    className="flex items-start gap-2.5 p-3 rounded-lg border border-[#DDE3EC] hover:bg-[#F8FAFC] cursor-pointer text-sm text-[#0F1E33]"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(answers.customChecks[idx])}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          customChecks: { ...prev.customChecks, [idx]: e.target.checked },
                        }))
                      }
                      className="mt-1 h-4 w-4 rounded accent-[#0D7377]"
                    />
                    <span className="leading-snug">{cond}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* Evaluation Result */}
          <section className={`rounded-xl border p-4 space-y-3 ${statusVisual.container}`}>
            <div className="flex items-center gap-2.5">
              <StatusIcon className="w-5 h-5 shrink-0" />
              <div>
                <p className="text-xs opacity-80">{t.checker.resultHeading}</p>
                <p className="font-display text-base font-semibold">{statusVisual.label}</p>
              </div>
            </div>

            {evaluation.metReasons[language].length > 0 && (
              <div className="text-xs space-y-1">
                <p className="font-semibold">{t.checker.metTitle}</p>
                <ul className="space-y-1 list-disc pl-4">
                  {evaluation.metReasons[language].map((reason, idx) => (
                    <li key={idx}>{reason}</li>
                  ))}
                </ul>
              </div>
            )}

            {evaluation.unmetReasons[language].length > 0 && (
              <div className="text-xs space-y-1">
                <p className="font-semibold">{t.checker.unmetTitle}</p>
                <ul className="space-y-1 list-disc pl-4">
                  {evaluation.unmetReasons[language].map((reason, idx) => (
                    <li key={idx}>{reason}</li>
                  ))}
                </ul>
              </div>
            )}

            {evaluation.pendingReasons[language].length > 0 && (
              <div className="text-xs space-y-1">
                <p className="font-semibold">{t.checker.pendingTitle}</p>
                <ul className="space-y-1 list-disc pl-4">
                  {evaluation.pendingReasons[language].map((reason, idx) => (
                    <li key={idx}>{reason}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Official Portal Gateway */}
          <section className="rounded-xl border border-[#DDE3EC] bg-[#F8FAFC] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display text-sm font-semibold text-[#0B1F3A]">
                {t.checker.officialPortal}
              </h4>
              <span className="text-xs text-[#526277]">{scheme.portalLabel[language]}</span>
            </div>
            <p className="text-xs text-[#526277] leading-relaxed">
              {allowPortalHighlight ? t.checker.portalHint : t.checker.portalBlockedHint}
            </p>
            {allowPortalHighlight ? (
              <a
                href={scheme.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0D7377] rounded-lg hover:bg-[#095C60] transition-colors whitespace-nowrap"
              >
                <span>{t.checker.openPortal}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            ) : (
              <a
                href={scheme.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#526277] border border-[#DDE3EC] bg-white rounded-lg hover:text-[#0B1F3A] transition-colors whitespace-nowrap"
              >
                <span>{scheme.portalLabel[language]}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </section>

          {/* Required Documents & Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-[#DDE3EC]">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-[#0B1F3A]">
                <FileText className="w-4 h-4 text-[#0D7377]" />
                <h4 className="font-display text-sm font-semibold">{t.checker.documentsTitle}</h4>
              </div>
              <ul className="space-y-1.5 text-sm text-[#334155]">
                {scheme.requiredDocuments[language].map((docItem, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[#0D7377] mt-1 text-xs" aria-hidden="true">
                      •
                    </span>
                    <span>{docItem}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-[#0B1F3A]">
                <ClipboardCheck className="w-4 h-4 text-[#0D7377]" />
                <h4 className="font-display text-sm font-semibold">{t.checker.stepsTitle}</h4>
              </div>
              <ol className="space-y-2 text-sm text-[#334155]">
                {scheme.applicationSteps[language].map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#0B1F3A] bg-[#F4F6F9] rounded px-1.5 py-0.5 tabular-nums shrink-0">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        {/* Sticky Footer Actions */}
        <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-2.5 px-6 py-4 bg-white border-t border-[#DDE3EC]">
          {onAskAboutScheme ? (
            <button
              type="button"
              onClick={() => onAskAboutScheme(scheme)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-[#CBE6E6] bg-[#EFF8F8] text-[#095C60] hover:bg-[#E1F3F3] transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{t.hero.askAiButton}</span>
            </button>
          ) : (
            <span />
          )}
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => onSaveScheme(scheme, evaluation.status)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap ${
                isSaved
                  ? 'border-[#0D7377] bg-[#EFF8F8] text-[#095C60]'
                  : 'border-[#DDE3EC] bg-white text-[#0B1F3A] hover:bg-[#F4F6F9]'
              }`}
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              <span>{isSaved ? t.schemesPage.saved : t.checker.saveToBookmarks}</span>
            </button>
            <button
              type="button"
              onClick={() => onTrackApplication(scheme, evaluation.status)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#122E52] transition-colors whitespace-nowrap"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>{isTracked ? t.applications.openScheme : t.checker.trackApplication}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
