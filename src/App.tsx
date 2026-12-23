import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  sendEmailVerification,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AlertTriangle,
  ExternalLink,
  Globe,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import type {
  ApplicationRecord,
  ApplicationStatus,
  EligibilityStatus,
  Language,
  SavedSchemeRecord,
  Scheme,
  SchemeCategory,
  UserProfile,
} from './types';
import { TRANSLATIONS } from './data/translations';
import { SCHEMES_CATALOG } from './data/schemes';
import {
  auth,
  clampString,
  db,
  handleFirestoreError,
  OperationType,
  sanitizeId,
  testConnection,
} from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthModal, type OtpSessionPayload } from './components/AuthModal';
import { EligibilityDrawer } from './components/EligibilityDrawer';
import { DashboardView } from './components/DashboardView';
import { SchemesView } from './components/SchemesView';
import { AssistantView } from './components/AssistantView';
import { ApplicationsView } from './components/ApplicationsView';
import { ProfileView } from './components/ProfileView';
import { FloatingChatbot } from './components/FloatingChatbot';
import { useGovChat } from './hooks/useGovChat';

type ActiveRoute = 'overview' | 'schemes' | 'assistant' | 'applications' | 'profile';

const LANG_OPTIONS: Array<{ code: Language; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'hi', label: 'हिन्दी' },
];

