import React, { useEffect, useState } from 'react';
import { Award, Check, Copy, Download, FileJson, Mail, Phone, Printer, ShieldAlert, Trash2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { authFetch } from '../lib/authClient';
import type { SupportedLanguage } from '../i18n/translations';

interface SavedProfile {
  id: string;
  name: string;
  birthDate: string;
  birthTime: string;
  placeName: string;
  latitude: number;
  longitude: number;
  timezone: string;
  ayanamsa: string;
  houseSystem: string;
  nodeMode: string;
}

interface SavedReport {
  id: string;
  profileId: string;
  title: string;
  lagnaSign: string;
  moonSign: string;
  nakshatra: string;
}

interface BookingRow {
  id: string;
  astrologerName: string;
  packageTitle: string;
  channel: string;
  scheduledDate: string;
  scheduledTime: string;
  amountPaise: number;
  status: string;
}

interface QuestionRow {
  id: string;
  category: string;
  questionText: string;
  answerText?: string;
  status: string;
  amountPaise: number;
}

interface OrderRow {
  id: string;
  orderNumber: string;
  items: Array<{ name: string; qty: number; unitPricePaise: number }>;
  totalPaise: number;
  taxPaise?: number;
  shippingPaise?: number;
  discountPaise?: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  shippingAddress?: string;
  courierName?: string;
  trackingNumber?: string;
  deliveryNotes?: string;
}

export const DashboardPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
  const {
    authReady,
    userDoc,
    isAuthenticated,
    isProfileComplete,
    openAuthModal,
    completeUserProfile,
    referralConfig,
    refreshUserDoc,
    setLanguage,
    astrologers,
    settings,
    notify,
  } = useApp();

  const [tab, setTab] = useState<'overview' | 'kundlis' | 'points' | 'consults' | 'orders' | 'privacy'>('overview');
  const [profiles, setProfiles] = useState<SavedProfile[]>([]);
  const [reports, setReports] = useState<SavedReport[]>([]);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);

  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editGotra, setEditGotra] = useState('');
  const [editLang, setEditLang] = useState<SupportedLanguage>('en');

  const accountEmail = userDoc?.email || '';

  const [copiedReferral, setCopiedReferral] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState<OrderRow | null>(null);

  // Verified Review Submission
  const [reviewTargetId, setReviewTargetId] = useState(astrologers[0]?.id || 'ms-bala');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    if (userDoc) {
      setEditName(userDoc.displayName || '');
      setEditPhone(userDoc.phone || '');
      setEditCity(userDoc.city || '');
      setEditGotra(userDoc.gotra || '');
      setEditLang(userDoc.preferredLanguage || 'en');
    }
  }, [userDoc]);

  const loadAccountData = async () => {
    if (!isAuthenticated) return;
    try {
      const sumRes = await authFetch('/api/account/summary');
      if (sumRes.ok) {
        const s = await sumRes.json();
        if (Array.isArray(s.birthProfiles)) setProfiles(s.birthProfiles);
        if (Array.isArray(s.kundliReports)) setReports(s.kundliReports);
        if (Array.isArray(s.bookings)) setBookings(s.bookings);
        if (Array.isArray(s.paidQuestions)) setQuestions(s.paidQuestions);
        if (Array.isArray(s.orders)) setOrders(s.orders);
      }
    } catch {
      // Server summary optional fallback
    }
  };

  useEffect(() => {
    loadAccountData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  if (!authReady) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center text-sm text-[#6B5E54]">
        Loading your Dasha Marg account...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
        <h1 className="font-display text-4xl font-bold text-[#641E16]">Sign In or Register</h1>
        <p className="text-sm text-[#4B3F36]">
          Access your saved birth profiles, downloadable Kundli PDFs, points balance, consultations, referral code, and store orders.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => openAuthModal('register')}
            className="px-6 py-3 bg-[#641E16] hover:bg-[#D35400] text-white font-semibold rounded-lg text-sm"
          >
            Register Free Account
          </button>
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="px-6 py-3 border border-[#D4C3A8] bg-white text-[#641E16] font-semibold rounded-lg text-sm"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLanguage(editLang);
      await completeUserProfile({
        displayName: editName.trim(),
        phone: editPhone.trim(),
        city: editCity.trim() || undefined,
        gotra: editGotra.trim() || undefined,
      });
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save profile.', 'error');
    }
  };

  const handleCopyReferralCode = async () => {
    if (!userDoc?.referralCode) return;
    try {
      await navigator.clipboard.writeText(userDoc.referralCode);
      setCopiedReferral(true);
      notify('Referral code copied to clipboard.', 'success');
      window.setTimeout(() => setCopiedReferral(false), 2000);
    } catch {
      notify(`Share referral code: ${userDoc.referralCode}`, 'info');
    }
  };

  const handleDownloadProfilePdf = async (p: SavedProfile, lang: 'en' | 'hi' = 'en') => {
    try {
      const res = await authFetch('/api/astrology/kundli/pdf', {
        method: 'POST',
        body: JSON.stringify({
          name: p.name,
          birthDate: p.birthDate,
          birthTime: p.birthTime,
          placeName: p.placeName,
          latitude: p.latitude,
          longitude: p.longitude,
          timezone: p.timezone,
          ayanamsa: p.ayanamsa || 'lahiri',
          houseSystem: p.houseSystem || 'whole_sign',
          nodeMode: p.nodeMode === 'true' ? 'true' : 'mean',
          brandName: settings.brandName,
          language: lang,
        }),
      });
      if (!res.ok) throw new Error('PDF generation failed.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${p.name.replace(/[^a-zA-Z0-9_-]/g, '_')}_Kundli_${lang === 'hi' ? 'Hindi' : 'English'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      notify(lang === 'hi' ? 'हिन्दी कुंडली PDF डाउनलोड हो गई।' : 'English Kundli PDF downloaded.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to download PDF.', 'error');
    }
  };

  const handleDeleteProfile = async (id: string) => {
    try {
      await authFetch(`/api/account/birth-profiles/${id}`, { method: 'DELETE' });
      setProfiles((prev) => prev.filter((p) => p.id !== id));
      notify('Birth profile deleted.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to delete profile.', 'error');
    }
  };

  const handleExportJson = () => {
    const bundle = {
      exportedAt: new Date().toISOString(),
      account: userDoc,
      birthProfiles: profiles,
      kundliReports: reports,
      referralPoints: userDoc?.referralPoints ?? 0,
      bookings,
      paidQuestions: questions,
      orders,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dashamarg_account_export_${(userDoc?.uid || 'member').slice(0, 8)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleRequestDeletion = async () => {
    try {
      const res = await authFetch('/api/account/request-deletion', { method: 'POST' });
      if (!res.ok) throw new Error('Unable to record deletion request.');
      await refreshUserDoc();
      notify('Account deletion request recorded. Our privacy desk at 73801-23661 will process it per policy.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to record deletion request.', 'error');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/account/reviews', {
        method: 'POST',
        body: JSON.stringify({
          targetType: 'astrologer',
          targetId: reviewTargetId,
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Unable to submit review.');
      }
      setReviewComment('');
      notify('Review submitted for admin moderation. Thank you for authentic feedback.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to submit review.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">My Account</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1">
            Welcome, {userDoc?.displayName || 'Devotee'}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#4B3F36]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Mail className="w-3.5 h-3.5 text-[#D35400]" />
              <span>{accountEmail || 'Email not linked'}</span>
            </span>
            {userDoc?.phone && (
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Phone className="w-3.5 h-3.5 text-[#D35400]" />
                <span>{userDoc.phone}</span>
              </span>
            )}
          </div>
          {!isProfileComplete && (
            <button
              type="button"
              onClick={() => openAuthModal('complete')}
              className="mt-2.5 px-3 py-1.5 bg-[#FFF4E5] border border-[#F5B041] text-[#6E2C00] text-xs font-semibold rounded-lg"
            >
              Action Needed: Add your Mobile Number to unlock Kundli &amp; PDF exports →
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {userDoc?.referralCode && (
            <div className="bg-white border border-[#E5D5B8] rounded-xl px-4 py-2.5 text-xs">
              <div className="text-[11px] text-[#6B5E54]">Your Referral Code</div>
              <div className="font-mono text-sm font-bold text-[#D35400]">{userDoc.referralCode}</div>
            </div>
          )}
          <div className="bg-white border border-[#E5D5B8] rounded-xl px-5 py-3 flex items-center gap-3">
            <Award className="w-5 h-5 text-[#1E6B3A]" />
            <div>
              <div className="text-[11px] text-[#6B5E54]">Points Balance</div>
              <div className="font-mono text-lg font-bold text-[#1E6B3A] tabular-nums">
                {userDoc?.referralPoints ?? 0} pts
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex overflow-x-auto gap-2 border-b border-[#E8DAC3] pb-2">
        {[
          ['overview', 'Profile & Feedback'],
          ['kundlis', `Birth Profiles & Kundlis (${profiles.length})`],
          ['points', 'Points & Rewards'],
          ['consults', `Bookings & Questions (${bookings.length + questions.length})`],
          ['orders', `Orders & Invoices (${orders.length})`],
          ['privacy', 'Data Export & Privacy'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id as typeof tab)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === id ? 'bg-[#641E16] text-white' : 'bg-white border border-[#E5D5B8] text-[#4B3F36]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleSaveProfile} className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-bold text-[#641E16]">Account Profile</h2>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#FAF4E8] border border-[#E5D5B8] text-[#6B5E54]">
                Member Account
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Registered Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8A7B6D] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  readOnly
                  value={accountEmail || 'No email on file'}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-[#E5D5B8] bg-[#FAF4E8] text-[#29231F] font-medium rounded-lg cursor-default"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Display Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">City</label>
                <input
                  type="text"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  placeholder="Mohali / Chandigarh"
                  className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Gotra</label>
                <input
                  type="text"
                  value={editGotra}
                  onChange={(e) => setEditGotra(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Language</label>
                <select
                  value={editLang}
                  onChange={(e) => setEditLang(e.target.value as SupportedLanguage)}
                  className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg bg-white"
                >
                  <option value="en">English</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                </select>
              </div>
            </div>

            <button type="submit" className="px-5 py-2.5 bg-[#641E16] hover:bg-[#D35400] text-white text-xs font-semibold rounded-lg transition-colors">
              Save Profile Changes
            </button>
            {referralConfig?.enabled && userDoc?.referralCode && (
              <div className="mt-3 p-3.5 bg-[#F2FBF5] border border-[#C6E9D2] rounded-xl text-xs text-[#1E6B3A] space-y-1">
                <div className="font-semibold">
                  Refer &amp; Earn Points: Share code <span className="font-mono font-bold">{userDoc.referralCode}</span>
                </div>
                <p>
                  You earn {referralConfig.pointsPerReferral ?? 50} reward points whenever a friend registers using your referral code.
                </p>
              </div>
            )}
          </form>

          <form onSubmit={handleReviewSubmit} className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">Submit Authentic Consultation Review</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Astrologer</label>
                <select
                  value={reviewTargetId}
                  onChange={(e) => setReviewTargetId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg bg-white"
                >
                  {astrologers.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.displayName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Rating</label>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg bg-white"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} / 5 Stars
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <textarea
              required
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share your genuine consultation experience..."
              className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
            />
            <button type="submit" className="px-5 py-2.5 bg-[#D35400] text-white text-xs font-semibold rounded-lg">
              Submit Review
            </button>
          </form>
        </div>
      )}

      {tab === 'kundlis' && (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">Saved Birth Profiles</h2>
            <button
              type="button"
              onClick={() => navigate('/kundli')}
              className="px-4 py-2.5 min-h-[40px] bg-[#D35400] text-white text-xs font-semibold rounded-lg"
            >
              + Compute New Kundli
            </button>
          </div>
          {profiles.length === 0 ? (
            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 text-sm text-[#6B5E54]">
              No saved birth profiles yet. Generate a Kundli and click "Save to Account".
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {profiles.map((p) => (
                <div key={p.id} className="bg-white border border-[#E5D5B8] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="font-display text-xl font-bold text-[#641E16] break-words">{p.name}</div>
                    <div className="text-xs text-[#4B3F36] font-mono">
                      {p.birthDate} · {p.birthTime}
                    </div>
                    <div className="text-xs text-[#6B5E54] break-words">{p.placeName}</div>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDownloadProfilePdf(p, 'en')}
                      className="inline-flex items-center gap-1 min-h-[38px] px-2.5 py-1.5 bg-[#641E16] hover:bg-[#D35400] text-white text-xs font-semibold rounded-lg"
                      title="Download PDF in English"
                      aria-label="Download English PDF"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>EN</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadProfilePdf(p, 'hi')}
                      className="inline-flex items-center gap-1 min-h-[38px] px-2.5 py-1.5 bg-[#D35400] hover:bg-[#641E16] text-white text-xs font-semibold rounded-lg"
                      title="Download PDF in Hindi"
                      aria-label="Download Hindi PDF"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>हिन्दी</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProfile(p.id)}
                      className="inline-flex items-center justify-center min-h-[38px] min-w-[38px] p-2 border border-[#D4C3A8] text-[#B03A2E] rounded-lg"
                      title="Delete Profile"
                      aria-label="Delete Profile"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'points' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F2FBF5] border border-[#C6E9D2] flex items-center justify-center">
                  <Award className="w-5 h-5 text-[#1E6B3A]" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#6B5E54]">
                    Total Devotee Points
                  </div>
                  <div className="font-mono text-2xl font-bold text-[#1E6B3A] tabular-nums">
                    {userDoc?.referralPoints ?? 0} pts
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#4B3F36] leading-relaxed">
                Your points are credited automatically whenever friends or family join Dasha Marg with your referral code.
              </p>
            </div>

            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 sm:p-6 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-[#6B5E54]">
                Share Your Referral Code
              </div>
              {userDoc?.referralCode ? (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="px-4 py-2.5 bg-[#FAF4E8] border border-[#E5D5B8] rounded-xl font-mono text-lg font-bold text-[#D35400]">
                    {userDoc.referralCode}
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyReferralCode}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 bg-[#641E16] hover:bg-[#D35400] text-white text-xs font-semibold rounded-xl transition-colors"
                  >
                    {copiedReferral ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedReferral ? 'Copied' : 'Copy Code'}</span>
                  </button>
                </div>
              ) : (
                <p className="text-xs text-[#6B5E54]">Complete your profile to generate your referral code.</p>
              )}
              <div className="text-xs text-[#1E6B3A] bg-[#F2FBF5] border border-[#C6E9D2] rounded-xl px-3.5 py-2.5">
                Earn <strong>{referralConfig?.pointsPerReferral ?? 50} points</strong> for every new devotee account created using your code.
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'consults' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-2xl font-bold text-[#641E16]">Scheduled Appointments</h3>
            {bookings.length === 0 ? (
              <p className="text-sm text-[#6B5E54]">No appointments scheduled yet.</p>
            ) : (
              bookings.map((b) => (
                <div key={b.id} className="p-4 border border-[#F0E3CC] rounded-xl text-xs space-y-1">
                  <div className="flex justify-between font-semibold text-[#641E16]">
                    <span>{b.packageTitle}</span>
                    <span className="uppercase">{b.status}</span>
                  </div>
                  <div>
                    {b.astrologerName} · {b.scheduledDate} at {b.scheduledTime} ({b.channel})
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-2xl font-bold text-[#641E16]">Paid Questions</h3>
            {questions.length === 0 ? (
              <p className="text-sm text-[#6B5E54]">No paid questions submitted yet.</p>
            ) : (
              questions.map((q) => (
                <div key={q.id} className="p-4 border border-[#F0E3CC] rounded-xl text-xs space-y-2">
                  <div className="flex justify-between font-semibold text-[#641E16]">
                    <span>{q.category}</span>
                    <span className="uppercase">{q.status}</span>
                  </div>
                  <p className="text-[#29231F]">{q.questionText}</p>
                  {q.answerText && (
                    <div className="p-3 bg-[#FFFDF9] border border-[#E5D5B8] rounded-lg text-[#4B3F36]">
                      <strong>Astrologer Reply:</strong> {q.answerText}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#641E16]">Spiritual Store Orders</h2>
          {orders.length === 0 ? (
            <p className="text-sm text-[#6B5E54]">No store orders placed yet.</p>
          ) : (
            <div className="space-y-3">
              {orders.map((o) => (
                <div key={o.id} className="p-4 border border-[#F0E3CC] rounded-xl flex flex-col sm:flex-row sm:items-start md:items-center justify-between gap-4 text-xs">
                  <div className="min-w-0 space-y-1">
                    <div className="font-mono font-bold text-[#641E16] text-sm">{o.orderNumber}</div>
                    <div className="text-[#4B3F36] break-words">
                      {o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}
                    </div>
                    <div className="text-[#6B5E54] break-words">
                      Payment: {o.paymentMethod.toUpperCase()} ({o.paymentStatus}) · Status:{' '}
                      <span className="font-semibold uppercase text-[#641E16]">{o.orderStatus}</span>
                    </div>
                    {(o.courierName || o.trackingNumber || o.deliveryNotes) && (
                      <div className="text-[11px] text-[#1E6B3A] font-medium mt-0.5 break-words">
                        {o.courierName ? `Courier: ${o.courierName}` : ''}
                        {o.trackingNumber ? ` · Tracking: ${o.trackingNumber}` : ''}
                        {o.deliveryNotes ? ` · ${o.deliveryNotes}` : ''}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <span className="font-mono font-bold text-sm text-[#641E16] tabular-nums">
                      ₹{(o.totalPaise / 100).toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(o)}
                      className="inline-flex items-center justify-center gap-1 min-h-[40px] px-3 py-1.5 border border-[#D4C3A8] rounded-lg font-semibold text-[#641E16]"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Invoice</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {invoiceOrder && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
              <div className="bg-white border border-[#E5D5B8] rounded-2xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-4 text-xs">
                <div className="flex justify-between items-center gap-3 border-b border-[#E8DAC3] pb-3">
                  <div>
                    <div className="font-display text-2xl font-bold text-[#641E16]">{settings.brandName}</div>
                    <div className="text-[#6B5E54]">Tax Invoice · {invoiceOrder.orderNumber}</div>
                  </div>
                  <button type="button" onClick={() => setInvoiceOrder(null)} className="text-[#641E16] font-semibold px-2 py-1 shrink-0">
                    Close
                  </button>
                </div>
                <div className="space-y-1 break-words">
                  <div><strong>Customer:</strong> {userDoc?.displayName}</div>
                  <div><strong>Email:</strong> {accountEmail || '—'}</div>
                  <div><strong>Shipping Address:</strong> {invoiceOrder.shippingAddress || '—'}</div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-y border-[#E8DAC3] py-2">
                    <tbody>
                      {invoiceOrder.items.map((it, idx) => (
                        <tr key={idx}>
                          <td className="py-1.5 pr-3">{it.name} × {it.qty}</td>
                          <td className="py-1.5 text-right font-mono whitespace-nowrap tabular-nums">₹{((it.unitPricePaise * it.qty) / 100).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex justify-between font-bold text-sm text-[#641E16]">
                  <span>Total Paid ({invoiceOrder.paymentMethod.toUpperCase()})</span>
                  <span className="font-mono tabular-nums">₹{(invoiceOrder.totalPaise / 100).toFixed(2)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full min-h-[44px] py-2.5 bg-[#641E16] text-white font-semibold rounded-lg"
                >
                  Print Invoice
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'privacy' && (
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-5 max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-[#641E16]">Privacy & Data Controls</h2>
          <p className="text-sm text-[#4B3F36]">
            Account Status: <strong className="uppercase">{userDoc?.status}</strong>. You retain full control over your personal birth records and account history.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#641E16] text-white text-xs font-semibold rounded-lg"
            >
              <FileJson className="w-4 h-4" />
              <span>Export My Data (JSON)</span>
            </button>
            <button
              type="button"
              onClick={handleRequestDeletion}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#B03A2E] text-[#B03A2E] text-xs font-semibold rounded-lg"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Request Account Deletion</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
