import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChatMessage, Language, Scheme, UserProfile } from '../types';
import type { TranslationStrings } from '../data/translations';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const SPEECH_LANG_MAP: Record<Language, string> = {
  en: 'en-IN',
  te: 'te-IN',
  hi: 'hi-IN',
};

interface UseGovChatOptions {
  language: Language;
  t: TranslationStrings;
  schemes: Scheme[];
  userProfile: UserProfile | null;
}

export interface GovChatController {
  messages: ChatMessage[];
  input: string;
  setInput: (val: string) => void;
  loading: boolean;
  listening: boolean;
  voiceError: string;
  sendMessage: (textToSend: string, activeSchemeId?: string) => Promise<void>;
  retryLast: (activeSchemeId?: string) => Promise<void>;
  toggleVoice: (onTranscript?: (text: string) => void, activeSchemeId?: string) => void;
  clearChat: () => void;
}

export function useGovChat({
  language,
  t,
  schemes,
  userProfile,
}: UseGovChatOptions): GovChatController {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'greeting',
      role: 'assistant',
      text: t.assistant.greeting,
      disclaimerNote: t.assistant.disclaimer,
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const inFlightRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const lastLangRef = useRef<Language>(language);
  const lastUserPromptRef = useRef<string>('');
  const messagesRef = useRef<ChatMessage[]>(messages);
  messagesRef.current = messages;

  // Keep greeting localized when switching language before conversation starts
  useEffect(() => {
    if (lastLangRef.current !== language) {
      lastLangRef.current = language;
      setMessages((prev) =>
        prev.length === 1 && prev[0].id === 'greeting'
          ? [
              {
                id: 'greeting',
                role: 'assistant',
                text: t.assistant.greeting,
                disclaimerNote: t.assistant.disclaimer,
                timestamp: Date.now(),
              },
            ]
          : prev,
      );
    }
  }, [language, t]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      abortRef.current?.abort();
    };
  }, []);

  const sendMessage = useCallback(
    async (textToSend: string, activeSchemeId?: string) => {
      const trimmed = textToSend.trim();
      if (!trimmed || inFlightRef.current) return;

      inFlightRef.current = true;
      lastUserPromptRef.current = trimmed;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed.slice(0, 2900),
        timestamp: Date.now(),
      };

      const nextHistory = [
        ...messagesRef.current.filter((m) => m.id !== 'greeting' && !m.error),
        userMsg,
      ]
        .slice(-10)
        .map((m) => ({ role: m.role, text: m.text.slice(0, 3500) }));

      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      setLoading(true);
      setVoiceError('');

      try {
        const compactSchemes = schemes.map((s) => ({
          id: s.id.slice(0, 100),
          title: s.title[language].slice(0, 220),
          category: t.categories[s.category].slice(0, 80),
          summary: s.summary[language].slice(0, 900),
          minAge: s.criteria.minAge,
          maxAge: s.criteria.maxAge,
          maxIncome: s.criteria.maxIncome,
          educationLevel: s.criteria.educationRequired,
          targetGroups: s.criteria.targetCategories,
          documents: s.requiredDocuments[language].slice(0, 6).map((d) => d.slice(0, 180)),
          isDemonstration: true,
        }));

        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            message: trimmed.slice(0, 2900),
            language,
            history: nextHistory,
            activeSchemeId: activeSchemeId?.slice(0, 100),
            userProfile: userProfile
              ? {
                  age: userProfile.age,
                  annualIncome: userProfile.annualIncome,
                  education: userProfile.education,
                  category: userProfile.category,
                  state: userProfile.state,
                  occupation: userProfile.occupation,
                  gender: userProfile.gender,
                }
              : undefined,
            schemes: compactSchemes,
          }),
        });

        let data: {
          reply?: string;
          recommendedSchemeIds?: string[];
          disclaimerNote?: string;
          suggestedFollowUps?: string[];
          error?: string;
        } = {};

        try {
          data = await res.json();
        } catch {
          throw new Error(t.assistant.retryHint);
        }

        if (!res.ok) {
          throw new Error(data.error || t.assistant.retryHint);
        }

        if (!data.reply || !data.reply.trim()) {
          throw new Error(t.assistant.retryHint);
        }

        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: data.reply || '',
            disclaimerNote: data.disclaimerNote || t.assistant.disclaimer,
            recommendedSchemeIds: data.recommendedSchemeIds || [],
            suggestedFollowUps: data.suggestedFollowUps || [],
            timestamp: Date.now(),
          },
        ]);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        const message =
          err instanceof Error && err.message
            ? err.message
            : t.assistant.retryHint;
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text: message,
            error: true,
            timestamp: Date.now(),
          },
        ]);
      } finally {
        if (abortRef.current === controller) {
          inFlightRef.current = false;
          setLoading(false);
        }
      }
    },
    [language, schemes, t, userProfile],
  );

  const retryLast = useCallback(
    async (activeSchemeId?: string) => {
      if (!lastUserPromptRef.current || inFlightRef.current) return;
      await sendMessage(lastUserPromptRef.current, activeSchemeId);
    },
    [sendMessage],
  );

  const toggleVoice = useCallback(
    (onTranscript?: (text: string) => void, activeSchemeId?: string) => {
      setVoiceError('');
      if (listening) {
        recognitionRef.current?.stop();
        setListening(false);
        return;
      }

      const win = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

      if (!SpeechCtor) {
        setVoiceError(t.assistant.voiceUnsupported);
        return;
      }

      try {
        const recognition = new SpeechCtor();
        recognition.lang = SPEECH_LANG_MAP[language];
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;
        recognition.continuous = false;

        let finalTranscript = '';

        recognition.onresult = (event) => {
          let combined = '';
          for (let i = 0; i < event.results.length; i++) {
            const item = event.results[i];
            if (item && item[0]) {
              combined += item[0].transcript;
              if (item.isFinal) {
                finalTranscript = combined;
              }
            }
          }
          setInput(combined);
          onTranscript?.(combined);
        };

        recognition.onerror = (ev) => {
          setListening(false);
          if (ev.error === 'not-allowed') {
            setVoiceError('Microphone access was denied. Enable microphone permission in your browser.');
          } else if (ev.error !== 'aborted') {
            setVoiceError(t.assistant.voiceUnsupported);
          }
        };

        recognition.onend = () => {
          setListening(false);
          if (finalTranscript.trim()) {
            void sendMessage(finalTranscript, activeSchemeId);
          }
        };

        recognitionRef.current = recognition;
        setListening(true);
        recognition.start();
      } catch {
        setListening(false);
        setVoiceError(t.assistant.voiceUnsupported);
      }
    },
    [language, listening, sendMessage, t],
  );

  const clearChat = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    inFlightRef.current = false;
    lastUserPromptRef.current = '';
    recognitionRef.current?.stop();
    setListening(false);
    setLoading(false);
    setMessages([
      {
        id: 'greeting',
        role: 'assistant',
        text: t.assistant.greeting,
        disclaimerNote: t.assistant.disclaimer,
        timestamp: Date.now(),
      },
    ]);
    setVoiceError('');
    setInput('');
  }, [t]);

  return {
    messages,
    input,
    setInput,
    loading,
    listening,
    voiceError,
    sendMessage,
    retryLast,
    toggleVoice,
    clearChat,
  };
}
