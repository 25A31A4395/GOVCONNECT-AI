import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ClipboardList,
  Layers,
  MessageSquare,
  Search,
} from 'lucide-react';
import type {
  ApplicationRecord,
  ApplicationStatus,
  Language,
  SavedSchemeRecord,
  Scheme,
  SchemeCategory,
} from '../types';
import type { TranslationStrings } from '../data/translations';
import { CATEGORY_IMAGES, HERO_IMAGE } from '../data/schemes';
import { CategoryIcon } from './SchemeVisual';

interface DashboardViewProps {
  language: Language;
  t: TranslationStrings;
  schemes: Scheme[];
  savedSchemes: SavedSchemeRecord[];
  applications: ApplicationRecord[];
  isSignedIn: boolean;
  onQuickSearch: (query: string) => void;
  onAskAi: (prompt?: string) => void;
  onBrowseCategory: (category: 'all' | SchemeCategory) => void;
  onSelectScheme: (scheme: Scheme) => void;
  onOpenApplications: () => void;
  onOpenAuth: () => void;
}

const STATUS_BAR_COLORS: Record<ApplicationStatus, string> = {
  not_started: '#64748B',
  applied: '#0B1F3A',
  under_review: '#C4962C',
  approved: '#0D7377',
  rejected: '#B91C1C',
};

const ORDERED_STATUSES: ApplicationStatus[] = [
  'not_started',
  'applied',
  'under_review',
  'approved',
  'rejected',
];

const ALL_CATEGORIES: SchemeCategory[] = [
  'education',
  'agriculture',
  'healthcare',
  'employment',
  'women_welfare',
  'social_welfare',
  'housing',
];

