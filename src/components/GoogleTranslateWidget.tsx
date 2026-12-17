import React, { useEffect, useRef, useState } from 'react';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export interface MajorTranslateLanguage {
  code: string;
  label: string;
  nativeLabel: string;
  group: 'default' | 'indian' | 'global';
}

export const MAJOR_TRANSLATE_LANGUAGES: MajorTranslateLanguage[] = [
  { code: 'en', label: 'English (Original)', nativeLabel: 'English', group: 'default' },
  // Major Indian & South Asian Languages
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', group: 'indian' },
  { code: 'pa', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ', group: 'indian' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', group: 'indian' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', group: 'indian' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা', group: 'indian' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी', group: 'indian' },
  { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી', group: 'indian' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', group: 'indian' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം', group: 'indian' },
  { code: 'or', label: 'Odia', nativeLabel: 'ଓଡ଼ିଆ', group: 'indian' },
  { code: 'ur', label: 'Urdu', nativeLabel: 'اردو', group: 'indian' },
  { code: 'ne', label: 'Nepali', nativeLabel: 'नेपाली', group: 'indian' },
  { code: 'sa', label: 'Sanskrit', nativeLabel: 'संस्कृतम्', group: 'indian' },
  // Major International Languages
  { code: 'es', label: 'Spanish', nativeLabel: 'Español', group: 'global' },
  { code: 'fr', label: 'French', nativeLabel: 'Français', group: 'global' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch', group: 'global' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', group: 'global' },
  { code: 'pt', label: 'Portuguese', nativeLabel: 'Português', group: 'global' },
  { code: 'ru', label: 'Russian', nativeLabel: 'Русский', group: 'global' },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語', group: 'global' },
  { code: 'zh-CN', label: 'Chinese', nativeLabel: '中文', group: 'global' },
];

export const INCLUDED_TRANSLATE_LANGUAGE_CODES = MAJOR_TRANSLATE_LANGUAGES.map((l) => l.code).join(',');

declare global {
  interface Window {
    google?: {
      translate?: {
        TranslateElement?: new (
          options: {
            pageLanguage: string;
            includedLanguages?: string;
            autoDisplay?: boolean;
            layout?: number;
          },
          elementId: string,
        ) => unknown;
      };
    };
    __dashaMargGoogleTranslateInit?: () => void;
    __dashaMargTranslateLoading?: Promise<void>;
  }
}

export function readActiveGoogleTranslateCode(): string {
  if (typeof document === 'undefined') return 'en';
  const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  if (!match?.[1]) return 'en';
  const raw = decodeURIComponent(match[1]);
  const parts = raw.split('/').filter(Boolean);
  const target = parts[parts.length - 1];
  if (!target || target === 'en') return 'en';
  const matched = MAJOR_TRANSLATE_LANGUAGES.find((l) => l.code === target);
  return matched ? matched.code : 'en';
}

function writeGoogleTranslateCookie(targetCode: string): void {
  if (typeof document === 'undefined') return;
  const host = window.location.hostname;
  const exp = 'expires=Thu, 01 Jan 1970 00:00:00 UTC';

  // Always clear prior variations first
  document.cookie = `googtrans=; ${exp}; path=/;`;
  if (host && host !== 'localhost' && !/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
    document.cookie = `googtrans=; ${exp}; path=/; domain=${host};`;
    document.cookie = `googtrans=; ${exp}; path=/; domain=.${host.replace(/^www\./, '')};`;
  }

  if (targetCode && targetCode !== 'en') {
    const val = encodeURIComponent(`/en/${targetCode}`);
    document.cookie = `googtrans=${val}; path=/; SameSite=Lax`;
    if (host && host !== 'localhost' && !/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
      document.cookie = `googtrans=${val}; path=/; domain=.${host.replace(/^www\./, '')}; SameSite=Lax`;
    }
  }
}

function dispatchComboSelection(langCode: string): boolean {
  if (typeof document === 'undefined') return false;
  const select = document.querySelector<HTMLSelectElement>('select.goog-te-combo');
  if (!select) return false;
  const targetVal = langCode === 'en' ? '' : langCode;
  if (select.value !== targetVal) {
    select.value = targetVal;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  } else if (langCode === 'en') {
    // Google Translate uses "en" or "" depending on script version to restore original
    select.value = 'en';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }
  return true;
}

function ensureGoogleTranslateScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.google?.translate?.TranslateElement) {
    if (!document.querySelector('select.goog-te-combo')) {
      try {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: 'en',
            includedLanguages: INCLUDED_TRANSLATE_LANGUAGE_CODES,
            autoDisplay: false,
          },
          'google_translate_element',
        );
      } catch {
        // ignore double mount
      }
    }
    return Promise.resolve();
  }
  if (window.__dashaMargTranslateLoading) {
    return window.__dashaMargTranslateLoading;
  }

  window.__dashaMargTranslateLoading = new Promise<void>((resolve) => {
    window.__dashaMargGoogleTranslateInit = () => {
      try {
        if (window.google?.translate?.TranslateElement && !document.querySelector('select.goog-te-combo')) {
          new window.google.translate.TranslateElement(
            {
              pageLanguage: 'en',
              includedLanguages: INCLUDED_TRANSLATE_LANGUAGE_CODES,
              autoDisplay: false,
            },
            'google_translate_element',
          );
        }
      } catch {
        // ignore
      }
      resolve();
    };

    const existing = document.getElementById('google-translate-element-script');
    if (existing) {
      return;
    }
    const script = document.createElement('script');
    script.id = 'google-translate-element-script';
    script.src = 'https://translate.google.com/translate_a/element.js?cb=__dashaMargGoogleTranslateInit';
    script.async = true;
    script.defer = true;
    script.onerror = () => resolve();
    document.body.appendChild(script);
  });

  return window.__dashaMargTranslateLoading;
}

