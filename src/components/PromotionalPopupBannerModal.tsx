import React, { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

interface PromotionalPopupBannerModalProps {
  navigate: (path: string) => void;
  currentPath?: string;
}

function hasSeenBannerKey(bannerKey: string): boolean {
  try {
    if (window.localStorage.getItem(bannerKey) === 'true') return true;
  } catch {
    // ignore storage errors
  }
  try {
    if (window.sessionStorage.getItem(bannerKey) === 'true') return true;
  } catch {
    // ignore storage errors
  }
  return false;
}

function markSeenBannerKey(bannerKey: string): void {
  try {
    window.localStorage.setItem(bannerKey, 'true');
  } catch {
    // ignore storage errors
  }
  try {
    window.sessionStorage.setItem(bannerKey, 'true');
  } catch {
    // ignore storage errors
  }
}

export const PromotionalPopupBannerModal: React.FC<PromotionalPopupBannerModalProps> = ({
  navigate,
  currentPath,
}) => {
  const { settings } = useApp();
  const banner = settings?.promotionalPopupBanner;

  const [isOpen, setIsOpen] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);

  const bannerKey = banner?.version
    ? `dashamarg_popup_banner_v_${banner.version}`
    : banner?.imageUrl
    ? `dashamarg_popup_banner_img_${banner.imageUrl}`
    : 'dashamarg_popup_banner_default';

  const activePath = currentPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const isAdminOrPortalRoute =
    activePath === '/admin' ||
    activePath.startsWith('/admin/') ||
    activePath === '/astrologer' ||
    activePath.startsWith('/astrologer/');

  useEffect(() => {
    if (!banner?.enabled || !banner?.imageUrl) {
      if (!isPreviewMode) {
        setIsOpen(false);
      }
      return;
    }

    if (isAdminOrPortalRoute) {
      return;
    }

    if (dismissedKey === bannerKey || hasSeenBannerKey(bannerKey)) {
      return;
    }

    // Gentle delay so the visitor sees the page load first, then mark seen immediately on open
    const timer = window.setTimeout(() => {
      if (!hasSeenBannerKey(bannerKey)) {
        markSeenBannerKey(bannerKey);
        setIsPreviewMode(false);
        setIsOpen(true);
      }
    }, 900);

    return () => window.clearTimeout(timer);
  }, [banner?.enabled, banner?.imageUrl, banner?.version, bannerKey, dismissedKey, isAdminOrPortalRoute, isPreviewMode]);

  // Listen for admin preview test event to re-trigger modal on demand
  useEffect(() => {
    const handleTestTrigger = () => {
      setDismissedKey(null);
      setIsPreviewMode(true);
      setIsOpen(true);
    };
    window.addEventListener('dashamarg:test_popup_banner', handleTestTrigger);
    return () => window.removeEventListener('dashamarg:test_popup_banner', handleTestTrigger);
  }, []);

  const handleDismiss = () => {
    setIsOpen(false);
    setDismissedKey(bannerKey);
    if (!isPreviewMode) {
      markSeenBannerKey(bannerKey);
    }
    setIsPreviewMode(false);
  };

  const handleActionClick = () => {
    handleDismiss();
    const dest = banner?.linkUrl?.trim() || '';
    if (!dest) return;
    if (dest.startsWith('/') && !dest.startsWith('//')) {
      navigate(dest);
      return;
    }
    try {
      const parsed = new URL(dest);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        window.location.href = dest;
      }
    } catch {
      // ignore invalid URLs
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleDismiss();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, bannerKey, isPreviewMode]);

  const canRender = isOpen && Boolean(banner?.imageUrl) && (Boolean(banner?.enabled) || isPreviewMode);
  if (!canRender || !banner) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={banner.title ? 'promo-banner-title' : undefined}
      aria-label={!banner.title ? 'Special Announcement' : undefined}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-sm transition-opacity duration-200"
      onClick={handleDismiss}
    >
      <div
        className="relative w-full max-w-lg bg-[#FFFDF9] border border-[#E5D5B8] rounded-2xl shadow-2xl overflow-hidden transition-all transform scale-100 duration-200 text-[#29231F]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar with badge and close button */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#FAF4E8] border-b border-[#E5D5B8]/80">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8C2D19] tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-[#FF9933]" />
            <span>{isPreviewMode ? 'Banner Preview' : 'Special Announcement'}</span>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close promotional banner"
            className="p-1.5 rounded-full text-[#6B5E54] hover:text-[#641E16] hover:bg-[#EBDDC8] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Banner Graphic Area */}
        <div
          onClick={handleActionClick}
          className={`relative block w-full bg-[#FAF4E8] overflow-hidden group max-h-[60vh] ${
            banner.linkUrl?.trim() ? 'cursor-pointer' : ''
          }`}
        >
          <img
            src={banner.imageUrl}
            alt={banner.title || 'Special Promotional Offer'}
            className="w-full h-auto max-h-[60vh] object-contain mx-auto transition-transform duration-300 group-hover:scale-[1.01]"
            referrerPolicy="no-referrer"
            onError={(e) => {
              const target = e.currentTarget;
              if (!target.src.includes('hero_celestial_mandala')) {
                target.src = '/src/assets/images/hero_celestial_mandala_1797346457221.jpg';
              }
            }}
          />
        </div>

        {/* Content & Action Area */}
        <div className="p-4 sm:p-5 space-y-3.5">
          {banner.title && (
            <h3 id="promo-banner-title" className="font-display text-xl sm:text-2xl font-bold text-[#641E16] leading-tight">
              {banner.title}
            </h3>
          )}

          {banner.description && (
            <p className="text-xs sm:text-sm text-[#4A3E36] leading-relaxed">
              {banner.description}
            </p>
          )}

          <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            {banner.linkUrl?.trim() ? (
              <button
                type="button"
                onClick={handleActionClick}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#641E16] text-[#FFF9EF] hover:bg-[#7D281E] text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition-colors cursor-pointer"
              >
                <span>{banner.buttonText || 'Explore Sacred Offer'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleDismiss}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#641E16] text-[#FFF9EF] hover:bg-[#7D281E] text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition-colors cursor-pointer"
              >
                <span>{banner.buttonText || 'Got It'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleDismiss}
              className="text-xs text-[#8C7A6B] hover:text-[#29231F] py-1 px-2 text-center transition-colors cursor-pointer"
            >
              Close &amp; Don&apos;t show again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