export function DashboardView({
  language,
  t,
  schemes,
  savedSchemes,
  applications,
  isSignedIn,
  onQuickSearch,
  onAskAi,
  onBrowseCategory,
  onSelectScheme,
  onOpenApplications,
  onOpenAuth,
}: DashboardViewProps) {
  const [searchInput, setSearchInput] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const statusCounts = ORDERED_STATUSES.reduce(
    (acc, status) => {
      acc[status] = applications.filter((a) => a.status === status).length;
      return acc;
    },
    {} as Record<ApplicationStatus, number>,
  );

  const approvedCount = statusCounts.approved;
  const totalApps = applications.length;

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onQuickSearch(searchInput.trim());
    } else {
      onBrowseCategory('all');
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Split Banner */}
      <section className="relative rounded-2xl overflow-hidden bg-[#0B1F3A] border border-[#0B1F3A]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-5 relative z-10">
            <p className="text-xs font-medium text-[#E5C16A] tracking-wide">{t.hero.kicker}</p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-white leading-[1.12] tracking-tight text-balance">
              {t.hero.title}
            </h1>
            <p className="text-sm sm:text-base text-[#DCE5F2] leading-relaxed max-w-xl">
              {t.hero.subtitle}
            </p>

            {/* Search bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col sm:flex-row gap-2.5 pt-2 max-w-xl"
            >
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-[#526277] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  className="w-full h-11 pl-10 pr-4 text-sm bg-white text-[#0F1E33] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#149195]"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-5 text-sm font-semibold text-white bg-[#0D7377] rounded-lg hover:bg-[#149195] transition-colors whitespace-nowrap shrink-0"
              >
                {t.hero.searchButton}
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => onAskAi()}
                className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#E5C16A] transition-colors whitespace-nowrap"
              >
                <MessageSquare className="w-4 h-4" />
                <span className="underline underline-offset-4">{t.hero.askAiButton}</span>
              </button>
              <span className="text-white/30" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={() => onBrowseCategory('all')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#DCE5F2] hover:text-white transition-colors whitespace-nowrap"
              >
                <span>{t.dashboard.viewAll}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full">
            {!heroImgFailed ? (
              <img
                src={HERO_IMAGE}
                alt="Modern civic government campus"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#0D7377] to-[#071529]" />
            )}
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#0B1F3A] via-[#0B1F3A]/35 to-transparent lg:block hidden"
              aria-hidden="true"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/70 via-transparent to-transparent lg:hidden"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>

      {/* Demonstration Data Notice */}
      <div className="px-4 py-3 rounded-lg bg-[#FAF3E0]/75 border border-[#E8D090] text-xs text-[#61460C] leading-relaxed">
        {t.hero.demoBanner}
      </div>

      {/* 4-Column KPI Row (Single-level elevation, tabular numerals) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#DDE3EC] rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#526277]">
            <span className="text-xs font-medium">{t.dashboard.totalSchemes}</span>
            <Layers className="w-4 h-4 text-[#0D7377]" />
          </div>
          <p className="font-display text-3xl font-semibold text-[#0B1F3A] tabular-nums">
            {schemes.length}
          </p>
        </div>

        <div className="bg-white border border-[#DDE3EC] rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#526277]">
            <span className="text-xs font-medium">{t.dashboard.savedSchemes}</span>
            <Bookmark className="w-4 h-4 text-[#0D7377]" />
          </div>
          <p className="font-display text-3xl font-semibold text-[#0B1F3A] tabular-nums">
            {savedSchemes.length}
          </p>
        </div>

        <div className="bg-white border border-[#DDE3EC] rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#526277]">
            <span className="text-xs font-medium">{t.dashboard.totalApplications}</span>
            <ClipboardList className="w-4 h-4 text-[#0B1F3A]" />
          </div>
          <p className="font-display text-3xl font-semibold text-[#0B1F3A] tabular-nums">
            {totalApps}
          </p>
        </div>

        <div className="bg-white border border-[#DDE3EC] rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#526277]">
            <span className="text-xs font-medium">{t.dashboard.approvedCount}</span>
            <CheckCircle2 className="w-4 h-4 text-[#0D7377]" />
          </div>
          <p className="font-display text-3xl font-semibold text-[#0D7377] tabular-nums">
            {approvedCount}
          </p>
        </div>
      </section>

      {/* Status Overview + Recent Applications */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white border border-[#DDE3EC] rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
              {t.dashboard.statusOverview}
            </h2>
            <p className="text-xs text-[#526277]">{t.dashboard.statusSubtitle}</p>
          </div>

          {/* Horizontal stacked proportion bar */}
          <div className="space-y-4">
            <div
              className="h-3 w-full rounded-full bg-[#E9EEF5] overflow-hidden flex"
              role="img"
              aria-label={t.dashboard.statusOverview}
            >
              {totalApps > 0 &&
                ORDERED_STATUSES.map((status) => {
                  const pct = (statusCounts[status] / totalApps) * 100;
                  if (pct === 0) return null;
                  return (
                    <div
                      key={status}
                      style={{
                        width: `${pct}%`,
                        backgroundColor: STATUS_BAR_COLORS[status],
                      }}
                      title={`${t.appStatus[status]}: ${statusCounts[status]}`}
                    />
                  );
                })}
            </div>

            <div className="space-y-2.5">
              {ORDERED_STATUSES.map((status) => (
                <div
                  key={status}
                  className="flex items-center justify-between text-sm py-1 border-b border-[#F1F5F9] last:border-b-0"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: STATUS_BAR_COLORS[status] }}
                      aria-hidden="true"
                    />
                    <span className="text-[#0F1E33]">{t.appStatus[status]}</span>
                  </div>
                  <span className="font-mono text-sm font-medium text-[#0B1F3A] tabular-nums">
                    {statusCounts[status]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {!isSignedIn && (
            <div className="pt-2 border-t border-[#DDE3EC] flex items-center justify-between gap-3">
              <p className="text-xs text-[#526277]">{t.dashboard.signInToSave}</p>
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#122E52] transition-colors whitespace-nowrap shrink-0"
              >
                {t.auth.signIn}
              </button>
            </div>
          )}
        </div>

        {/* Recent Applications List */}
        <div className="lg:col-span-7 bg-white border border-[#DDE3EC] rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#DDE3EC]">
            <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
              {t.dashboard.recentApps}
            </h2>
            {applications.length > 0 && (
              <button
                type="button"
                onClick={onOpenApplications}
                className="text-xs font-semibold text-[#0D7377] hover:text-[#095C60] whitespace-nowrap"
              >
                {t.dashboard.viewAll}
              </button>
            )}
          </div>

          {applications.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 space-y-3">
              <ClipboardList className="w-8 h-8 text-[#9AA8BC]" strokeWidth={1.5} />
              <div className="space-y-1">
                <p className="font-display text-sm font-semibold text-[#0B1F3A]">
                  {t.dashboard.noAppsYet}
                </p>
                <p className="text-xs text-[#526277] max-w-sm">{t.dashboard.noAppsHint}</p>
              </div>
              <button
                type="button"
                onClick={() => onBrowseCategory('all')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0D7377] rounded-lg hover:bg-[#095C60] transition-colors"
              >
                <span>{t.dashboard.exploreCta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E9EEF5]">
              {applications.slice(0, 5).map((app) => {
                const matchedScheme = schemes.find((s) => s.id === app.schemeId);
                return (
                  <div
                    key={app.id}
                    className="py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-sm font-semibold text-[#0B1F3A] truncate">
                        {matchedScheme ? matchedScheme.title[language] : app.schemeTitle}
                      </p>
                      <p className="text-xs text-[#526277] mt-0.5">
                        {t.categories[app.category]} · {t.appStatus[app.status]}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        matchedScheme ? onSelectScheme(matchedScheme) : onOpenApplications()
                      }
                      className="text-xs font-medium text-[#0D7377] hover:underline whitespace-nowrap shrink-0"
                    >
                      {t.applications.openScheme}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Featured Scheme Categories */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-[#0B1F3A]">
            {t.dashboard.featuredTitle}
          </h2>
          <button
            type="button"
            onClick={() => onBrowseCategory('all')}
            className="text-xs font-semibold text-[#0D7377] hover:text-[#095C60] inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>{t.dashboard.viewAll}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {ALL_CATEGORIES.map((category) => {
            const count = schemes.filter((s) => s.category === category).length;
            const img = CATEGORY_IMAGES[category];
            return (
              <button
                key={category}
                type="button"
                onClick={() => onBrowseCategory(category)}
                className="group text-left bg-white border border-[#DDE3EC] rounded-xl overflow-hidden hover:border-[#0D7377] transition-colors flex flex-col"
              >
                <div className="h-24 w-full overflow-hidden relative bg-[#0B1F3A]">
                  {img ? (
                    <img
                      src={img}
                      alt={t.categories[category]}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#0B1F3A] to-[#0D7377] flex items-center justify-center text-white/80">
                      <CategoryIcon category={category} className="w-7 h-7" />
                    </div>
                  )}
                </div>
                <div className="p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold text-[#0B1F3A] truncate">
                      {t.categories[category]}
                    </p>
                    <p className="text-xs text-[#526277] tabular-nums">
                      {count} {t.schemesPage.demoRecord.toLowerCase()}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#9AA8BC] group-hover:text-[#0D7377] shrink-0 transition-colors" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