function GovConnectApp() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem('govconnect_lang');
      if (saved === 'en' || saved === 'te' || saved === 'hi') return saved;
    } catch {
      // ignore storage errors
    }
    return 'en';
  });

  const [route, setRoute] = useState<ActiveRoute>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [otpToken, setOtpToken] = useState<string | null>(null);
  const [otpUser, setOtpUser] = useState<OtpSessionPayload['user'] | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [savedSchemes, setSavedSchemes] = useState<SavedSchemeRecord[]>([]);
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'register' | 'otp'>('signin');
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
  const [schemeFilterCategory, setSchemeFilterCategory] = useState<'all' | SchemeCategory>('all');
  const [schemeInitialQuery, setSchemeInitialQuery] = useState('');
  const [assistantInitialPrompt, setAssistantInitialPrompt] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatContextScheme, setChatContextScheme] = useState<Scheme | null>(null);
  const [toast, setToast] = useState<{ text: string; tone: 'info' | 'error' } | null>(null);

  const isSignedIn = Boolean(user || (otpToken && otpUser));
  const activeEmail = user?.email || otpUser?.email || null;

  const t = TRANSLATIONS[language];

  const chat = useGovChat({
    language,
    t,
    schemes: SCHEMES_CATALOG,
    userProfile,
  });

  const showToast = (text: string, tone: 'info' | 'error' = 'info') => {
    setToast({ text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3800);
  };

  const otpFetch = async (path: string, init: RequestInit = {}) => {
    if (!otpToken) throw new Error('Session expired. Please sign in again.');
    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${otpToken}`);
    if (init.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    const res = await fetch(path, { ...init, headers });
    if (res.status === 401) {
      setOtpToken(null);
      setOtpUser(null);
      setUserProfile(null);
      setSavedSchemes([]);
      setApplications([]);
      throw new Error('Your OTP session expired. Please sign in again.');
    }
    return res;
  };

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    try {
      window.localStorage.setItem('govconnect_lang', lang);
    } catch {
      // ignore storage errors
    }
    if (user && user.emailVerified && userProfile) {
      const ref = doc(db, 'users', user.uid);
      updateDoc(ref, {
        preferredLanguage: lang,
        updatedAt: serverTimestamp(),
      }).catch(() => {
        // non-blocking preference sync
      });
    } else if (otpToken && userProfile) {
      void otpFetch('/api/session/profile', {
        method: 'PUT',
        body: JSON.stringify({
          displayName: userProfile.displayName || otpUser?.displayName || 'Citizen',
          preferredLanguage: lang,
          age: userProfile.age,
          annualIncome: userProfile.annualIncome,
          education: userProfile.education || '',
          category: userProfile.category || '',
          state: userProfile.state || '',
          occupation: userProfile.occupation || '',
          gender: userProfile.gender || '',
        }),
      }).catch(() => {
        // non-blocking preference sync
      });
    }
  };

  // Boot connectivity check + Auth state listener
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setOtpToken(null);
        setOtpUser(null);
      } else {
        setUserProfile((prev) => (prev?.uid.startsWith('otp-') ? prev : null));
        setSavedSchemes((prev) => (prev.some((s) => s.ownerId.startsWith('otp-')) ? prev : []));
        setApplications((prev) => (prev.some((a) => a.ownerId.startsWith('otp-')) ? prev : []));
      }
    });
    return unsub;
  }, []);

  // Ensure owner profile document exists & subscribe to profile, saved schemes, and applications
  useEffect(() => {
    if (!authReady || !user) return;
    const uid = user.uid;
    const userDocRef = doc(db, 'users', uid);
    let cancelled = false;

    const ensureProfile = async () => {
      try {
        const snap = await getDoc(userDocRef);
        if (cancelled) return;
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setUserProfile(data);
          if (
            data.preferredLanguage === 'en' ||
            data.preferredLanguage === 'te' ||
            data.preferredLanguage === 'hi'
          ) {
            setLanguage(data.preferredLanguage);
          }
        } else if (user.emailVerified) {
          const initialName = clampString(
            user.displayName || user.email?.split('@')[0] || 'Citizen',
            100,
          );
          const initialEmail = clampString(user.email || '', 160);
          await setDoc(userDocRef, {
            uid,
            displayName: initialName,
            email: initialEmail,
            preferredLanguage: language,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          if (!cancelled) {
            setUserProfile({
              uid,
              displayName: initialName,
              email: initialEmail,
              preferredLanguage: language,
            });
          }
        }
      } catch (err) {
        console.error('Profile initialization error:', err);
      }
    };

    void ensureProfile();

    const savedPath = `users/${uid}/savedSchemes`;
    const savedQuery = query(
      collection(db, savedPath),
      where('ownerId', '==', uid),
      limit(50),
    );
    const unsubSaved = onSnapshot(
      savedQuery,
      (snapshot) => {
        const items: SavedSchemeRecord[] = snapshot.docs.map(
          (d) => d.data() as SavedSchemeRecord,
        );
        setSavedSchemes(items);
      },
      (error) => {
        if ((error as { code?: string })?.code === 'unavailable') {
          console.warn('Firestore saved schemes listener temporarily unavailable.');
          return;
        }
        handleFirestoreError(error, OperationType.LIST, savedPath);
      },
    );

    const appsPath = `users/${uid}/applications`;
    const appsQuery = query(
      collection(db, appsPath),
      where('ownerId', '==', uid),
      limit(50),
    );
    const unsubApps = onSnapshot(
      appsQuery,
      (snapshot) => {
        const items: ApplicationRecord[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ApplicationRecord, 'id'>),
        }));
        setApplications(items);
      },
      (error) => {
        if ((error as { code?: string })?.code === 'unavailable') {
          console.warn('Firestore applications listener temporarily unavailable.');
          return;
        }
        handleFirestoreError(error, OperationType.LIST, appsPath);
      },
    );

    return () => {
      cancelled = true;
      unsubSaved();
      unsubApps();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, user?.uid, user?.emailVerified]);

  const ensureUserDocBeforeWrite = async (): Promise<User | null> => {
    if (!user) {
      setAuthModalMode('signin');
      setAuthModalOpen(true);
      return null;
    }
    if (!user.emailVerified) {
      showToast(t.auth.verifyEmailBanner, 'error');
      return null;
    }
    const userDocRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userDocRef);
    if (!snap.exists()) {
      await setDoc(userDocRef, {
        uid: user.uid,
        displayName: clampString(
          user.displayName || user.email?.split('@')[0] || 'Citizen',
          100,
        ),
        email: clampString(user.email || '', 160),
        preferredLanguage: language,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return user;
  };

  const handleOtpSuccess = (payload: OtpSessionPayload) => {
    setOtpToken(payload.token);
    setOtpUser(payload.user);
    setUserProfile(payload.profile);
    setSavedSchemes(payload.savedSchemes);
    setApplications(payload.applications);
    if (
      payload.profile.preferredLanguage === 'en' ||
      payload.profile.preferredLanguage === 'te' ||
      payload.profile.preferredLanguage === 'hi'
    ) {
      setLanguage(payload.profile.preferredLanguage);
    }
    setRoute('overview');
    showToast(`Signed in as ${payload.user.displayName}`);
  };

  const handleSaveScheme = async (scheme: Scheme, result: EligibilityStatus = 'unchecked') => {
    if (otpToken && otpUser) {
      const schemeId = sanitizeId(scheme.id, 80);
      const alreadySaved = savedSchemes.some((s) => s.schemeId === schemeId);
      try {
        if (alreadySaved && result === 'unchecked') {
          const res = await otpFetch(`/api/session/saved/${schemeId}`, { method: 'DELETE' });
          if (!res.ok) throw new Error('Could not remove saved scheme.');
          setSavedSchemes((prev) => prev.filter((s) => s.schemeId !== schemeId));
          showToast(`${t.applications.remove}: ${scheme.title[language]}`);
        } else {
          const res = await otpFetch(`/api/session/saved/${schemeId}`, {
            method: 'PUT',
            body: JSON.stringify({
              schemeTitle: clampString(scheme.title.en, 160),
              category: scheme.category,
              eligibilityResult: result,
            }),
          });
          const data = (await res.json()) as { savedScheme?: SavedSchemeRecord; error?: string };
          if (!res.ok || !data.savedScheme) throw new Error(data.error || 'Could not save scheme.');
          setSavedSchemes((prev) => {
            const rest = prev.filter((s) => s.schemeId !== schemeId);
            return [...rest, data.savedScheme!];
          });
          showToast(`${t.schemesPage.saved}: ${scheme.title[language]}`);
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : t.common.error, 'error');
      }
      return;
    }

    const activeUser = await ensureUserDocBeforeWrite();
    if (!activeUser) return;
    const schemeId = sanitizeId(scheme.id, 80);
    const path = `users/${activeUser.uid}/savedSchemes/${schemeId}`;
    const alreadySaved = savedSchemes.some((s) => s.schemeId === schemeId);

    try {
      if (alreadySaved && result === 'unchecked') {
        await deleteDoc(doc(db, path));
        showToast(`${t.applications.remove}: ${scheme.title[language]}`);
      } else if (alreadySaved) {
        await updateDoc(doc(db, path), {
          schemeTitle: clampString(scheme.title.en, 160),
          category: scheme.category,
          eligibilityResult: result,
        });
        showToast(`${t.schemesPage.saved}: ${scheme.title[language]}`);
      } else {
        await setDoc(doc(db, path), {
          ownerId: activeUser.uid,
          schemeId,
          schemeTitle: clampString(scheme.title.en, 160),
          category: scheme.category,
          eligibilityResult: result,
          savedAt: serverTimestamp(),
        });
        showToast(`${t.schemesPage.saved}: ${scheme.title[language]}`);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleRemoveSaved = async (schemeId: string) => {
    const safeId = sanitizeId(schemeId, 80);
    if (otpToken && otpUser) {
      try {
        const res = await otpFetch(`/api/session/saved/${safeId}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Could not remove saved scheme.');
        setSavedSchemes((prev) => prev.filter((s) => s.schemeId !== safeId));
        showToast(t.applications.remove);
      } catch (err) {
        showToast(err instanceof Error ? err.message : t.common.error, 'error');
      }
      return;
    }
    if (!user) return;
    const path = `users/${user.uid}/savedSchemes/${safeId}`;
    try {
      await deleteDoc(doc(db, path));
      showToast(t.applications.remove);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleTrackApplication = async (
    scheme: Scheme,
    eligibilityResult: EligibilityStatus,
  ) => {
    const existing = applications.find((a) => a.schemeId === scheme.id);
    if (existing) {
      setSelectedScheme(null);
      setRoute('applications');
      return;
    }

    if (otpToken && otpUser) {
      const appId = sanitizeId(`app-${scheme.id}`, 80);
      try {
        const res = await otpFetch(`/api/session/applications/${appId}`, {
          method: 'PUT',
          body: JSON.stringify({
            schemeId: sanitizeId(scheme.id, 80),
            schemeTitle: clampString(scheme.title.en, 160),
            category: scheme.category,
            status: 'not_started',
            eligibilityStatus: eligibilityResult,
            notes: '',
            referenceNumber: '',
          }),
        });
        const data = (await res.json()) as { application?: ApplicationRecord; error?: string };
        if (!res.ok || !data.application) throw new Error(data.error || 'Could not track application.');
        setApplications((prev) => [...prev.filter((a) => a.id !== appId), data.application!]);
        setSelectedScheme(null);
        setRoute('applications');
        showToast(`${t.checker.trackApplication}: ${scheme.title[language]}`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : t.common.error, 'error');
      }
      return;
    }

    const activeUser = await ensureUserDocBeforeWrite();
    if (!activeUser) return;

    const appId = sanitizeId(`app-${scheme.id}`, 80);
    const path = `users/${activeUser.uid}/applications/${appId}`;
    try {
      await setDoc(doc(db, path), {
        ownerId: activeUser.uid,
        schemeId: sanitizeId(scheme.id, 80),
        schemeTitle: clampString(scheme.title.en, 160),
        category: scheme.category,
        status: 'not_started',
        eligibilityStatus: eligibilityResult,
        notes: '',
        referenceNumber: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSelectedScheme(null);
      setRoute('applications');
      showToast(`${t.checker.trackApplication}: ${scheme.title[language]}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleUpdateApplication = async (
    appId: string,
    payload: { status: ApplicationStatus; referenceNumber: string; notes: string },
  ) => {
    const safeId = sanitizeId(appId, 80);
    if (otpToken && otpUser) {
      try {
        const res = await otpFetch(`/api/session/applications/${safeId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            status: payload.status,
            referenceNumber: clampString(payload.referenceNumber, 80),
            notes: clampString(payload.notes, 600),
          }),
        });
        const data = (await res.json()) as { application?: ApplicationRecord; error?: string };
        if (!res.ok || !data.application) throw new Error(data.error || 'Could not update application.');
        setApplications((prev) => prev.map((a) => (a.id === safeId ? data.application! : a)));
        showToast(t.applications.savedToast);
      } catch (err) {
        showToast(err instanceof Error ? err.message : t.common.error, 'error');
      }
      return;
    }

    if (!user) return;
    if (!user.emailVerified) {
      showToast(t.auth.verifyEmailBanner, 'error');
      return;
    }
    const path = `users/${user.uid}/applications/${safeId}`;
    try {
      await updateDoc(doc(db, path), {
        status: payload.status,
        referenceNumber: clampString(payload.referenceNumber, 80),
        notes: clampString(payload.notes, 600),
        updatedAt: serverTimestamp(),
      });
      showToast(t.applications.savedToast);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleDeleteApplication = async (appId: string) => {
    const safeId = sanitizeId(appId, 80);
    if (otpToken && otpUser) {
      try {
        const res = await otpFetch(`/api/session/applications/${safeId}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Could not delete application.');
        setApplications((prev) => prev.filter((a) => a.id !== safeId));
        showToast(t.applications.remove);
      } catch (err) {
        showToast(err instanceof Error ? err.message : t.common.error, 'error');
      }
      return;
    }

    if (!user) return;
    const path = `users/${user.uid}/applications/${safeId}`;
    try {
      await deleteDoc(doc(db, path));
      showToast(t.applications.remove);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleSaveProfile = async (data: {
    displayName: string;
    preferredLanguage: Language;
    age?: number;
    annualIncome?: number;
    education: string;
    category: string;
    state: string;
    occupation: string;
    gender: string;
  }) => {
    if (otpToken && otpUser) {
      try {
        const res = await otpFetch('/api/session/profile', {
          method: 'PUT',
          body: JSON.stringify({
            displayName: clampString(data.displayName, 100),
            preferredLanguage: data.preferredLanguage,
            age: data.age !== undefined ? Math.min(120, Math.max(0, data.age)) : undefined,
            annualIncome:
              data.annualIncome !== undefined
                ? Math.min(100000000, Math.max(0, data.annualIncome))
                : undefined,
            education: clampString(data.education, 80),
            category: clampString(data.category, 60),
            state: clampString(data.state, 80),
            occupation: clampString(data.occupation, 80),
            gender: clampString(data.gender, 40),
          }),
        });
        const result = (await res.json()) as { profile?: UserProfile; error?: string };
        if (!res.ok || !result.profile) throw new Error(result.error || 'Could not save profile.');
        setUserProfile(result.profile);
        setOtpUser((prev) => (prev ? { ...prev, displayName: result.profile!.displayName } : prev));
        showToast(t.profile.savedSuccess);
      } catch (err) {
        showToast(err instanceof Error ? err.message : t.common.error, 'error');
      }
      return;
    }

    const activeUser = await ensureUserDocBeforeWrite();
    if (!activeUser) return;
    const path = `users/${activeUser.uid}`;
    const userDocRef = doc(db, path);
    try {
      const snap = await getDoc(userDocRef);
      const baseFields: Record<string, unknown> = {
        displayName: clampString(data.displayName, 100),
        email: clampString(activeUser.email || '', 160),
        preferredLanguage: data.preferredLanguage,
        education: clampString(data.education, 80),
        category: clampString(data.category, 60),
        state: clampString(data.state, 80),
        occupation: clampString(data.occupation, 80),
        gender: clampString(data.gender, 40),
        updatedAt: serverTimestamp(),
      };

      if (snap.exists()) {
        if (data.age !== undefined) {
          baseFields.age = Math.min(120, Math.max(0, data.age));
        } else {
          baseFields.age = deleteField();
        }
        if (data.annualIncome !== undefined) {
          baseFields.annualIncome = Math.min(100000000, Math.max(0, data.annualIncome));
        } else {
          baseFields.annualIncome = deleteField();
        }
        await updateDoc(userDocRef, baseFields);
      } else {
        baseFields.uid = activeUser.uid;
        baseFields.createdAt = serverTimestamp();
        if (data.age !== undefined) {
          baseFields.age = Math.min(120, Math.max(0, data.age));
        }
        if (data.annualIncome !== undefined) {
          baseFields.annualIncome = Math.min(100000000, Math.max(0, data.annualIncome));
        }
        await setDoc(userDocRef, baseFields);
      }

      setUserProfile({
        uid: activeUser.uid,
        displayName: clampString(data.displayName, 100),
        email: clampString(activeUser.email || '', 160),
        preferredLanguage: data.preferredLanguage,
        age: data.age,
        annualIncome: data.annualIncome,
        education: data.education,
        category: data.category,
        state: data.state,
        occupation: data.occupation,
        gender: data.gender,
      });
      showToast(t.profile.savedSuccess);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleLogout = async () => {
    try {
      if (otpToken) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${otpToken}` },
        }).catch(() => {});
        setOtpToken(null);
        setOtpUser(null);
        setUserProfile(null);
        setSavedSchemes([]);
        setApplications([]);
      }
      if (user) {
        await signOut(auth);
      }
      setChatContextScheme(null);
      setChatOpen(false);
      setSelectedScheme(null);
      setRoute('overview');
    } catch (err) {
      showToast(err instanceof Error ? err.message : t.common.error, 'error');
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    try {
      await sendEmailVerification(user);
      showToast(t.auth.verificationSent);
    } catch (err) {
      showToast(err instanceof Error ? err.message : t.common.error, 'error');
    }
  };

  const navItems: Array<{ id: ActiveRoute; label: string }> = [
    { id: 'overview', label: t.nav.overview },
    { id: 'schemes', label: t.nav.schemes },
    { id: 'assistant', label: t.nav.assistant },
    { id: 'applications', label: t.nav.applications },
    { id: 'profile', label: t.nav.profile },
  ];

  const isSelectedSaved = selectedScheme
    ? savedSchemes.some((s) => s.schemeId === selectedScheme.id)
    : false;
  const isSelectedTracked = selectedScheme
    ? applications.some((a) => a.schemeId === selectedScheme.id)
    : false;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-[#0F1E33]">
      {/* Sticky Single-Row 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#DDE3EC]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6 lg:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setRoute('overview');
              setMobileMenuOpen(false);
            }}
            className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0B1F3A] whitespace-nowrap shrink-0"
          >
            {t.brand}
          </button>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
            {navItems.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRoute(item.id)}
                  className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-[#0B1F3A] border-[#0D7377]'
                      : 'text-[#526277] border-transparent hover:text-[#0B1F3A] hover:border-[#DDE3EC]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Persistent Language Selector + 1 Primary Action */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div
              className="inline-flex items-center p-0.5 rounded-lg bg-[#F4F6F9] border border-[#DDE3EC]"
              role="group"
              aria-label="Language selector"
            >
              <Globe className="w-3.5 h-3.5 text-[#526277] ml-1.5 mr-0.5 hidden sm:block shrink-0" />
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => changeLanguage(opt.code)}
                  className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    language === opt.code
                      ? 'bg-[#0B1F3A] text-white'
                      : 'text-[#526277] hover:text-[#0B1F3A]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {isSignedIn ? (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] border border-[#DDE3EC] bg-white rounded-lg hover:bg-[#F4F6F9] transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.auth.logout}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode('signin');
                  setAuthModalOpen(true);
                }}
                className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#122E52] transition-colors whitespace-nowrap shrink-0"
              >
                {t.auth.signIn}
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden w-9 h-9 rounded-lg border border-[#DDE3EC] flex items-center justify-center text-[#0B1F3A] shrink-0"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#DDE3EC] bg-white px-4 py-3 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setRoute(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`block w-full text-left px-3 py-2 text-sm font-medium rounded-lg ${
                  route === item.id
                    ? 'bg-[#EFF8F8] text-[#095C60]'
                    : 'text-[#0F1E33] hover:bg-[#F4F6F9]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 border-t border-[#E9EEF5]">
              {isSignedIn ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void handleLogout();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-[#0B1F3A] border border-[#DDE3EC] rounded-lg"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{t.auth.logout}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setAuthModalMode('signin');
                    setAuthModalOpen(true);
                  }}
                  className="w-full px-4 py-2 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg"
                >
                  {t.auth.signIn}
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Email verification reminder (only if signed in with unverified email/password) */}
      {user && !user.emailVerified && (
        <div className="bg-[#FAF3E0] border-b border-[#E8D090]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#61460C]">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-[#A67B1B]" />
              <span>{t.auth.verifyEmailBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => void handleResendVerification()}
              className="font-semibold underline underline-offset-2 whitespace-nowrap"
            >
              {t.auth.resendVerification}
            </button>
          </div>
        </div>
      )}

      {/* Subtle Demo OTP Mode notice */}
      {!user && otpToken && otpUser && (
        <div className="bg-[#EFF8F8] border-b border-[#CBE6E6]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#095C60]">
            <span>
              Signed in as <strong>{otpUser.displayName}</strong> ({otpUser.email}) via On-Screen OTP (Demo Mode).
            </span>
            <button
              type="button"
              onClick={() => {
                setAuthModalMode('signin');
                setAuthModalOpen(true);
              }}
              className="font-semibold underline underline-offset-2 whitespace-nowrap"
            >
              Switch to Google for cloud sync
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {route === 'overview' && (
          <DashboardView
            language={language}
            t={t}
            schemes={SCHEMES_CATALOG}
            savedSchemes={savedSchemes}
            applications={applications}
            isSignedIn={isSignedIn}
            onQuickSearch={(q) => {
              setSchemeInitialQuery(q);
              setSchemeFilterCategory('all');
              setRoute('schemes');
            }}
            onAskAi={(prompt) => {
              if (prompt) {
                setChatContextScheme(null);
                setChatOpen(true);
                void chat.sendMessage(prompt);
              } else {
                setChatOpen(true);
              }
            }}
            onBrowseCategory={(category) => {
              setSchemeFilterCategory(category);
              setRoute('schemes');
            }}
            onSelectScheme={(scheme) => setSelectedScheme(scheme)}
            onOpenApplications={() => setRoute('applications')}
            onOpenAuth={() => {
              setAuthModalMode('signin');
              setAuthModalOpen(true);
            }}
          />
        )}

        {route === 'schemes' && (
          <SchemesView
            language={language}
            t={t}
            schemes={SCHEMES_CATALOG}
            savedSchemes={savedSchemes}
            initialCategory={schemeFilterCategory}
            initialQuery={schemeInitialQuery}
            onConsumeInitialQuery={() => setSchemeInitialQuery('')}
            onSelectScheme={(scheme) => setSelectedScheme(scheme)}
            onToggleSave={(scheme) => void handleSaveScheme(scheme, 'unchecked')}
            onAskAi={() => {
              setChatContextScheme(null);
              setChatOpen(true);
            }}
          />
        )}

        {route === 'assistant' && (
          <AssistantView
            language={language}
            t={t}
            schemes={SCHEMES_CATALOG}
            chat={chat}
            initialPrompt={assistantInitialPrompt}
            onConsumeInitialPrompt={() => setAssistantInitialPrompt('')}
            onSelectScheme={(scheme) => setSelectedScheme(scheme)}
          />
        )}

        {route === 'applications' && (
          <ApplicationsView
            language={language}
            t={t}
            isSignedIn={isSignedIn}
            schemes={SCHEMES_CATALOG}
            applications={applications}
            savedSchemes={savedSchemes}
            onOpenAuth={() => {
              setAuthModalMode('signin');
              setAuthModalOpen(true);
            }}
            onBrowseSchemes={() => setRoute('schemes')}
            onSelectScheme={(scheme) => setSelectedScheme(scheme)}
            onUpdateApplication={handleUpdateApplication}
            onDeleteApplication={handleDeleteApplication}
            onRemoveSaved={handleRemoveSaved}
          />
        )}

        {route === 'profile' && (
          <ProfileView
            language={language}
            t={t}
            userEmail={activeEmail}
            userProfile={userProfile}
            isSignedIn={isSignedIn}
            onLanguageChange={changeLanguage}
            onOpenAuth={() => {
              setAuthModalMode('signin');
              setAuthModalOpen(true);
            }}
            onSaveProfile={handleSaveProfile}
          />
        )}
      </main>

      {/* Clean Dignified Footer */}
      <footer className="bg-white border-t border-[#DDE3EC] mt-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#526277]">
          <div className="space-y-1 max-w-2xl">
            <p className="font-semibold text-[#0B1F3A]">{t.footer.copyright}</p>
            <p className="leading-relaxed">{t.footer.disclaimer}</p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <a
              href="https://www.india.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#0D7377] font-medium hover:underline whitespace-nowrap"
            >
              <span>{t.footer.portalRef}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://www.myscheme.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#0D7377] font-medium hover:underline whitespace-nowrap"
            >
              <span>myScheme</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>

      {/* Toast feedback (positioned clear of the floating chatbot button) */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-20 right-5 z-[55] px-4 py-2.5 rounded-lg text-xs font-medium shadow-lg border ${
            toast.tone === 'error'
              ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
              : 'bg-[#0B1F3A] border-[#0B1F3A] text-white'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Interactive Eligibility Drawer */}
      <EligibilityDrawer
        scheme={selectedScheme}
        language={language}
        t={t}
        userProfile={userProfile}
        isSaved={isSelectedSaved}
        isTracked={isSelectedTracked}
        onClose={() => setSelectedScheme(null)}
        onSaveScheme={(scheme, result) => void handleSaveScheme(scheme, result)}
        onTrackApplication={(scheme, result) => void handleTrackApplication(scheme, result)}
        onAskAboutScheme={(scheme) => {
          setChatContextScheme(scheme);
          setChatOpen(true);
        }}
      />

      {/* Persistent Floating AI Chatbot (available on every page & checker) */}
      <FloatingChatbot
        open={chatOpen}
        language={language}
        t={t}
        schemes={SCHEMES_CATALOG}
        userProfile={userProfile}
        activeScheme={chatContextScheme ?? selectedScheme}
        chat={chat}
        onToggleOpen={(next) => {
          setChatOpen(next);
          if (next && selectedScheme) {
            setChatContextScheme(selectedScheme);
          }
        }}
        onClearActiveScheme={() => setChatContextScheme(null)}
        onSelectScheme={(scheme) => {
          setSelectedScheme(scheme);
          setChatContextScheme(scheme);
          if (window.innerWidth < 640) {
            setChatOpen(false);
          }
        }}
        onExpandFullPage={() => {
          setChatOpen(false);
          setRoute('assistant');
        }}
      />

      {/* Authentication Modal */}
      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        language={language}
        t={t}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={() => {
          setRoute('overview');
          showToast(t.nav.overview);
        }}
        onOtpSuccess={handleOtpSuccess}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GovConnectApp />
    </ErrorBoundary>
  );
}
