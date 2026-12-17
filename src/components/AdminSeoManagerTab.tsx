import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  Link2,
  Plus,
  RefreshCw,
  SearchCheck,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { authFetch } from '../lib/authClient';
import type { BlogPostEntry } from '../data/catalog';
import type { SeoOverrideRecord, SeoRedirectRecord } from '../server/store';
import type { SeoAuditReport, SitemapGroup } from '../server/seoTools';

interface AdminSeoManagerTabProps {
  notify: (msg: string, kind?: 'success' | 'error' | 'info') => void;
  refreshCatalog: () => Promise<void>;
}

type SeoSubTab = 'audit' | 'blogs' | 'overrides' | 'redirects';

export const AdminSeoManagerTab: React.FC<AdminSeoManagerTabProps> = ({ notify, refreshCatalog }) => {
  const [subTab, setSubTab] = useState<SeoSubTab>('audit');
  const [loading, setLoading] = useState(false);

  // Audit
  const [audit, setAudit] = useState<SeoAuditReport | null>(null);

  // Blogs
  const [blogs, setBlogs] = useState<BlogPostEntry[]>([]);
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [blogForm, setBlogForm] = useState({
    title: '',
    slug: '',
    category: 'Vedic Jyotish',
    authorName: 'Ms. Bala & Mr. Rajesh Kaushik',
    excerpt: '',
    content: '',
    seoTitle: '',
    metaDescription: '',
    publishedAt: new Date().toISOString().slice(0, 10),
    published: true,
  });

  // SEO Overrides
  const [overrides, setOverrides] = useState<SeoOverrideRecord[]>([]);
  const [overrideForm, setOverrideForm] = useState({
    path: '/',
    seoTitle: '',
    metaDescription: '',
    canonicalUrl: '',
    robots: 'index, follow' as 'index, follow' | 'noindex, nofollow',
    h1Override: '',
    introOverride: '',
    ogImage: '',
    status: 'published' as 'published' | 'draft' | 'scheduled',
    publishAt: '',
  });

  // Redirects
  const [redirects, setRedirects] = useState<SeoRedirectRecord[]>([]);
  const [redirectForm, setRedirectForm] = useState({
    fromPath: '',
    toPath: '',
    statusCode: 301 as 301 | 302,
    note: '',
  });

  const loadSeoData = async () => {
    setLoading(true);
    try {
      const [auditRes, blogRes, ovRes, redRes] = await Promise.all([
        authFetch('/api/admin/seo/audit'),
        authFetch('/api/admin/blogs'),
        authFetch('/api/admin/seo/overrides'),
        authFetch('/api/admin/seo/redirects'),
      ]);
      if (auditRes.ok) {
        const d = await auditRes.json();
        setAudit(d.audit || null);
      }
      if (blogRes.ok) {
        const d = await blogRes.json();
        setBlogs(d.blogPosts || []);
      }
      if (ovRes.ok) {
        const d = await ovRes.json();
        setOverrides(d.overrides || []);
      }
      if (redRes.ok) {
        const d = await redRes.json();
        setRedirects(d.redirects || []);
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load SEO console data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSeoData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetBlogForm = () => {
    setEditingBlogId(null);
    setBlogForm({
      title: '',
      slug: '',
      category: 'Vedic Jyotish',
      authorName: 'Ms. Bala & Mr. Rajesh Kaushik',
      excerpt: '',
      content: '',
      seoTitle: '',
      metaDescription: '',
      publishedAt: new Date().toISOString().slice(0, 10),
      published: true,
    });
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isEdit = Boolean(editingBlogId);
      const res = await authFetch(isEdit ? `/api/admin/blogs/${editingBlogId}` : '/api/admin/blogs', {
        method: isEdit ? 'PATCH' : 'POST',
        body: JSON.stringify(blogForm),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Could not save blog post.');
      notify(isEdit ? 'Blog article updated.' : 'Blog article created.', 'success');
      resetBlogForm();
      await Promise.all([loadSeoData(), refreshCatalog()]);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save blog post.', 'error');
    }
  };

  const handleToggleBlogPublished = async (post: BlogPostEntry) => {
    try {
      const res = await authFetch(`/api/admin/blogs/${post.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ published: !post.published }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Could not toggle publish state.');
      notify(`${post.title} is now ${!post.published ? 'Published' : 'Draft'}.`, 'success');
      await Promise.all([loadSeoData(), refreshCatalog()]);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update blog post.', 'error');
    }
  };

  const handleDeleteBlog = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/blogs/${id}`, { method: 'DELETE' });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Delete failed.');
      notify('Blog post deleted.', 'info');
      await Promise.all([loadSeoData(), refreshCatalog()]);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete blog post.', 'error');
    }
  };

  const handleSaveOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/seo/overrides', {
        method: 'POST',
        body: JSON.stringify(overrideForm),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Could not save SEO override.');
      notify(`SEO override saved for ${d.override.path}.`, 'success');
      await Promise.all([loadSeoData(), refreshCatalog()]);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save SEO override.', 'error');
    }
  };

  const handleDeleteOverride = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/seo/overrides/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete override failed.');
      notify('SEO override removed.', 'info');
      await Promise.all([loadSeoData(), refreshCatalog()]);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to remove override.', 'error');
    }
  };

  const handleSaveRedirect = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/seo/redirects', {
        method: 'POST',
        body: JSON.stringify(redirectForm),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Could not save redirect.');
      notify(`Redirect saved: ${d.redirect.fromPath} → ${d.redirect.toPath}`, 'success');
      setRedirectForm({ fromPath: '', toPath: '', statusCode: 301, note: '' });
      await loadSeoData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save redirect.', 'error');
    }
  };

  const handleToggleRedirect = async (r: SeoRedirectRecord) => {
    try {
      const res = await authFetch(`/api/admin/seo/redirects/${r.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !r.isActive }),
      });
      if (!res.ok) throw new Error('Update failed.');
      notify(`Redirect ${r.fromPath} ${!r.isActive ? 'activated' : 'paused'}.`, 'success');
      await loadSeoData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to toggle redirect.', 'error');
    }
  };

  const handleDeleteRedirect = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/seo/redirects/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      notify('Redirect rule removed.', 'info');
      await loadSeoData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete redirect.', 'error');
    }
  };

  const sitemapGroups: SitemapGroup[] = ['core', 'horoscopes', 'panchang', 'guides', 'hi'];

  return (
    <div className="space-y-5">
      {/* Sub-tab header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E5D5B8] rounded-2xl p-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['audit', 'Live SEO Audit & Sitemaps', SearchCheck],
              ['blogs', `Blog & Article CMS (${blogs.length})`, FileText],
              ['overrides', `Metadata & Indexing (${overrides.length})`, Globe],
              ['redirects', `301/302 Redirects (${redirects.length})`, Link2],
            ] as Array<[SeoSubTab, string, React.ElementType]>
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                subTab === id
                  ? 'bg-[#641E16] text-white'
                  : 'bg-[#FAF4E8] text-[#4B3F36] border border-[#E5D5B8] hover:border-[#641E16]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={loadSeoData}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#D4C3A8] text-[#641E16] text-xs font-semibold rounded-lg"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Run Live Audit</span>
        </button>
      </div>

      {/* 1. LIVE SEO AUDIT & SPLIT SITEMAPS */}
      {subTab === 'audit' && (
        <div className="space-y-5">
          {audit && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                  ['Total Indexed URLs', String(audit.totalIndexedUrls), 'Across 5 XML sitemaps'],
                  [
                    'Duplicate Titles',
                    String(audit.duplicateTitles.length),
                    audit.duplicateTitles.length === 0 ? 'All unique <title> tags' : 'Review collisions below',
                  ],
                  [
                    'Duplicate Meta Desc',
                    String(audit.duplicateDescriptions.length),
                    audit.duplicateDescriptions.length === 0 ? 'All unique descriptions' : 'Review collisions below',
                  ],
                  [
                    'Orphan Hreflang Links',
                    String(audit.orphanHreflangs.length),
                    audit.orphanHreflangs.length === 0 ? '100% EN/HI parity' : 'Missing HI target URLs',
                  ],
                  [
                    'Active Redirects / Noindex',
                    `${audit.activeRedirectsCount} / ${audit.noindexOverridesCount}`,
                    `${audit.publishedBlogsCount} live blogs · ${audit.draftOrScheduledBlogsCount} draft/sched`,
                  ],
                ].map(([label, val, sub]) => (
                  <div key={label} className="bg-white border border-[#E5D5B8] rounded-2xl p-4 space-y-1">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#6B5E54]">{label}</div>
                    <div className="font-display text-2xl font-bold text-[#641E16]">{val}</div>
                    <div className="text-[11px] text-[#6B5E54]">{sub}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-bold text-[#641E16]">Split XML Sitemaps & Robots</h3>
                    <span className="text-[11px] font-mono text-[#6B5E54]">
                      Canonical Base: {audit.baseUrl}
                    </span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <a
                      href="/sitemap.xml"
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#FAF4E8] border border-[#E5D5B8] font-semibold text-[#641E16] hover:border-[#D35400]"
                    >
                      <span>/sitemap.xml (Master Sitemap Index)</span>
                      <span className="inline-flex items-center gap-1 text-[#D35400]">
                        {audit.totalIndexedUrls} URLs <ExternalLink className="w-3.5 h-3.5" />
                      </span>
                    </a>
                    {sitemapGroups.map((group) => (
                      <a
                        key={group}
                        href={`/sitemap-${group}.xml`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-[#E5D5B8] text-[#4B3F36] hover:border-[#D35400]"
                      >
                        <span className="font-mono">/sitemap-{group}.xml</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#641E16]">
                          {audit.bucketCounts[group]} URLs <ExternalLink className="w-3 h-3 text-[#D35400]" />
                        </span>
                      </a>
                    ))}
                    <a
                      href="/robots.txt"
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-[#E5D5B8] text-[#4B3F36] hover:border-[#D35400]"
                    >
                      <span className="font-mono">/robots.txt</span>
                      <ExternalLink className="w-3 h-3 text-[#D35400]" />
                    </a>
                  </div>
                </div>

                <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3 text-xs">
                  <h3 className="font-display text-xl font-bold text-[#641E16]">Technical SEO Diagnostics</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#FAF4E8]">
                      <span>Title length &gt; 60 chars</span>
                      <span className="font-semibold text-[#641E16]">{audit.longTitles.length}</span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#FAF4E8]">
                      <span>Meta description &lt; 120 chars</span>
                      <span className="font-semibold text-[#641E16]">{audit.shortDescriptions.length}</span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#FAF4E8]">
                      <span>Meta description &gt; 165 chars</span>
                      <span className="font-semibold text-[#641E16]">{audit.longDescriptions.length}</span>
                    </div>
                  </div>

                  {audit.duplicateTitles.length === 0 &&
                  audit.duplicateDescriptions.length === 0 &&
                  audit.orphanHreflangs.length === 0 ? (
                    <div className="p-3 rounded-xl bg-[#E9F7EF] border border-[#1E6B3A]/20 text-[#1E6B3A] flex items-center gap-2 font-semibold">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>All {audit.totalIndexedUrls} indexed URLs passed duplicate, hreflang, and length checks.</span>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {audit.duplicateTitles.slice(0, 6).map((dup) => (
                        <div key={dup.title} className="p-2.5 rounded-lg bg-[#FDECEA] text-[#922B21]">
                          <div className="font-semibold flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" /> Duplicate Title: {dup.title}
                          </div>
                          <div className="font-mono text-[11px] mt-1">{dup.paths.join(', ')}</div>
                        </div>
                      ))}
                      {audit.duplicateDescriptions.slice(0, 6).map((dup) => (
                        <div key={dup.description} className="p-2.5 rounded-lg bg-[#FFF8EC] text-[#B7791F]">
                          <div className="font-semibold">Duplicate Meta Description ({dup.paths.length} pages)</div>
                          <div className="font-mono text-[11px] mt-1">{dup.paths.join(', ')}</div>
                        </div>
                      ))}
                      {audit.orphanHreflangs.slice(0, 6).map((oh) => (
                        <div key={oh.targetHiPath} className="p-2.5 rounded-lg bg-[#FDECEA] text-[#922B21]">
                          Orphan hreflang: {oh.sourcePath} → {oh.targetHiPath}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* 2. BLOG & ARTICLE CMS */}
      {subTab === 'blogs' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleSaveBlog} className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3 h-fit text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#641E16]">
                {editingBlogId ? 'Edit Blog Article' : 'Publish New Article'}
              </h3>
              {editingBlogId && (
                <button type="button" onClick={resetBlogForm} className="text-[#D35400] font-semibold">
                  Cancel Edit
                </button>
              )}
            </div>
            <input
              type="text"
              required
              value={blogForm.title}
              onChange={(e) => setBlogForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Article Title"
              className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={blogForm.slug}
                onChange={(e) => setBlogForm((p) => ({ ...p, slug: e.target.value }))}
                placeholder="Slug (auto if blank)"
                className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg font-mono"
              />
              <input
                type="text"
                required
                value={blogForm.category}
                onChange={(e) => setBlogForm((p) => ({ ...p, category: e.target.value }))}
                placeholder="Category"
                className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={blogForm.authorName}
                onChange={(e) => setBlogForm((p) => ({ ...p, authorName: e.target.value }))}
                placeholder="Author Name"
                className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg"
              />
              <input
                type="date"
                value={blogForm.publishedAt}
                onChange={(e) => setBlogForm((p) => ({ ...p, publishedAt: e.target.value }))}
                className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg font-mono"
              />
            </div>
            <input
              type="text"
              value={blogForm.seoTitle}
              onChange={(e) => setBlogForm((p) => ({ ...p, seoTitle: e.target.value }))}
              placeholder="SEO <title> (optional, <= 60 chars)"
              className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg"
            />
            <textarea
              rows={2}
              value={blogForm.metaDescription}
              onChange={(e) => setBlogForm((p) => ({ ...p, metaDescription: e.target.value }))}
              placeholder="Meta Description (optional, 120–160 chars)"
              className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg"
            />
            <textarea
              required
              rows={2}
              value={blogForm.excerpt}
              onChange={(e) => setBlogForm((p) => ({ ...p, excerpt: e.target.value }))}
              placeholder="Short Excerpt"
              className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg"
            />
            <textarea
              required
              rows={5}
              value={blogForm.content}
              onChange={(e) => setBlogForm((p) => ({ ...p, content: e.target.value }))}
              placeholder="Article Markdown Content (supports ## headings, - bullets, [links](/kundli))"
              className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg font-mono"
            />
            <label className="flex items-center gap-2 font-semibold text-[#641E16]">
              <input
                type="checkbox"
                checked={blogForm.published}
                onChange={(e) => setBlogForm((p) => ({ ...p, published: e.target.checked }))}
              />
              <span>Published (uncheck for Draft; future date schedules automatic go-live)</span>
            </label>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 bg-[#641E16] text-white font-semibold rounded-lg"
            >
              <Plus className="w-4 h-4" />
              <span>{editingBlogId ? 'Update Article' : 'Save Article'}</span>
            </button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {blogs.map((b) => {
              const today = new Date().toISOString().slice(0, 10);
              const isScheduled = b.published && b.publishedAt > today;
              return (
                <div key={b.id} className="bg-white border border-[#E5D5B8] rounded-2xl p-4 space-y-2 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-display text-lg font-bold text-[#641E16]">{b.title}</h4>
                        <span
                          className={`px-2 py-0.5 rounded font-semibold text-[10px] uppercase ${
                            !b.published
                              ? 'bg-[#FDECEA] text-[#922B21]'
                              : isScheduled
                                ? 'bg-[#FFF8EC] text-[#B7791F]'
                                : 'bg-[#E9F7EF] text-[#1E6B3A]'
                          }`}
                        >
                          {!b.published ? 'Draft' : isScheduled ? `Scheduled ${b.publishedAt}` : 'Published'}
                        </span>
                      </div>
                      <div className="text-[#6B5E54] font-mono mt-0.5">
                        /blog/{b.slug} · {b.category} · {b.publishedAt}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBlogId(b.id);
                          setBlogForm({
                            title: b.title,
                            slug: b.slug,
                            category: b.category,
                            authorName: b.authorName,
                            excerpt: b.excerpt,
                            content: b.content,
                            seoTitle: b.seoTitle || '',
                            metaDescription: b.metaDescription || '',
                            publishedAt: b.publishedAt || today,
                            published: b.published,
                          });
                        }}
                        className="px-2.5 py-1 border border-[#D4C3A8] rounded-lg font-semibold text-[#641E16]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleBlogPublished(b)}
                        className="px-2.5 py-1 bg-[#FAF4E8] border border-[#E5D5B8] rounded-lg font-semibold text-[#4B3F36]"
                      >
                        {b.published ? 'Move to Draft' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBlog(b.id)}
                        className="p-1.5 text-[#922B21] hover:bg-[#FDECEA] rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[#4B3F36]">{b.excerpt}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. SEO METADATA OVERRIDES & INDEXING */}
      {subTab === 'overrides' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleSaveOverride} className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3 h-fit text-xs">
            <h3 className="font-display text-xl font-bold text-[#641E16]">Override Any URL Metadata</h3>
            <p className="text-[#6B5E54]">
              Customize title, meta description, canonical, H1, or set <span className="font-mono">noindex</span> / draft scheduling for any English or Hindi URL path.
            </p>
            <input
              type="text"
              required
              value={overrideForm.path}
              onChange={(e) => setOverrideForm((p) => ({ ...p, path: e.target.value }))}
              placeholder="Route Path (e.g. /kundli or /hi/horoscope)"
              className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg font-mono"
            />
            <input
              type="text"
              value={overrideForm.seoTitle}
              onChange={(e) => setOverrideForm((p) => ({ ...p, seoTitle: e.target.value }))}
              placeholder="Custom <title> (optional)"
              className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg"
            />
            <textarea
              rows={2}
              value={overrideForm.metaDescription}
              onChange={(e) => setOverrideForm((p) => ({ ...p, metaDescription: e.target.value }))}
              placeholder="Custom Meta Description (optional)"
              className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg"
            />
            <input
              type="text"
              value={overrideForm.h1Override}
              onChange={(e) => setOverrideForm((p) => ({ ...p, h1Override: e.target.value }))}
              placeholder="SSR H1 Override (optional)"
              className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg"
            />
            <textarea
              rows={2}
              value={overrideForm.introOverride}
              onChange={(e) => setOverrideForm((p) => ({ ...p, introOverride: e.target.value }))}
              placeholder="SSR Editorial Intro Snippet (optional)"
              className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg"
            />
            <input
              type="text"
              value={overrideForm.canonicalUrl}
              onChange={(e) => setOverrideForm((p) => ({ ...p, canonicalUrl: e.target.value }))}
              placeholder="Custom Canonical URL (optional)"
              className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg font-mono"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={overrideForm.robots}
                onChange={(e) =>
                  setOverrideForm((p) => ({
                    ...p,
                    robots: e.target.value as 'index, follow' | 'noindex, nofollow',
                  }))
                }
                className="px-2.5 py-2 border border-[#D4C3A8] rounded-lg bg-white"
              >
                <option value="index, follow">index, follow</option>
                <option value="noindex, nofollow">noindex, nofollow</option>
              </select>
              <select
                value={overrideForm.status}
                onChange={(e) =>
                  setOverrideForm((p) => ({
                    ...p,
                    status: e.target.value as 'published' | 'draft' | 'scheduled',
                  }))
                }
                className="px-2.5 py-2 border border-[#D4C3A8] rounded-lg bg-white"
              >
                <option value="published">Published</option>
                <option value="draft">Draft (Noindex + Out of Sitemap)</option>
                <option value="scheduled">Scheduled Go-Live</option>
              </select>
            </div>
            {overrideForm.status === 'scheduled' && (
              <input
                type="datetime-local"
                value={overrideForm.publishAt}
                onChange={(e) => setOverrideForm((p) => ({ ...p, publishAt: e.target.value }))}
                className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg font-mono"
              />
            )}
            <button
              type="submit"
              className="w-full py-2.5 bg-[#641E16] text-white font-semibold rounded-lg"
            >
              Save SEO Override
            </button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {overrides.length === 0 ? (
              <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 text-xs text-[#6B5E54]">
                No custom SEO overrides configured yet. Programmatic defaults apply across all routes.
              </div>
            ) : (
              overrides.map((ov) => (
                <div key={ov.id} className="bg-white border border-[#E5D5B8] rounded-2xl p-4 space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#641E16]">{ov.path}</span>
                      <span
                        className={`px-2 py-0.5 rounded font-semibold text-[10px] uppercase ${
                          ov.robots === 'noindex, nofollow' || ov.status !== 'published'
                            ? 'bg-[#FDECEA] text-[#922B21]'
                            : 'bg-[#E9F7EF] text-[#1E6B3A]'
                        }`}
                      >
                        {ov.robots} · {ov.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setOverrideForm({
                            path: ov.path,
                            seoTitle: ov.seoTitle || '',
                            metaDescription: ov.metaDescription || '',
                            canonicalUrl: ov.canonicalUrl || '',
                            robots: ov.robots,
                            h1Override: ov.h1Override || '',
                            introOverride: ov.introOverride || '',
                            ogImage: ov.ogImage || '',
                            status: ov.status,
                            publishAt: ov.publishAt || '',
                          })
                        }
                        className="px-2.5 py-1 border border-[#D4C3A8] rounded font-semibold text-[#641E16]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteOverride(ov.id)}
                        className="p-1 text-[#922B21] hover:bg-[#FDECEA] rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {ov.seoTitle && (
                    <div className="text-[#4B3F36]">
                      <strong>Title:</strong> {ov.seoTitle}
                    </div>
                  )}
                  {ov.metaDescription && (
                    <div className="text-[#6B5E54]">
                      <strong>Description:</strong> {ov.metaDescription}
                    </div>
                  )}
                  {ov.h1Override && (
                    <div className="text-[#6B5E54]">
                      <strong>H1 Override:</strong> {ov.h1Override}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 4. 301/302 REDIRECT MANAGER */}
      {subTab === 'redirects' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleSaveRedirect} className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3 h-fit text-xs">
            <h3 className="font-display text-xl font-bold text-[#641E16]">Create 301 / 302 Redirect</h3>
            <p className="text-[#6B5E54]">
              Redirect legacy or changed URLs safely. Changing any Blog, Product, or Astrologer slug also auto-adds a 301 rule here.
            </p>
            <input
              type="text"
              required
              value={redirectForm.fromPath}
              onChange={(e) => setRedirectForm((p) => ({ ...p, fromPath: e.target.value }))}
              placeholder="From Path (e.g. /old-kundli-page)"
              className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg font-mono"
            />
            <input
              type="text"
              required
              value={redirectForm.toPath}
              onChange={(e) => setRedirectForm((p) => ({ ...p, toPath: e.target.value }))}
              placeholder="Target Path (e.g. /kundli)"
              className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg font-mono"
            />
            <select
              value={redirectForm.statusCode}
              onChange={(e) => setRedirectForm((p) => ({ ...p, statusCode: Number(e.target.value) as 301 | 302 }))}
              className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg bg-white"
            >
              <option value={301}>301 Permanent Redirect</option>
              <option value={302}>302 Temporary Redirect</option>
            </select>
            <input
              type="text"
              value={redirectForm.note}
              onChange={(e) => setRedirectForm((p) => ({ ...p, note: e.target.value }))}
              placeholder="Optional note (reason for redirect)"
              className="w-full px-3 py-2 border border-[#D4C3A8] rounded-lg"
            />
            <button type="submit" className="w-full py-2.5 bg-[#641E16] text-white font-semibold rounded-lg">
              Save Redirect Rule
            </button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            <div className="p-3 rounded-xl bg-[#FAF4E8] border border-[#E5D5B8] text-xs text-[#641E16] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#D35400] shrink-0" />
              <span>
                Built-in 301 canonicalization active: <span className="font-mono">/calculators/baby-name-by-nakshatra-calculator → /baby-names-by-nakshatra</span>
              </span>
            </div>
            {redirects.length === 0 ? (
              <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 text-xs text-[#6B5E54]">
                No custom redirect rules added yet.
              </div>
            ) : (
              redirects.map((r) => (
                <div key={r.id} className="bg-white border border-[#E5D5B8] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#641E16] text-white font-mono text-[10px]">
                        {r.statusCode}
                      </span>
                      <span className="font-mono font-semibold text-[#641E16]">{r.fromPath}</span>
                      <span className="text-[#D35400]">→</span>
                      <span className="font-mono font-semibold text-[#1E6B3A]">{r.toPath}</span>
                    </div>
                    <div className="text-[#6B5E54] mt-1">
                      Hits: <strong className="font-mono">{r.hits || 0}</strong>
                      {r.note ? ` · ${r.note}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleRedirect(r)}
                      className={`px-2.5 py-1 rounded font-semibold ${
                        r.isActive ? 'bg-[#E9F7EF] text-[#1E6B3A]' : 'bg-[#FAF4E8] text-[#6B5E54]'
                      }`}
                    >
                      {r.isActive ? 'Active' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRedirect(r.id)}
                      className="p-1.5 text-[#922B21] hover:bg-[#FDECEA] rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
