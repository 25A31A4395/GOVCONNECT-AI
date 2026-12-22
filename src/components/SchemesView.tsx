import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Loader2,
  MessageSquare,
  Search,
  Wand2,
  X,
} from 'lucide-react';
import type { Language, SavedSchemeRecord, Scheme, SchemeCategory } from '../types';
import type { TranslationStrings } from '../data/translations';
import { SchemeVisual } from './SchemeVisual';

interface SchemesViewProps {
  language: Language;
  t: TranslationStrings;
  schemes: Scheme[];
  savedSchemes: SavedSchemeRecord[];
  initialCategory: 'all' | SchemeCategory;
  initialQuery: string;
  onConsumeInitialQuery?: () => void;
  onSelectScheme: (scheme: Scheme) => void;
  onToggleSave: (scheme: Scheme) => void;
  onAskAi?: () => void;
}

const CATEGORIES: Array<'all' | SchemeCategory> = [
  'all',
  'education',
  'agriculture',
  'healthcare',
  'employment',
  'women_welfare',
  'social_welfare',
  'housing',
];

export function SchemesView({
  language,
  t,
  schemes,
  savedSchemes,
  initialCategory,
  initialQuery,
  onConsumeInitialQuery,
  onSelectScheme,
  onToggleSave,
  onAskAi,
}: SchemesViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | SchemeCategory>(initialCategory);
  const [queryText, setQueryText] = useState(initialQuery);
  const [aiMatchIds, setAiMatchIds] = useState<string[] | null>(null);
  const [aiExplanation, setAiExplanation] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (initialQuery.trim()) {
      setQueryText(initialQuery);
      onConsumeInitialQuery?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const savedSet = useMemo(() => new Set(savedSchemes.map((s) => s.schemeId)), [savedSchemes]);

  const runSmartSearch = async (e?: FormEvent) => {
    e?.preventDefault();
    const q = queryText.trim();
    if (!q) {
      setAiMatchIds(null);
      setAiExplanation('');
      return;
    }
    setAiLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          language,
          schemes: schemes.map((s) => ({
            id: s.id,
            title: s.title[language],
            category: t.categories[s.category],
            summary: s.summary[language],
            isDemonstration: true,
          })),
        }),
      });
      const data = (await res.json()) as {
        matchedSchemeIds?: string[];
        explanation?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || t.common.error);
      }
      setAiMatchIds(data.matchedSchemeIds || []);
      setAiExplanation(data.explanation || '');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : t.common.error);
    } finally {
      setAiLoading(false);
    }
  };

  const filteredSchemes = useMemo(() => {
    let list = schemes;
    if (selectedCategory !== 'all') {
      list = list.filter((s) => s.category === selectedCategory);
    }

    if (aiMatchIds !== null) {
      const order = new Map(aiMatchIds.map((id, idx) => [id, idx]));
      return list
        .filter((s) => order.has(s.id))
        .sort((a, b) => (order.get(a.id) ?? 999) - (order.get(b.id) ?? 999));
    }

    const q = queryText.trim().toLowerCase();
    if (!q) return list;

    return list.filter((s) => {
      const haystack = [
        s.title.en,
        s.title.te,
        s.title.hi,
        s.summary.en,
        s.summary.te,
        s.summary.hi,
        s.eligibilitySummary.en,
        t.categories[s.category],
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [schemes, selectedCategory, queryText, aiMatchIds, t]);

  const clearAllFilters = () => {
    setQueryText('');
    setSelectedCategory('all');
    setAiMatchIds(null);
    setAiExplanation('');
    setAiError('');
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3A] tracking-tight">
            {t.schemesPage.title}
          </h1>
          <p className="text-sm text-[#526277] max-w-2xl">{t.schemesPage.subtitle}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <p className="text-xs text-[#526277] tabular-nums">
            {filteredSchemes.length} {t.schemesPage.resultsCount}
          </p>
          {onAskAi && (
            <button
              type="button"
              onClick={onAskAi}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0D7377] bg-white border border-[#CBE6E6] rounded-lg hover:bg-[#EFF8F8] transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{t.hero.askAiButton}</span>
            </button>
          )}
        </div>
      </div>

      {/* Search & Smart Match Bar */}
      <div className="bg-white border border-[#DDE3EC] rounded-xl p-4 space-y-4">
        <form onSubmit={runSmartSearch} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-[#526277] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => {
                setQueryText(e.target.value);
                if (aiMatchIds !== null) {
                  setAiMatchIds(null);
                  setAiExplanation('');
                }
              }}
              placeholder={t.hero.searchPlaceholder}
              className="w-full h-11 pl-10 pr-9 text-sm bg-[#F8FAFC] border border-[#DDE3EC] rounded-lg focus:bg-white focus:border-[#0D7377] focus:outline-none"
            />
            {queryText && (
              <button
                type="button"
                onClick={clearAllFilters}
                aria-label={t.schemesPage.clearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#526277] hover:text-[#0B1F3A]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={aiLoading || !queryText.trim()}
            className="inline-flex items-center justify-center gap-2 h-11 px-5 text-sm font-semibold text-white bg-[#0D7377] rounded-lg hover:bg-[#095C60] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            <span>{aiLoading ? t.schemesPage.aiSearching : t.schemesPage.aiSearchButton}</span>
          </button>
        </form>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 thin-scroll">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0B1F3A] text-white'
                    : 'bg-[#F4F6F9] text-[#526277] hover:text-[#0B1F3A] hover:bg-[#E9EEF5]'
                }`}
              >
                {t.categories[cat]}
              </button>
            );
          })}
        </div>

        {aiExplanation && (
          <p className="text-xs text-[#095C60] bg-[#EFF8F8] border border-[#CBE6E6] rounded-lg px-3.5 py-2.5">
            {t.schemesPage.aiSearchBadge}: {aiExplanation}
          </p>
        )}

        {aiError && (
          <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3.5 py-2.5 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{aiError}</span>
          </p>
        )}
      </div>

      {/* Scheme Grid */}
      {filteredSchemes.length === 0 ? (
        <div className="bg-white border border-[#DDE3EC] rounded-xl py-14 px-6 text-center space-y-3">
          <p className="font-display text-base font-semibold text-[#0B1F3A]">
            {t.schemesPage.noResults}
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#122E52]"
          >
            {t.schemesPage.clearSearch}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSchemes.map((scheme) => {
            const isSaved = savedSet.has(scheme.id);
            return (
              <article
                key={scheme.id}
                className="group bg-white border border-[#DDE3EC] rounded-xl overflow-hidden flex flex-col hover:border-[#0D7377] transition-colors"
              >
                <SchemeVisual
                  category={scheme.category}
                  imagePath={scheme.imagePath}
                  alt={scheme.title[language]}
                  className="h-36 w-full"
                />

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs text-[#526277]">
                      {t.categories[scheme.category]} · {t.common.demoTag}
                    </p>
                    <h2 className="font-display text-base font-semibold text-[#0B1F3A] leading-snug">
                      {scheme.title[language]}
                    </h2>
                    <p className="text-sm text-[#526277] leading-relaxed line-clamp-3">
                      {scheme.summary[language]}
                    </p>
                    <p className="text-xs text-[#095C60] pt-1 leading-snug">
                      {scheme.eligibilitySummary[language]}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E9EEF5]">
                    <button
                      type="button"
                      onClick={() => onToggleSave(scheme)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                        isSaved
                          ? 'border-[#0D7377] bg-[#EFF8F8] text-[#095C60]'
                          : 'border-[#DDE3EC] text-[#526277] hover:text-[#0B1F3A] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-3.5 h-3.5" />
                      ) : (
                        <Bookmark className="w-3.5 h-3.5" />
                      )}
                      <span>{isSaved ? t.schemesPage.saved : t.schemesPage.saveScheme}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectScheme(scheme)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1F3A] hover:text-[#0D7377] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>{t.schemesPage.checkEligibility}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
