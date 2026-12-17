/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { KundliPage } from './pages/KundliPage';
import { MatchingPage } from './pages/MatchingPage';
import { PanchangPage } from './pages/PanchangPage';
import { HoroscopePage } from './pages/HoroscopePage';
import { CalculatorsPage } from './pages/CalculatorsPage';
import { CalculatorDetailPage } from './pages/CalculatorDetailPage';
import { AstrologersPage } from './pages/AstrologersPage';
import { ConsultationRoomPage } from './pages/ConsultationRoomPage';
import { AppointmentsPage, PaidQuestionsPage, SpiritualServicesPage } from './pages/ServicesAndBookingsPage';
import { BaglamukhiHawanPage, HawanLandingPage } from './pages/HawanPages';
import { ShopPage } from './pages/ShopPage';
import { BlogPage, ContactPage, LocalSeoPage, PolicyPage } from './pages/BlogAndSeoPages';
import { DashboardPage } from './pages/DashboardPage';
import { AstrologerPortalPage } from './pages/AstrologerPortalPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { TarotCardDetailPage, TarotPage } from './pages/TarotPage';
import { VedicReportsPage } from './pages/VedicReportsPage';
import {
  AstrologerProfilePage,
  EncyclopediaGuidePage,
  FreeServicesHubPage,
  JyotishRefDetailPage,
  JyotishRefHubPage,
  NakshatraDetailPage,
  NakshatrasHubPage,
} from './pages/SeoEncyclopediaPages';
import { CALCULATOR_BY_PATH } from './data/calculatorCatalog';
import { CITY_PANCHANG_BY_PATH } from './data/cityPanchangCatalog';
import { ENCYCLOPEDIA_BY_PATH } from './data/encyclopediaCatalog';
import { RASHI_BY_PATH } from './data/horoscopeSeo';
import {
  JYOTISH_HUB_BY_PATH,
  JYOTISH_HUBS,
  JYOTISH_REF_BY_PATH,
} from './data/jyotishReferenceCatalog';
import { NAKSHATRA_BY_PATH } from './data/nakshatraCatalog';
import { HOROSCOPE_PERIOD_SLUGS, resolveRouteSeo, type HoroscopePeriodSlug } from './data/seoRoutes';
import { TAROT_CARD_BY_PATH, TAROT_SPREAD_BY_PATH } from './data/tarotCatalog';
import { PLANET_IN_HOUSE_BY_PATH } from './data/planetInHouseCatalog';
import { BabyNameByNakshatraPage } from './pages/BabyNameByNakshatraPage';
import { PlanetInHouseDetailPage, PlanetsInHousesHubPage } from './pages/PlanetsInHousesPages';

