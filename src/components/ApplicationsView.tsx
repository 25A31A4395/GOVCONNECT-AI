import { useEffect, useState } from 'react';
import {
  Bookmark,
  ClipboardList,
  ExternalLink,
  Loader2,
  Lock,
  Save,
  Trash2,
} from 'lucide-react';
import type {
  ApplicationRecord,
  ApplicationStatus,
  Language,
  SavedSchemeRecord,
  Scheme,
} from '../types';
import type { TranslationStrings } from '../data/translations';

interface ApplicationsViewProps {
  language: Language;
  t: TranslationStrings;
  isSignedIn: boolean;
  schemes: Scheme[];
  applications: ApplicationRecord[];
  savedSchemes: SavedSchemeRecord[];
  onOpenAuth: () => void;
  onBrowseSchemes: () => void;
  onSelectScheme: (scheme: Scheme) => void;
  onUpdateApplication: (
    appId: string,
    payload: {
      status: ApplicationStatus;
      referenceNumber: string;
      notes: string;
    },
  ) => Promise<void>;
  onDeleteApplication: (appId: string) => Promise<void>;
  onRemoveSaved: (schemeId: string) => Promise<void>;
}

const APP_STATUSES: ApplicationStatus[] = [
  'not_started',
  'applied',
  'under_review',
  'approved',
  'rejected',
];

