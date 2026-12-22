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
    };
  }, []);

  const sendMessage = useCallback(
    async (textToSend: string, activeSchemeId?: string) => {
      const trimmed = textToSend.trim();
      if (!trimmed || loading) return;

      lastUserPromptRef.current = trimmed;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
        timestamp: Date.now(),
      };

      const nextHistory = [
        ...messagesRef.current.filter((m) => m.id !== 'greeting' && !m.error),
        userMsg,
      ]
        .slice(-8)
        .map((m) => ({ role: m.role, text: m.text }));

      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      setLoading(true);
      setVoiceError('');

      try {
        const compactSchemes = schemes.map((s) => ({
          id: s.id,
          title: s.title[language],
          category: t.categories[s.category],
          summary: s.summary[language],
          minAge: s.criteria.minAge,
          maxAge: s.criteria.maxAge,
          maxIncome: s.criteria.maxIncome,
          educationLevel: s.criteria.educationRequired,
          targetGroups: s.criteria.targetCategories,
          documents: s.requiredDocuments[language].slice(0, 6),
          isDemonstration: true,
        }));

        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            language,
            history: nextHistory,
            activeSchemeId,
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

        const data = (await res.json()) as {
          reply?: string;
          recommendedSchemeIds?: string[];
          disclaimerNote?: string;
          suggestedFollowUps?: string[];
          error?: string;
        };

        if (!res.ok) {
          throw new Error(data.error || t.assistant.retryHint);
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
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text: err instanceof Error ? err.message : t.assistant.retryHint,
            error: true,
            timestamp: Date.now(),
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [language, loading, schemes, t, userProfile],
  );

  const retryLast = useCallback(
    async (activeSchemeId?: string) => {
      if (!lastUserPromptRef.current || loading) return;
      await sendMessage(lastUserPromptRef.current, activeSchemeId);
    },
    [loading, sendMessage],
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