function RouterView() {
  const { settings, products, blogPosts, seoOverrides, astrologers, language, setLanguage } = useApp();
  const [fullPath, setFullPath] = useState(() => window.location.pathname + window.location.search);

  const navigate = (nextPath: string) => {
    if (nextPath === fullPath) return;
    window.history.pushState({}, '', nextPath);
    setFullPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onPop = () => setFullPath(window.location.pathname + window.location.search);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const qIndex = fullPath.indexOf('?');
  const rawPathname = qIndex >= 0 ? fullPath.slice(0, qIndex) : fullPath;
  const search = qIndex >= 0 ? fullPath.slice(qIndex) : '';
  const pathname = (rawPathname || '/').replace(/\/+$/, '') || '/';
  const isHindiRoute = pathname === '/hi' || pathname.startsWith('/hi/');
  const basePathname = (isHindiRoute ? pathname.slice(3) || '/' : pathname).replace(/\/+$/, '') || '/';

  useEffect(() => {
    if (isHindiRoute && language !== 'hi') {
      setLanguage('hi');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHindiRoute]);

  useEffect(() => {
    document.documentElement.lang = isHindiRoute || language === 'hi' ? 'hi-IN' : 'en-IN';
  }, [language, isHindiRoute]);

  useEffect(() => {
    const origin = window.location.origin;
    const seo = resolveRouteSeo(pathname, search, origin, settings.brandName, {
      products,
      blogPosts,
      astrologers,
      seoOverrides,
      contactPhone: settings.contactPhone,
    });

    document.title = seo.title;

    const setMetaTag = (selector: string, attrName: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    // Remove deprecated keywords tag if present
    document.querySelector('meta[name="keywords"]')?.remove();

    setMetaTag('meta[name="description"]', 'name', 'description', seo.description);
    setMetaTag('meta[name="robots"]', 'name', 'robots', seo.robots);
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', seo.ogType);
    setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', settings.brandName);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', seo.title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', seo.description);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', seo.canonicalUrl);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', seo.ogImage);
    setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', seo.title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', seo.description);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', seo.ogImage);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', seo.canonicalUrl);

    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((node) => node.remove());
    if (!seo.isNotFound && seo.robots === 'index, follow') {
      const enHref = `${origin}${seo.enPath || (basePathname === '/' ? '/' : basePathname)}`;
      const hiHref = `${origin}${seo.hiPath || (basePathname === '/' ? '/hi' : `/hi${basePathname}`)}`;
      for (const [langCode, href] of [
        ['en-IN', enHref],
        ['hi-IN', hiHref],
        ['x-default', enHref],
      ]) {
        const alt = document.createElement('link');
        alt.setAttribute('rel', 'alternate');
        alt.setAttribute('hreflang', langCode);
        alt.setAttribute('href', href);
        document.head.appendChild(alt);
      }
    }

    const existingRouteLd = document.getElementById('route-jsonld');
    if (seo.jsonLd) {
      document.getElementById('base-org-jsonld')?.remove();
      const ldEl = existingRouteLd || document.createElement('script');
      ldEl.id = 'route-jsonld';
      ldEl.setAttribute('type', 'application/ld+json');
      ldEl.textContent = JSON.stringify(seo.jsonLd);
      if (!existingRouteLd) document.head.appendChild(ldEl);
    } else if (existingRouteLd) {
      existingRouteLd.remove();
    }
  }, [pathname, basePathname, search, settings.brandName, settings.contactPhone, products, blogPosts, seoOverrides, astrologers]);

  const renderPage = () => {
    const calcDef = CALCULATOR_BY_PATH[basePathname];
    if (calcDef) {
      return <CalculatorDetailPage calculator={calcDef} navigate={navigate} />;
    }

    const rashiDef = RASHI_BY_PATH[basePathname];
    if (rashiDef) {
      return <HoroscopePage selectedRashi={rashiDef} navigate={navigate} />;
    }

    if (basePathname.startsWith('/horoscope/')) {
      const parts = basePathname.split('/').filter(Boolean);
      if (parts.length === 3 && HOROSCOPE_PERIOD_SLUGS.includes(parts[2] as HoroscopePeriodSlug)) {
        const periodRashi = RASHI_BY_PATH[`/horoscope/${parts[1]}`];
        if (periodRashi) {
          return (
            <HoroscopePage
              selectedRashi={periodRashi}
              initialPeriod={parts[2] as HoroscopePeriodSlug}
              navigate={navigate}
            />
          );
        }
      }
    }

    const nakshatraDef = NAKSHATRA_BY_PATH[basePathname];
    if (nakshatraDef) {
      return <NakshatraDetailPage nakshatra={nakshatraDef} navigate={navigate} />;
    }

    const cityPanchangDef = CITY_PANCHANG_BY_PATH[basePathname];
    if (cityPanchangDef) {
      return <PanchangPage cityPanchang={cityPanchangDef} navigate={navigate} />;
    }

    const encyclopediaDef = ENCYCLOPEDIA_BY_PATH[basePathname];
    if (encyclopediaDef) {
      return <EncyclopediaGuidePage guide={encyclopediaDef} navigate={navigate} />;
    }

    const jyotishHubDef = JYOTISH_HUB_BY_PATH[basePathname];
    if (jyotishHubDef) {
      return <JyotishRefHubPage hub={jyotishHubDef} navigate={navigate} />;
    }

    const jyotishRefDef = JYOTISH_REF_BY_PATH[basePathname];
    if (jyotishRefDef) {
      return (
        <JyotishRefDetailPage
          guide={jyotishRefDef}
          hub={JYOTISH_HUBS[jyotishRefDef.kind]}
          navigate={navigate}
        />
      );
    }

    const tarotDef = TAROT_SPREAD_BY_PATH[basePathname];
    if (tarotDef) {
      return <TarotPage spread={tarotDef} navigate={navigate} />;
    }

    const tarotCardDef = TAROT_CARD_BY_PATH[basePathname];
    if (tarotCardDef) {
      return <TarotCardDetailPage entry={tarotCardDef} navigate={navigate} />;
    }

    if (basePathname === '/baby-names-by-nakshatra' || basePathname === '/calculators/baby-name-by-nakshatra-calculator') {
      return <BabyNameByNakshatraPage navigate={navigate} />;
    }

    if (basePathname === '/planets-in-houses') {
      return <PlanetsInHousesHubPage navigate={navigate} />;
    }

    const planetHouseDef = PLANET_IN_HOUSE_BY_PATH[basePathname];
    if (planetHouseDef) {
      return <PlanetInHouseDetailPage guide={planetHouseDef} navigate={navigate} />;
    }

    if (basePathname.startsWith('/astrologers/')) {
      const slug = basePathname.slice('/astrologers/'.length);
      if (astrologers.some((a) => a.slug === slug && a.isActive)) {
        return <AstrologerProfilePage slug={slug} navigate={navigate} />;
      }
    }

    if (basePathname.startsWith('/shop/')) {
      const slug = basePathname.slice('/shop/'.length);
      if (products.some((p) => p.slug === slug && p.isActive)) {
        return <ShopPage productSlug={slug} navigate={navigate} />;
      }
    }

    if (basePathname.startsWith('/blog/')) {
      const slug = basePathname.slice('/blog/'.length);
      const todayIso = new Date().toISOString().slice(0, 10);
      if (blogPosts.some((b) => b.slug === slug && b.published && (!b.publishedAt || b.publishedAt <= todayIso))) {
        return <BlogPage postSlug={slug} navigate={navigate} />;
      }
    }

    switch (basePathname) {
      case '/':
        return <HomePage navigate={navigate} />;
      case '/free-services':
        return <FreeServicesHubPage navigate={navigate} />;
      case '/nakshatras':
        return <NakshatrasHubPage navigate={navigate} />;
      case '/kundli':
        return <KundliPage navigate={navigate} />;
      case '/kundli-matching':
        return <MatchingPage navigate={navigate} />;
      case '/panchang':
        return <PanchangPage navigate={navigate} />;
      case '/horoscope':
        return <HoroscopePage navigate={navigate} />;
      case '/sade-sati-report':
        return <VedicReportsPage reportType="sade-sati" navigate={navigate} />;
      case '/varshaphal':
        return <VedicReportsPage reportType="varshaphal" navigate={navigate} />;
      case '/lal-kitab':
        return <VedicReportsPage reportType="lal-kitab" navigate={navigate} />;
      case '/calculators':
        return <CalculatorsPage navigate={navigate} />;
      case '/hawan':
        return <HawanLandingPage navigate={navigate} />;
      case '/baglamukhi-hawan':
        return <BaglamukhiHawanPage navigate={navigate} />;
      case '/astrologers':
        return <AstrologersPage navigate={navigate} />;
      case '/consultations':
        return <ConsultationRoomPage navigate={navigate} />;
      case '/ask-question':
        return <PaidQuestionsPage navigate={navigate} />;
      case '/appointments':
        return <AppointmentsPage navigate={navigate} />;
      case '/spiritual-services':
        return <SpiritualServicesPage navigate={navigate} />;
      case '/shop':
        return <ShopPage navigate={navigate} />;
      case '/blog':
        return <BlogPage navigate={navigate} />;
      case '/astrologer-in-mohali':
        return <LocalSeoPage city="Mohali" navigate={navigate} />;
      case '/astrologer-in-chandigarh':
        return <LocalSeoPage city="Chandigarh" navigate={navigate} />;
      case '/contact':
        return <ContactPage />;
      case '/privacy-policy':
        return <PolicyPage kind="privacy" />;
      case '/terms':
        return <PolicyPage kind="terms" />;
      case '/refund-policy':
        return <PolicyPage kind="refund" />;
      case '/dashboard':
        return <DashboardPage navigate={navigate} />;
      case '/astrologer':
        return <AstrologerPortalPage navigate={navigate} />;
      case '/admin':
        return <AdminDashboardPage />;
      default:
        return (
          <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
            <h1 className="font-display text-4xl font-bold text-[#641E16]">Page Not Found</h1>
            <p className="text-sm text-[#4B3F36]">
              The requested Vedic astrology page could not be found.
            </p>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="inline-block px-5 py-2.5 bg-[#641E16] text-white text-sm font-semibold rounded-lg"
            >
              Return to Homepage
            </a>
          </div>
        );
    }
  };

  return (
    <Layout currentPath={basePathname} navigate={navigate}>
      {renderPage()}
    </Layout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <RouterView />
      </AppProvider>
    </ErrorBoundary>
  );
}