function ApplicationRowCard({
  record,
  scheme,
  language,
  t,
  onSelectScheme,
  onUpdate,
  onDelete,
}: {
  record: ApplicationRecord;
  scheme?: Scheme;
  language: Language;
  t: TranslationStrings;
  onSelectScheme: (scheme: Scheme) => void;
  onUpdate: ApplicationsViewProps['onUpdateApplication'];
  onDelete: ApplicationsViewProps['onDeleteApplication'];
}) {
  const [status, setStatus] = useState<ApplicationStatus>(record.status);
  const [referenceNumber, setReferenceNumber] = useState(record.referenceNumber);
  const [notes, setNotes] = useState(record.notes);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setStatus(record.status);
    setReferenceNumber(record.referenceNumber);
    setNotes(record.notes);
  }, [record.status, record.referenceNumber, record.notes]);

  const dirty =
    status !== record.status ||
    referenceNumber !== record.referenceNumber ||
    notes !== record.notes;

  const handleSave = async () => {
    setSaving(true);
    try {
      await onUpdate(record.id, {
        status,
        referenceNumber: referenceNumber.trim().slice(0, 80),
        notes: notes.trim().slice(0, 600),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border border-[#DDE3EC] rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <p className="text-xs text-[#526277]">
            {t.categories[record.category]} · {t.eligibility[record.eligibilityStatus]}
          </p>
          <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
            {scheme ? scheme.title[language] : record.schemeTitle}
          </h3>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {scheme && (
            <button
              type="button"
              onClick={() => onSelectScheme(scheme)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0D7377] border border-[#CBE6E6] bg-[#EFF8F8] rounded-lg hover:bg-[#E1F3F3] transition-colors whitespace-nowrap"
            >
              <span>{t.applications.openScheme}</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            onClick={() => void onDelete(record.id)}
            aria-label={t.applications.remove}
            className="w-8 h-8 rounded-lg border border-[#DDE3EC] flex items-center justify-center text-[#526277] hover:text-[#991B1B] hover:border-[#FECACA] hover:bg-[#FEF2F2] transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#0B1F3A] mb-1">
            {t.applications.statusLabel}
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
            className="w-full px-3 py-2 text-sm bg-white border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
          >
            {APP_STATUSES.map((st) => (
              <option key={st} value={st}>
                {t.appStatus[st]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#0B1F3A] mb-1">
            {t.applications.referenceLabel}
          </label>
          <input
            type="text"
            maxLength={80}
            value={referenceNumber}
            onChange={(e) => setReferenceNumber(e.target.value)}
            placeholder={t.applications.referencePlaceholder}
            className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#0B1F3A] mb-1">
          {t.applications.notesLabel}
        </label>
        <textarea
          rows={2}
          maxLength={600}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t.applications.notesPlaceholder}
          className="w-full px-3 py-2 text-sm border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none resize-y"
        />
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        <span className="text-xs text-[#526277] tabular-nums">{notes.length}/600</span>
        <button
          type="button"
          disabled={!dirty || saving}
          onClick={() => void handleSave()}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#122E52] transition-colors disabled:opacity-40 whitespace-nowrap"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          <span>{saving ? t.applications.saving : t.applications.saveChanges}</span>
        </button>
      </div>
    </div>
  );
}

export function ApplicationsView({
  language,
  t,
  isSignedIn,
  schemes,
  applications,
  savedSchemes,
  onOpenAuth,
  onBrowseSchemes,
  onSelectScheme,
  onUpdateApplication,
  onDeleteApplication,
  onRemoveSaved,
}: ApplicationsViewProps) {
  const [tab, setTab] = useState<'applications' | 'saved'>('applications');

  if (!isSignedIn) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-[#DDE3EC] rounded-xl p-8 text-center space-y-4">
        <div className="w-11 h-11 rounded-xl bg-[#F4F6F9] text-[#0B1F3A] mx-auto flex items-center justify-center">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="font-display text-xl font-semibold text-[#0B1F3A]">
          {t.applications.signInRequiredTitle}
        </h1>
        <p className="text-sm text-[#526277] leading-relaxed">
          {t.applications.signInRequiredBody}
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#122E52] transition-colors"
        >
          {t.auth.signIn}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3A] tracking-tight">
          {t.applications.title}
        </h1>
        <p className="text-sm text-[#526277] max-w-2xl">{t.applications.subtitle}</p>
      </div>

      {/* Segmented Tabs */}
      <div className="inline-flex items-center gap-1 p-1 bg-[#E9EEF5] rounded-lg">
        <button
          type="button"
          onClick={() => setTab('applications')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            tab === 'applications'
              ? 'bg-white text-[#0B1F3A] shadow-sm'
              : 'text-[#526277] hover:text-[#0B1F3A]'
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5" />
          <span>
            {t.applications.tabApplications} ({applications.length})
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTab('saved')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            tab === 'saved'
              ? 'bg-white text-[#0B1F3A] shadow-sm'
              : 'text-[#526277] hover:text-[#0B1F3A]'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>
            {t.applications.tabSaved} ({savedSchemes.length})
          </span>
        </button>
      </div>

      {tab === 'applications' ? (
        applications.length === 0 ? (
          <div className="bg-white border border-[#DDE3EC] rounded-xl py-14 px-6 text-center space-y-3">
            <ClipboardList className="w-8 h-8 text-[#9AA8BC] mx-auto" strokeWidth={1.5} />
            <p className="text-sm font-medium text-[#0B1F3A]">{t.applications.emptyApps}</p>
            <button
              type="button"
              onClick={onBrowseSchemes}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0D7377] rounded-lg hover:bg-[#095C60]"
            >
              {t.dashboard.exploreCta}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((record) => (
              <ApplicationRowCard
                key={record.id}
                record={record}
                scheme={schemes.find((s) => s.id === record.schemeId)}
                language={language}
                t={t}
                onSelectScheme={onSelectScheme}
                onUpdate={onUpdateApplication}
                onDelete={onDeleteApplication}
              />
            ))}
          </div>
        )
      ) : savedSchemes.length === 0 ? (
        <div className="bg-white border border-[#DDE3EC] rounded-xl py-14 px-6 text-center space-y-3">
          <Bookmark className="w-8 h-8 text-[#9AA8BC] mx-auto" strokeWidth={1.5} />
          <p className="text-sm font-medium text-[#0B1F3A]">{t.applications.emptySaved}</p>
          <button
            type="button"
            onClick={onBrowseSchemes}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0D7377] rounded-lg hover:bg-[#095C60]"
          >
            {t.dashboard.exploreCta}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savedSchemes.map((saved) => {
            const scheme = schemes.find((s) => s.id === saved.schemeId);
            return (
              <div
                key={saved.schemeId}
                className="bg-white border border-[#DDE3EC] rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-[#526277]">
                    {t.categories[saved.category]} · {t.eligibility[saved.eligibilityResult]}
                  </p>
                  <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
                    {scheme ? scheme.title[language] : saved.schemeTitle}
                  </h3>
                  {scheme && (
                    <p className="text-xs text-[#526277] leading-relaxed line-clamp-2">
                      {scheme.summary[language]}
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E9EEF5]">
                  <button
                    type="button"
                    onClick={() => void onRemoveSaved(saved.schemeId)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#526277] hover:text-[#991B1B]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.applications.remove}</span>
                  </button>
                  {scheme && (
                    <button
                      type="button"
                      onClick={() => onSelectScheme(scheme)}
                      className="text-xs font-semibold text-[#0D7377] hover:underline"
                    >
                      {t.applications.openScheme}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
