import { useEffect, useRef, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Maximize2,
  MessageSquare,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { Language, Scheme, UserProfile } from '../types';
import type { TranslationStrings } from '../data/translations';
import type { GovChatController } from '../hooks/useGovChat';
import { CategoryIcon } from './SchemeVisual';

interface FloatingChatbotProps {
  open: boolean;
  language: Language;
  t: TranslationStrings;
  schemes: Scheme[];
  userProfile: UserProfile | null;
  activeScheme: Scheme | null;
  chat: GovChatController;
  onToggleOpen: (next: boolean) => void;
  onClearActiveScheme: () => void;
  onSelectScheme: (scheme: Scheme) => void;
  onExpandFullPage: () => void;
}

const CONTEXT_UI_LABELS: Record<
  Language,
  {
    askingAbout: string;
    profileActive: string;
    expandFull: string;
    openButton: string;
    closeButton: string;
    retry: string;
    contextualPrompts: (title: string) => string[];
  }
> = {
  en: {
    askingAbout: 'Viewing scheme',
    profileActive: 'Profile active',
    expandFull: 'Open full view',
    openButton: 'Ask AI',
    closeButton: 'Close chat',
    retry: 'Retry',
    contextualPrompts: (title) => [
      `Am I eligible for ${title} based on my profile?`,
      `What documents are required for ${title}?`,
      `How do I apply on the official portal for ${title}?`,
    ],
  },
  te: {
    askingAbout: 'ప్రస్తుత పథకం',
    profileActive: 'ప్రొఫైల్ జతచేయబడింది',
    expandFull: 'పూర్తి పేజీలో తెరవండి',
    openButton: 'ఏఐ సహాయం',
    closeButton: 'చాట్ మూసివేయి',
    retry: 'మళ్లీ ప్రయత్నించండి',
    contextualPrompts: (title) => [
      `నా ప్రొఫైల్ ప్రకారం ${title} కు నాకు అర్హత ఉందా?`,
      `${title} కోసం ఏ పత్రాలు అవసరం?`,
      `${title} కు అధికారిక పోర్టల్‌లో ఎలా దరఖాస్తు చేయాలి?`,
    ],
  },
  hi: {
    askingAbout: 'वर्तमान योजना',
    profileActive: 'प्रोफ़ाइल सक्रिय',
    expandFull: 'पूर्ण दृश्य खोलें',
    openButton: 'एआई मदद',
    closeButton: 'चैट बंद करें',
    retry: 'पुनः प्रयास करें',
    contextualPrompts: (title) => [
      `क्या मेरी प्रोफ़ाइल के अनुसार मैं ${title} के लिए पात्र हूँ?`,
      `${title} के लिए कौन-से दस्तावेज़ आवश्यक हैं?`,
      `${title} के लिए आधिकारिक पोर्टल पर आवेदन कैसे करें?`,
    ],
  },
};

export function FloatingChatbot({
  open,
  language,
  t,
  schemes,
  userProfile,
  activeScheme,
  chat,
  onToggleOpen,
  onClearActiveScheme,
  onSelectScheme,
  onExpandFullPage,
}: FloatingChatbotProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const labels = CONTEXT_UI_LABELS[language];

  useEffect(() => {
    if (open) {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
      const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
      return () => window.clearTimeout(timer);
    }
  }, [open, chat.messages, chat.loading]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void chat.sendMessage(chat.input, activeScheme?.id);
  };

  const findScheme = (id: string) => schemes.find((s) => s.id === id);

  const hasProfileDetails = Boolean(
    userProfile &&
      (userProfile.age !== undefined ||
        userProfile.annualIncome !== undefined ||
        userProfile.education ||
        userProfile.category ||
        userProfile.occupation ||
        userProfile.state ||
        userProfile.gender),
  );

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3 pointer-events-none">
      {/* Chat Window */}
      {open && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label={t.assistant.title}
          className="pointer-events-auto w-[calc(100vw-2.5rem)] sm:w-[400px] h-[540px] max-h-[80vh] bg-white border border-[#DDE3EC] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#0B1F3A] text-white px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#E5C16A] shrink-0" />
                <h2 className="font-display text-sm font-semibold truncate">
                  {t.assistant.title}
                </h2>
              </div>
              <p className="text-[11px] text-[#DCE5F2] mt-0.5 truncate">
                {language === 'en' ? 'English' : language === 'te' ? 'తెలుగు' : 'हिन्दी'}
                {hasProfileDetails ? ` · ${labels.profileActive}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={chat.clearChat}
                title={t.assistant.clearChat}
                aria-label={t.assistant.clearChat}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#DCE5F2] hover:text-white hover:bg-white/10 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onExpandFullPage}
                title={labels.expandFull}
                aria-label={labels.expandFull}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#DCE5F2] hover:text-white hover:bg-white/10 transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onToggleOpen(false)}
                title={labels.closeButton}
                aria-label={labels.closeButton}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#DCE5F2] hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Active Scheme Context Strip (when inspecting a scheme) */}
          {activeScheme && (
            <div className="px-3.5 py-2 bg-[#EFF8F8] border-b border-[#CBE6E6] flex items-center justify-between gap-2 text-xs text-[#095C60] shrink-0">
              <span className="truncate">
                {labels.askingAbout}: <strong className="font-semibold">{activeScheme.title[language]}</strong>
              </span>
              <button
                type="button"
                onClick={onClearActiveScheme}
                aria-label={t.schemesPage.clearSearch}
                className="p-0.5 rounded hover:bg-[#CBE6E6]/60 shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Message Feed */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto thin-scroll p-4 space-y-4 bg-[#F8FAFC]"
          >
            {chat.messages.map((msg) => {
              const isUser = msg.role === 'user';
              const recSchemes = (msg.recommendedSchemeIds || [])
                .map(findScheme)
                .filter((s): s is Scheme => Boolean(s));

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-2`}
                >
                  <div
                    className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? 'bg-[#0B1F3A] text-white'
                        : msg.error
                          ? 'bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B]'
                          : 'bg-white border border-[#DDE3EC] text-[#0F1E33]'
                    }`}
                  >
                    {msg.error && (
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="flex items-center gap-1.5 font-semibold text-xs">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          {t.common.error}
                        </span>
                        <button
                          type="button"
                          onClick={() => void chat.retryLast(activeScheme?.id)}
                          className="underline font-semibold text-[11px]"
                        >
                          {labels.retry}
                        </button>
                      </div>
                    )}
                    <p>{msg.text}</p>
                    {msg.disclaimerNote && !isUser && !msg.error && (
                      <p className="mt-2 pt-1.5 border-t border-[#E9EEF5] text-[11px] text-[#526277] flex items-start gap-1">
                        <ShieldCheck className="w-3 h-3 shrink-0 mt-0.5 text-[#0D7377]" />
                        <span>{msg.disclaimerNote}</span>
                      </p>
                    )}
                  </div>

                  {/* Clickable recommended demonstration schemes */}
                  {recSchemes.length > 0 && (
                    <div className="w-full max-w-[92%] space-y-1.5">
                      <p className="text-[11px] font-medium text-[#526277]">
                        {t.assistant.recommendedSchemes}
                      </p>
                      <div className="space-y-1.5">
                        {recSchemes.map((scheme) => (
                          <button
                            key={scheme.id}
                            type="button"
                            onClick={() => onSelectScheme(scheme)}
                            className="w-full text-left p-2.5 rounded-lg bg-white border border-[#DDE3EC] hover:border-[#0D7377] transition-colors flex items-center justify-between gap-2 group"
                          >
                            <div className="min-w-0 flex items-center gap-2">
                              <CategoryIcon
                                category={scheme.category}
                                className="w-3.5 h-3.5 text-[#0D7377] shrink-0"
                              />
                              <span className="text-xs font-semibold text-[#0B1F3A] truncate">
                                {scheme.title[language]}
                              </span>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-[#0D7377] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Follow-up suggestions */}
                  {!isUser && msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 max-w-[92%]">
                      {msg.suggestedFollowUps.map((prompt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => void chat.sendMessage(prompt, activeScheme?.id)}
                          className="text-left px-2.5 py-1 text-[11px] text-[#0B1F3A] bg-white border border-[#DDE3EC] rounded-md hover:border-[#0D7377] hover:text-[#0D7377] transition-colors"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {chat.loading && (
              <div className="flex items-center gap-2 text-xs text-[#526277] bg-white border border-[#DDE3EC] rounded-xl px-3 py-2 w-fit">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0D7377]" />
                <span>{t.assistant.thinking}</span>
              </div>
            )}

            {/* Contextual or General Starter Suggestions */}
            {!chat.loading && (chat.messages.length === 1 || activeScheme) && (
              <div className="pt-1 space-y-1.5">
                <p className="text-[11px] font-medium text-[#526277]">
                  {t.assistant.quickPromptsTitle}
                </p>
                <div className="space-y-1.5">
                  {(activeScheme
                    ? labels.contextualPrompts(activeScheme.title[language])
                    : t.assistant.quickPrompts.slice(0, 3)
                  ).map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => void chat.sendMessage(prompt, activeScheme?.id)}
                      className="w-full text-left px-3 py-2 text-xs text-[#0F1E33] bg-white border border-[#DDE3EC] rounded-lg hover:border-[#0D7377] hover:bg-[#EFF8F8]/60 transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <div className="border-t border-[#DDE3EC] bg-white p-3 space-y-1.5 shrink-0">
            {chat.voiceError && (
              <p className="text-[11px] text-[#991B1B] flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{chat.voiceError}</span>
              </p>
            )}
            {chat.listening && (
              <p className="text-[11px] font-medium text-[#0D7377] flex items-center gap-1.5">
                <Mic className="w-3 h-3 shrink-0" />
                <span>{t.assistant.voiceListening}</span>
              </p>
            )}
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => chat.toggleVoice(undefined, activeScheme?.id)}
                title={chat.listening ? t.assistant.voiceStop : t.assistant.voiceStart}
                aria-label={chat.listening ? t.assistant.voiceStop : t.assistant.voiceStart}
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                  chat.listening
                    ? 'bg-[#0D7377] border-[#0D7377] text-white'
                    : 'bg-[#F8FAFC] border-[#DDE3EC] text-[#0B1F3A] hover:border-[#0D7377] hover:text-[#0D7377]'
                }`}
              >
                {chat.listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                ref={inputRef}
                type="text"
                value={chat.input}
                onChange={(e) => chat.setInput(e.target.value)}
                placeholder={t.assistant.placeholder}
                disabled={chat.loading}
                maxLength={1500}
                className="flex-1 min-w-0 h-10 px-3 text-xs sm:text-sm bg-[#F8FAFC] border border-[#DDE3EC] rounded-lg focus:bg-white focus:border-[#0D7377] focus:outline-none disabled:opacity-60"
              />

              <button
                type="submit"
                disabled={chat.loading || !chat.input.trim()}
                aria-label={t.assistant.send}
                className="w-10 h-10 rounded-lg flex items-center justify-center bg-[#0B1F3A] text-white hover:bg-[#122E52] transition-colors disabled:opacity-45 shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>
      )}

      {/* Persistent Floating Action Button */}
      <button
        type="button"
        onClick={() => onToggleOpen(!open)}
        aria-label={open ? labels.closeButton : labels.openButton}
        aria-expanded={open}
        className={`pointer-events-auto inline-flex items-center gap-2.5 h-12 sm:h-13 rounded-full shadow-lg border transition-colors whitespace-nowrap ${
          open
            ? 'px-4 bg-[#0B1F3A] border-[#0B1F3A] text-white hover:bg-[#122E52]'
            : 'px-5 bg-[#0D7377] border-[#095C60] text-white hover:bg-[#095C60]'
        }`}
      >
        {open ? <X className="w-4 h-4 shrink-0" /> : <MessageSquare className="w-4 h-4 shrink-0" />}
        <span className="font-display text-sm font-semibold">
          {open ? labels.closeButton : labels.openButton}
        </span>
      </button>
    </div>
  );
}
