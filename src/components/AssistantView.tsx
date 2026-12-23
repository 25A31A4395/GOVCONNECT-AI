import { useEffect, useRef, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  ShieldCheck,
} from 'lucide-react';
import type { Language, Scheme } from '../types';
import type { TranslationStrings } from '../data/translations';
import type { GovChatController } from '../hooks/useGovChat';
import { CategoryIcon } from './SchemeVisual';

interface AssistantViewProps {
  language: Language;
  t: TranslationStrings;
  schemes: Scheme[];
  chat: GovChatController;
  initialPrompt?: string;
  onConsumeInitialPrompt?: () => void;
  onSelectScheme: (scheme: Scheme) => void;
}

export function AssistantView({
  language,
  t,
  schemes,
  chat,
  initialPrompt,
  onConsumeInitialPrompt,
  onSelectScheme,
}: AssistantViewProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [chat.messages, chat.loading]);

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      const prompt = initialPrompt;
      onConsumeInitialPrompt?.();
      void chat.sendMessage(prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void chat.sendMessage(chat.input);
  };

  const findScheme = (id: string) => schemes.find((s) => s.id === id);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3A] tracking-tight">
            {t.assistant.title}
          </h1>
          <p className="text-sm text-[#526277] max-w-2xl">{t.assistant.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={chat.clearChat}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#526277] bg-white border border-[#DDE3EC] rounded-lg hover:text-[#0B1F3A] hover:bg-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t.assistant.clearChat}</span>
        </button>
      </div>

      {/* Main chat frame */}
      <div className="bg-white border border-[#DDE3EC] rounded-xl overflow-hidden flex flex-col min-h-[540px] max-h-[72vh]">
        {/* Message Feed */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto thin-scroll p-5 sm:p-6 space-y-5">
          {chat.messages.map((msg) => {
            const isUser = msg.role === 'user';
            const recSchemes = (msg.recommendedSchemeIds || [])
              .map(findScheme)
              .filter((s): s is Scheme => Boolean(s));

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-2.5`}
              >
                <div
                  className={`max-w-[90%] sm:max-w-[78%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-[#0B1F3A] text-white'
                      : msg.error
                        ? 'bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B]'
                        : 'bg-[#F4F6F9] border border-[#DDE3EC] text-[#0F1E33]'
                  }`}
                >
                  {msg.error && (
                    <div className="flex items-center justify-between gap-2 font-semibold mb-1 text-xs">
                      <span className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{t.common.error}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => void chat.retryLast()}
                        className="underline font-semibold"
                      >
                        {language === 'te' ? 'మళ్లీ ప్రయత్నించండి' : language === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
                      </button>
                    </div>
                  )}
                  <p>{msg.text}</p>
                  {msg.disclaimerNote && !isUser && !msg.error && (
                    <p className="mt-2.5 pt-2 border-t border-[#DDE3EC] text-xs text-[#526277] flex items-start gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0D7377]" />
                      <span>{msg.disclaimerNote}</span>
                    </p>
                  )}
                </div>

                {/* Recommended scheme cards */}
                {recSchemes.length > 0 && (
                  <div className="w-full max-w-[92%] sm:max-w-[82%] space-y-2">
                    <p className="text-xs font-medium text-[#526277]">
                      {t.assistant.recommendedSchemes}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {recSchemes.map((scheme) => (
                        <button
                          key={scheme.id}
                          type="button"
                          onClick={() => onSelectScheme(scheme)}
                          className="text-left p-3.5 rounded-lg bg-white border border-[#DDE3EC] hover:border-[#0D7377] transition-colors flex flex-col justify-between gap-2 group"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 text-xs text-[#0D7377]">
                              <CategoryIcon category={scheme.category} className="w-3.5 h-3.5" />
                              <span>{t.categories[scheme.category]}</span>
                            </div>
                            <p className="font-display text-sm font-semibold text-[#0B1F3A] leading-snug">
                              {scheme.title[language]}
                            </p>
                            <p className="text-xs text-[#526277] line-clamp-2">
                              {scheme.summary[language]}
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D7377] group-hover:translate-x-0.5 transition-transform">
                            {t.schemesPage.checkEligibility}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Follow-up prompts */}
                {!isUser && msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1 max-w-[90%]">
                    {msg.suggestedFollowUps.map((prompt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => void chat.sendMessage(prompt)}
                        className="text-left px-3 py-1.5 text-xs text-[#0B1F3A] bg-white border border-[#DDE3EC] rounded-lg hover:border-[#0D7377] hover:text-[#0D7377] transition-colors"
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
            <div className="flex items-center gap-2.5 text-sm text-[#526277] bg-[#F4F6F9] border border-[#DDE3EC] rounded-xl px-4 py-3 w-fit">
              <Loader2 className="w-4 h-4 animate-spin text-[#0D7377]" />
              <span>{t.assistant.thinking}</span>
            </div>
          )}

          {/* Quick prompts when chat only has greeting */}
          {chat.messages.length === 1 && !chat.loading && (
            <div className="pt-2 space-y-2.5">
              <p className="text-xs font-medium text-[#526277]">{t.assistant.quickPromptsTitle}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {t.assistant.quickPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => void chat.sendMessage(prompt)}
                    className="text-left px-3.5 py-2.5 text-xs sm:text-sm text-[#0F1E33] bg-[#F8FAFC] border border-[#DDE3EC] rounded-lg hover:border-[#0D7377] hover:bg-[#EFF8F8]/50 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="border-t border-[#DDE3EC] bg-[#F8FAFC] p-4 space-y-2">
          {chat.voiceError && (
            <p className="text-xs text-[#991B1B] flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{chat.voiceError}</span>
            </p>
          )}
          {chat.listening && (
            <p className="text-xs font-medium text-[#0D7377] flex items-center gap-2">
              <Mic className="w-3.5 h-3.5 shrink-0" />
              <span>{t.assistant.voiceListening}</span>
            </p>
          )}
          <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => chat.toggleVoice()}
              title={chat.listening ? t.assistant.voiceStop : t.assistant.voiceStart}
              aria-label={chat.listening ? t.assistant.voiceStop : t.assistant.voiceStart}
              className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                chat.listening
                  ? 'bg-[#0D7377] border-[#0D7377] text-white'
                  : 'bg-white border-[#DDE3EC] text-[#0B1F3A] hover:border-[#0D7377] hover:text-[#0D7377]'
              }`}
            >
              {chat.listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              type="text"
              value={chat.input}
              onChange={(e) => chat.setInput(e.target.value)}
              placeholder={t.assistant.placeholder}
              disabled={chat.loading}
              maxLength={1500}
              className="flex-1 min-w-0 h-11 px-4 text-sm bg-white border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={chat.loading || !chat.input.trim()}
              className="inline-flex items-center justify-center gap-2 h-11 px-5 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#122E52] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">{t.assistant.send}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