/**
 * Mounts the hidden Google Translate DOM target once per app session.
 * Loads external script lazily only when opened OR when user already has an active googtrans cookie.
 */
export const GoogleTranslateMount: React.FC = () => {
  useEffect(() => {
    const active = readActiveGoogleTranslateCode();
    if (active !== 'en') {
      void ensureGoogleTranslateScript();
    }
  }, []);

  return (
    <div
      id="google_translate_element"
      aria-hidden="true"
      className="sr-only notranslate"
    />
  );
};

interface GoogleTranslateDropdownProps {
  variant?: 'header' | 'mobile' | 'footer';
  navigate: (path: string) => void;
  currentBasePath: string;
}

export const GoogleTranslateDropdown: React.FC<GoogleTranslateDropdownProps> = ({
  variant = 'header',
  navigate,
  currentBasePath,
}) => {
  const { language, setLanguage, notify } = useApp();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [selectedCode, setSelectedCode] = useState<string>(() => readActiveGoogleTranslateCode());
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const syncCookie = () => setSelectedCode(readActiveGoogleTranslateCode());
    window.addEventListener('dashamarg:translate-change', syncCookie);
    return () => window.removeEventListener('dashamarg:translate-change', syncCookie);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const activeMeta =
    MAJOR_TRANSLATE_LANGUAGES.find((l) => l.code === selectedCode) || MAJOR_TRANSLATE_LANGUAGES[0];

  const handleOpenToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      void ensureGoogleTranslateScript();
    }
  };

  const applyLanguage = async (code: string) => {
    setOpen(false);
    setSelectedCode(code);
    writeGoogleTranslateCookie(code);
    window.dispatchEvent(new Event('dashamarg:translate-change'));

    // Resetting back to Original English
    if (code === 'en') {
      const wasTranslated =
        typeof document !== 'undefined' &&
        (document.documentElement.classList.contains('translated-ltr') ||
          document.documentElement.classList.contains('translated-rtl') ||
          Boolean(document.querySelector('font[style], select.goog-te-combo')));

      dispatchComboSelection('en');
      setLanguage('en');

      if (window.location.pathname === '/hi' || window.location.pathname.startsWith('/hi/')) {
        navigate(currentBasePath);
        if (wasTranslated) {
          window.location.reload();
        }
        return;
      }

      let restoredViaBanner = false;
      try {
        const iframe = document.querySelector<HTMLIFrameElement>(
          'iframe.goog-te-banner-frame, iframe.VIpgJd-ZVi9od-ORHb-OEVmcd',
        );
        const restoreBtn = iframe?.contentDocument?.querySelector<HTMLElement>(
          '[id=":1.restore"], button[id*="restore"]',
        );
        if (restoreBtn) {
          restoreBtn.click();
          restoredViaBanner = true;
        }
      } catch {
        restoredViaBanner = false;
      }

      if (!restoredViaBanner && wasTranslated) {
        window.location.reload();
      }
      return;
    }

    // If user is currently on native /hi/* SSR URL and picks another Google Translate language,
    // move back to canonical English path so Google translates reliably from pageLanguage: 'en'.
    if (language === 'hi' && code !== 'hi') {
      setLanguage('en');
      if (window.location.pathname === '/hi' || window.location.pathname.startsWith('/hi/')) {
        navigate(currentBasePath);
      }
    }

    setBusy(true);
    await ensureGoogleTranslateScript();

    let attempts = 0;
    const tryApply = () => {
      attempts += 1;
      if (dispatchComboSelection(code)) {
        setBusy(false);
        return;
      }
      if (attempts < 20) {
        window.setTimeout(tryApply, 150);
      } else {
        setBusy(false);
        notify('Unable to reach Google Translate right now. Check connection or blocker settings.', 'error');
      }
    };
    window.setTimeout(tryApply, 80);
  };

  if (variant === 'mobile' || variant === 'footer') {
    const isFooter = variant === 'footer';
    return (
      <div className="notranslate flex items-center gap-2">
        <label className={`inline-flex items-center gap-1.5 text-xs ${isFooter ? 'text-[#C7B8A5]' : 'text-[#4B3F36]'} font-semibold`}>
          <Globe className="w-3.5 h-3.5 text-[#D35400] shrink-0" />
          <span className="sr-only">Translate site language</span>
          <select
            aria-label="Translate website language"
            value={selectedCode}
            disabled={busy}
            onChange={(e) => void applyLanguage(e.target.value)}
            onFocus={() => void ensureGoogleTranslateScript()}
            className={`min-h-[36px] px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors ${
              isFooter
                ? 'bg-[#362E29] border-[#524339] text-[#FFF9EF]'
                : 'bg-white border-[#D4C3A8] text-[#29231F]'
            }`}
          >
            <optgroup label="Default">
              <option value="en">🌐 Language: English (Original)</option>
            </optgroup>
            <optgroup label="Major Indian Languages">
              {MAJOR_TRANSLATE_LANGUAGES.filter((l) => l.group === 'indian').map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeLabel} ({lang.label})
                </option>
              ))}
            </optgroup>
            <optgroup label="Major Global Languages">
              {MAJOR_TRANSLATE_LANGUAGES.filter((l) => l.group === 'global').map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeLabel} ({lang.label})
                </option>
              ))}
            </optgroup>
          </select>
        </label>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative notranslate shrink-0">
      <button
        type="button"
        onClick={handleOpenToggle}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Translate website to major languages"
        title="Translate website (Google Translate · Major Languages)"
        className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors ${
          selectedCode !== 'en'
            ? 'bg-[#FFF4E5] border-[#D35400] text-[#641E16]'
            : 'bg-white border-[#D4C3A8] text-[#4B3F36] hover:border-[#D35400] hover:text-[#641E16]'
        }`}
      >
        <Globe className="w-3.5 h-3.5 text-[#D35400] shrink-0" />
        <span className="max-w-[78px] truncate">
          {busy ? '...' : selectedCode === 'en' ? 'Translate' : activeMeta.nativeLabel}
        </span>
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Choose website translation language"
          className="absolute right-0 top-full mt-2 w-72 bg-white border border-[#E5D5B8] rounded-xl shadow-2xl p-3 z-50 space-y-2.5 max-h-[75vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between border-b border-[#F2E6D0] pb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#641E16]">
              Translate Full Site
            </span>
            {selectedCode !== 'en' && (
              <button
                type="button"
                onClick={() => void applyLanguage('en')}
                className="text-[11px] font-semibold text-[#D35400] hover:underline"
              >
                Reset to English
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => void applyLanguage('en')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
              selectedCode === 'en'
                ? 'bg-[#FFF4E5] text-[#641E16] font-semibold'
                : 'text-[#4B3F36] hover:bg-[#FAF4E8]'
            }`}
          >
            <span>English (Original)</span>
            {selectedCode === 'en' && <Check className="w-3.5 h-3.5 text-[#D35400]" />}
          </button>

          <div className="space-y-1">
            <div className="px-1 text-[10px] font-bold uppercase tracking-wider text-[#D35400]">
              Major Indian Languages
            </div>
            <div className="grid grid-cols-2 gap-1">
              {MAJOR_TRANSLATE_LANGUAGES.filter((l) => l.group === 'indian').map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => void applyLanguage(lang.code)}
                  className={`flex items-center justify-between px-2 py-1.5 rounded-lg text-left text-xs transition-colors ${
                    selectedCode === lang.code
                      ? 'bg-[#641E16] text-white font-semibold'
                      : 'text-[#29231F] hover:bg-[#FAF4E8]'
                  }`}
                >
                  <span className="truncate">{lang.nativeLabel}</span>
                  <span className={`text-[10px] ml-1 shrink-0 ${selectedCode === lang.code ? 'text-[#FDE68A]' : 'text-[#8A7B6D]'}`}>
                    {lang.label.slice(0, 3)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1 pt-1 border-t border-[#F2E6D0]">
            <div className="px-1 text-[10px] font-bold uppercase tracking-wider text-[#D35400]">
              Major Global Languages
            </div>
            <div className="grid grid-cols-2 gap-1">
              {MAJOR_TRANSLATE_LANGUAGES.filter((l) => l.group === 'global').map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => void applyLanguage(lang.code)}
                  className={`flex items-center justify-between px-2 py-1.5 rounded-lg text-left text-xs transition-colors ${
                    selectedCode === lang.code
                      ? 'bg-[#641E16] text-white font-semibold'
                      : 'text-[#29231F] hover:bg-[#FAF4E8]'
                  }`}
                >
                  <span className="truncate">{lang.nativeLabel}</span>
                  <span className={`text-[10px] ml-1 shrink-0 ${selectedCode === lang.code ? 'text-[#FDE68A]' : 'text-[#8A7B6D]'}`}>
                    {lang.label.slice(0, 3)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-1 border-t border-[#F2E6D0] text-[10px] text-[#6B5E54] flex items-center justify-between">
            <span>Powered by Google Translate</span>
            <span>21 Major Languages</span>
          </div>
        </div>
      )}
    </div>
  );
};
