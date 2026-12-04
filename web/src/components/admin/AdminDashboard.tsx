'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderDown,
  Info,
  KeyRound,
  Layers,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Menu,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Tag,
  Trash2,
  User,
  Users,
  Video,
  Wand2,
  X,
} from 'lucide-react';
import type {
  AdminUserDTO,
  AnalyticsSummaryDTO,
  BlogPostDTO,
  ClientLogoDTO,
  DemoRequestDTO,
  IndustryDTO,
  MediaAssetDTO,
  PartnerDTO,
  PricingPlanDTO,
  SiteContentMap,
  SolutionDTO,
} from '@shared/types';
import { evaluatePasswordStrength, generateSuggestedPassword } from '@shared/math';
import { apiClient, setStoredAdminToken } from '@/lib/api-client';
import { DEFAULT_SITE_CONTENT } from '@/lib/site-content-defaults';
import { HikeLondonLogo } from '@/components/brand/EasyManagerLogo';
import { ImageDropzone } from '@/components/ui/ImageDropzone';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { AdminAnalyticsPanel } from '@/components/admin/AdminAnalyticsPanel';
import { AdminSiteContentPanel } from '@/components/admin/AdminSiteContentPanel';
import { AdminSolutionsIndustriesPanel } from '@/components/admin/AdminSolutionsIndustriesPanel';
import { AdminPricingPanel } from '@/components/admin/AdminPricingPanel';
import { AdminVideosPanel } from '@/components/admin/AdminVideosPanel';
import { AdminMediaExportsPanel } from '@/components/admin/AdminMediaExportsPanel';

type TabKey =
  | 'analytics'
  | 'content'
  | 'videos'
  | 'pages'
  | 'pricing'
  | 'blogs'
  | 'clients'
  | 'leads'
  | 'media'
  | 'account';

interface NavGroup {
  group: string;
  items: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    group: 'Insights',
    items: [{ key: 'analytics', label: 'Analytics & Visitors', icon: BarChart3 }],
  },
  {
    group: 'Dynamic CMS',
    items: [
      { key: 'content', label: 'Site Content Studio', icon: Sliders },
      { key: 'videos', label: 'Videos & YouTube', icon: Video },
      { key: 'pages', label: 'Solutions & Industries', icon: Layers },
      { key: 'pricing', label: 'Pricing Manager', icon: Tag },
      { key: 'blogs', label: 'Blog Publisher', icon: FileText },
      { key: 'clients', label: 'Clients & Partners', icon: Building2 },
    ],
  },
  {
    group: 'Operations',
    items: [
      { key: 'leads', label: 'Demo Leads & Users', icon: Calendar },
      { key: 'media', label: 'Media & Downloads', icon: FolderDown },
    ],
  },
  {
    group: 'Personal',
    items: [{ key: 'account', label: 'Account Security', icon: KeyRound }],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export function AdminDashboard({
  user,
  onUserUpdated,
  onLogout,
}: {
  user: AdminUserDTO;
  onUserUpdated: (user: AdminUserDTO) => void;
  onLogout: () => void;
}) {
  const [activeTab, setActiveTab] = useState<TabKey>('analytics');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [rangeDays, setRangeDays] = useState<number>(14);

  // Live dynamic collections
  const [analytics, setAnalytics] = useState<AnalyticsSummaryDTO | null>(null);
  const [siteContent, setSiteContent] = useState<SiteContentMap>(DEFAULT_SITE_CONTENT);
  const [blogs, setBlogs] = useState<BlogPostDTO[]>([]);
  const [solutions, setSolutions] = useState<SolutionDTO[]>([]);
  const [industries, setIndustries] = useState<IndustryDTO[]>([]);
  const [clients, setClients] = useState<ClientLogoDTO[]>([]);
  const [partners, setPartners] = useState<PartnerDTO[]>([]);
  const [demos, setDemos] = useState<DemoRequestDTO[]>([]);
  const [plans, setPlans] = useState<PricingPlanDTO[]>([]);
  const [users, setUsers] = useState<AdminUserDTO[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAssetDTO[]>([]);

  // Blog form state
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [blogTitle, setBlogTitle] = useState('');
  const [blogExcerpt, setBlogExcerpt] = useState('');
  const [blogContent, setBlogContent] = useState('');
  const [blogAuthor, setBlogAuthor] = useState(user.fullName || 'Hike London Team');
  const [blogRole, setBlogRole] = useState('E-commerce Specialist');
  const [blogReadMin, setBlogReadMin] = useState(5);
  const [blogTags, setBlogTags] = useState('E-commerce, Retail Software');
  const [blogCoverUrl, setBlogCoverUrl] = useState('');
  const [savingBlog, setSavingBlog] = useState(false);

  // Client logo form state (Add & Edit)
  const [editingClientId, setEditingClientId] = useState<string | null>(null);
  const [clientName, setClientName] = useState('');
  const [clientLogoUrl, setClientLogoUrl] = useState('');
  const [clientSortOrder, setClientSortOrder] = useState(1);

  // Partner form state (Add & Edit + Logo)
  const [editingPartnerId, setEditingPartnerId] = useState<string | null>(null);
  const [partnerName, setPartnerName] = useState('');
  const [partnerCategory, setPartnerCategory] = useState('Payments');
  const [partnerBadge, setPartnerBadge] = useState('Official Partner');
  const [partnerDesc, setPartnerDesc] = useState('');
  const [partnerLogoUrl, setPartnerLogoUrl] = useState('');

  // Leads / Users subtab
  const [leadsSubTab, setLeadsSubTab] = useState<'demos' | 'users'>('demos');

  // Account Settings state
  const [acctName, setAcctName] = useState(user.fullName);
  const [acctEmail, setAcctEmail] = useState(user.email);
  const [acctCurrentPw, setAcctCurrentPw] = useState('');
  const [acctNewPw, setAcctNewPw] = useState('');
  const [acctConfirmPw, setAcctConfirmPw] = useState('');
  const [showAcctCurrPw, setShowAcctCurrPw] = useState(false);
  const [showAcctNewPw, setShowAcctNewPw] = useState(false);
  const [showAcctConfirmPw, setShowAcctConfirmPw] = useState(false);
  const [showAcctPwGuide, setShowAcctPwGuide] = useState(false);
  const [acctSuggestSeed, setAcctSuggestSeed] = useState(1);
  const [savingAccount, setSavingAccount] = useState(false);

  const acctStrength = useMemo(() => evaluatePasswordStrength(acctNewPw), [acctNewPw]);
  const acctSuggestedPw = useMemo(
    () => generateSuggestedPassword(acctSuggestSeed),
    [acctSuggestSeed]
  );

  useEffect(() => {
    setAcctName(user.fullName);
    setAcctEmail(user.email);
  }, [user.fullName, user.email]);

  const notify = useCallback((type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setSidebarOpen(false);
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const refreshMedia = useCallback(async () => {
    try {
      const assets = await apiClient.getMediaAssets();
      setMediaAssets(assets);
    } catch {
      // Non-fatal if uploads dir empty
    }
  }, []);

  const refreshAnalytics = useCallback(async (days: number) => {
    try {
      const data = await apiClient.getAnalyticsSummary(days);
      setAnalytics(data);
    } catch {
      // Handled gracefully
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      const [an, sc, b, s, i, c, p, d, pr, us, md] = await Promise.all([
        apiClient.getAnalyticsSummary(rangeDays),
        apiClient.getSiteContent(),
        apiClient.getBlogPosts(),
        apiClient.getSolutions(),
        apiClient.getIndustries(),
        apiClient.getClientLogos(),
        apiClient.getPartners(),
        apiClient.getDemoRequests(),
        apiClient.getPricing(),
        apiClient.getUsers(),
        apiClient.getMediaAssets().catch(() => [] as MediaAssetDTO[]),
      ]);
      setAnalytics(an);
      setSiteContent(sc);
      setBlogs(b);
      setSolutions(s);
      setIndustries(i);
      setClients(c);
      setPartners(p);
      setDemos(d);
      setPlans(pr);
      setUsers(us);
      setMediaAssets(md);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [rangeDays, notify]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  async function handleChangeAnalyticsRange(days: number) {
    setRangeDays(days);
    await refreshAnalytics(days);
  }

  async function handleDownload(
    dataset: 'visitors' | 'demos' | 'users' | 'blogs' | 'pricing' | 'orders' | 'site-content',
    format: 'csv' | 'json'
  ) {
    try {
      await apiClient.downloadExport(dataset, format);
      notify('ok', `Downloaded ${dataset} (${format.toUpperCase()}) export.`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Download failed.');
    }
  }

  async function handleSignOut() {
    try {
      await apiClient.logoutAdmin();
    } catch {
      // Clear local session regardless
    }
    setStoredAdminToken(null);
    onLogout();
  }

  async function handleSaveBlog(e: React.FormEvent) {
    e.preventDefault();
    setSavingBlog(true);
    try {
      const tags = blogTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const payload = {
        title: blogTitle,
        excerpt: blogExcerpt,
        content: blogContent,
        authorName: blogAuthor,
        authorRole: blogRole,
        readTimeMin: Number(blogReadMin) || 5,
        tags: tags.length > 0 ? tags : ['E-commerce'],
        coverImageUrl: blogCoverUrl || undefined,
      };

      if (editingBlogId) {
        await apiClient.updateBlogPost(editingBlogId, payload);
        notify('ok', 'Blog article updated live.');
      } else {
        await apiClient.createBlogPost(payload);
        notify('ok', 'New blog article published live.');
      }

      setEditingBlogId(null);
      setBlogTitle('');
      setBlogExcerpt('');
      setBlogContent('');
      setBlogCoverUrl('');
      await refreshAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not save blog article');
    } finally {
      setSavingBlog(false);
    }
  }

  function startEditBlog(post: BlogPostDTO) {
    setEditingBlogId(post.id);
    setBlogTitle(post.title);
    setBlogExcerpt(post.excerpt);
    setBlogContent(post.content);
    setBlogAuthor(post.authorName);
    setBlogRole(post.authorRole);
    setBlogReadMin(post.readTimeMin);
    setBlogTags(post.tags.join(', '));
    setBlogCoverUrl(post.coverImageUrl || '');
    setActiveTab('blogs');
  }

  async function handleSaveClient(e: React.FormEvent) {
    e.preventDefault();
    if (!clientName.trim() || !clientLogoUrl.trim()) {
      notify('err', 'Please provide both a brand name and client logo image.');
      return;
    }
    try {
      if (editingClientId) {
        await apiClient.updateClientLogo(editingClientId, {
          name: clientName.trim(),
          logoUrl: clientLogoUrl.trim(),
          sortOrder: Number(clientSortOrder) || 1,
        });
        notify('ok', `Updated client logo "${clientName.trim()}".`);
      } else {
        await apiClient.createClientLogo({
          name: clientName.trim(),
          logoUrl: clientLogoUrl.trim(),
          sortOrder: clients.length + 1,
        });
        notify('ok', 'Client logo added to homepage.');
      }
      setEditingClientId(null);
      setClientName('');
      setClientLogoUrl('');
      setClientSortOrder(clients.length + 1);
      await refreshAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not save client');
    }
  }

  async function handleSavePartner(e: React.FormEvent) {
    e.preventDefault();
    if (!partnerName.trim() || !partnerDesc.trim()) return;
    try {
      const payload = {
        name: partnerName.trim(),
        category: partnerCategory.trim() || 'Payments',
        badgeText: partnerBadge.trim() || 'Official Partner',
        description: partnerDesc.trim(),
        logoUrl: partnerLogoUrl.trim() || null,
        featured: true,
      };
      if (editingPartnerId) {
        await apiClient.updatePartner(editingPartnerId, payload);
        notify('ok', `Updated partner "${partnerName.trim()}".`);
      } else {
        await apiClient.createPartner(payload);
        notify('ok', 'Partner added live.');
      }
      setEditingPartnerId(null);
      setPartnerName('');
      setPartnerDesc('');
      setPartnerLogoUrl('');
      await refreshAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not save partner');
    }
  }

  async function handleUpdateCredentials(e: React.FormEvent) {
    e.preventDefault();
    const emailChanged = acctEmail.trim().toLowerCase() !== user.email.toLowerCase();
    if ((emailChanged || acctNewPw) && !acctCurrentPw) {
      notify('err', 'Please enter your current password to confirm email or password changes.');
      return;
    }
    if (acctNewPw) {
      if (!acctStrength.isValid) {
        notify(
          'err',
          'New password must be 6 to 20 English characters with uppercase, lowercase, and a number.'
        );
        return;
      }
      if (acctNewPw !== acctConfirmPw) {
        notify('err', 'New passwords do not match.');
        return;
      }
    }

    setSavingAccount(true);
    try {
      const res = await apiClient.updateAdminCredentials({
        currentPassword: acctCurrentPw || undefined,
        fullName: acctName.trim() || undefined,
        email: acctEmail.trim() || undefined,
        newPassword: acctNewPw || undefined,
      });
      setStoredAdminToken(res.token);
      onUserUpdated(res.user);
      setAcctCurrentPw('');
      setAcctNewPw('');
      setAcctConfirmPw('');
      notify('ok', 'Account credentials updated successfully.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not update credentials.');
    } finally {
      setSavingAccount(false);
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between hl-sidebar-gradient text-white p-5 overflow-y-auto overscroll-contain">
      <div className="space-y-5">
        {/* True-Transparent White + Emerald Logo on Midnight Navy */}
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
          <Link href="/" className="min-w-0">
            <HikeLondonLogo variant="light" size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-xl p-2 text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Personal Admin Identity Card */}
        <div className="rounded-2xl hl-glass-dark px-3.5 py-3 flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl hl-ai-icon-dark text-[#6CE8D2]">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6CE8D2]">
              Personal Studio
            </p>
            <p className="text-sm font-semibold text-white truncate">{user.fullName}</p>
            <p className="text-[11px] text-slate-300 truncate">{user.email}</p>
          </div>
        </div>

        {/* Modular Grouped Navigation Portions */}
        <nav aria-label="Personal studio navigation" className="space-y-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.group} className="space-y-1">
              <p className="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                {group.group}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.key);
                      setSidebarOpen(false);
                    }}
                    className={`group relative w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-all ${
                      active
                        ? 'bg-[#007F6B] text-white shadow-[0_6px_18px_rgba(0,127,107,0.38)]'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {active && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#6CE8D2]" />
                    )}
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? 'text-white' : 'text-[#6CE8D2]/80 group-hover:text-[#6CE8D2]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Actions */}
      <div className="space-y-2.5 pt-5 mt-6 border-t border-white/10">
        <Link
          href="/"
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-white/20 hover:border-[#6CE8D2]/50 transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5 text-[#6CE8D2]" />
          View Live Website
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-rose-600/20 border border-rose-400/35 px-3.5 py-2.5 text-xs font-semibold text-rose-100 hover:bg-rose-600/35 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  const activeNav = ALL_NAV_ITEMS.find((n) => n.key === activeTab);

  return (
    <div className="w-full min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 border-r border-slate-900/10 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {sidebarOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Personal studio navigation drawer"
          className="fixed inset-0 z-50 lg:hidden flex bg-[#040C18]/65 backdrop-blur-xs overscroll-contain"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="w-72 max-w-[84vw] h-[100svh] shadow-2xl animate-drawer-in"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Workspace (extra mobile bottom padding clears fixed mobile bottom dock) */}
      <div className="flex-1 min-w-0 p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 xl:p-10 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl hl-glass-light px-4 sm:px-6 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-expanded={sidebarOpen}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#051B38] hover:border-[#007F6B] hover:text-[#006958] transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-semibold text-[#051B38] truncate">
                {activeNav?.label}
              </h1>
              <p className="text-xs text-slate-500 truncate">
                Hike London Dynamic Control Studio
              </p>
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => void refreshAll()}
            disabled={loading}
            className="rounded-xl shrink-0 border-[#0A356B]/25 bg-white text-[#0A356B] hover:border-[#007F6B] hover:bg-[#E6FAF6]/60 hover:text-[#006958]"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </>
            )}
          </Button>
        </header>

        {toast && (
          <div
            role="status"
            className={`rounded-2xl px-4 py-3 text-sm font-medium flex items-center gap-2.5 border shadow-xs ${
              toast.type === 'ok'
                ? 'bg-[#E6FAF6] border-[#007F6B]/35 text-[#051B38]'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            <CheckCircle2
              className={`h-4 w-4 shrink-0 ${
                toast.type === 'ok' ? 'text-[#007F6B]' : 'text-rose-600'
              }`}
            />
            <span>{toast.msg}</span>
          </div>
        )}

        {/* PORTION 1: ANALYTICS & VISITORS */}
        {activeTab === 'analytics' && (
          <AdminAnalyticsPanel
            analytics={analytics}
            rangeDays={rangeDays}
            onChangeRange={(d) => void handleChangeAnalyticsRange(d)}
            onDownload={(ds, fmt) => void handleDownload(ds, fmt)}
          />
        )}

        {/* PORTION 2: SITE CONTENT STUDIO (100% DYNAMIC) */}
        {activeTab === 'content' && (
          <AdminSiteContentPanel
            siteContent={siteContent}
            onUpdated={setSiteContent}
            onNotify={notify}
          />
        )}

        {/* PORTION 2B: DEDICATED VIDEOS & YOUTUBE MANAGER */}
        {activeTab === 'videos' && (
          <AdminVideosPanel
            siteContent={siteContent}
            solutions={solutions}
            industries={industries}
            onSiteContentUpdated={setSiteContent}
            onRefresh={refreshAll}
            onNotify={notify}
          />
        )}

        {/* PORTION 3: SOLUTIONS & INDUSTRIES (FULL EDIT + VIDEOS + COVERS) */}
        {activeTab === 'pages' && (
          <AdminSolutionsIndustriesPanel
            solutions={solutions}
            industries={industries}
            onRefresh={refreshAll}
            onNotify={notify}
          />
        )}

        {/* PORTION 4: PRICING MANAGER (FULL EDIT) */}
        {activeTab === 'pricing' && (
          <AdminPricingPanel plans={plans} onRefresh={refreshAll} onNotify={notify} />
        )}

        {/* PORTION 5: BLOG PUBLISHER */}
        {activeTab === 'blogs' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <Card className="xl:col-span-7 p-5 sm:p-6 bg-white rounded-2xl space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#051B38]">
                  {editingBlogId ? 'Edit Blog Article' : 'Publish New Blog Article'}
                </h2>
                {editingBlogId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBlogId(null);
                      setBlogTitle('');
                      setBlogExcerpt('');
                      setBlogContent('');
                      setBlogCoverUrl('');
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-[#051B38]"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <form onSubmit={handleSaveBlog} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#334155]">Article Title *</label>
                  <Input
                    required
                    value={blogTitle}
                    onChange={(e) => setBlogTitle(e.target.value)}
                    placeholder="e.g. How to double Beauty Shop E-commerce sales in 2026"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#334155]">
                    Cover Image (Drag &amp; Drop or Select File)
                  </label>
                  <ImageDropzone
                    value={blogCoverUrl}
                    onChange={setBlogCoverUrl}
                    onUploaded={() => {
                      notify('ok', 'Cover image uploaded.');
                      void refreshMedia();
                    }}
                    onError={(msg) => notify('err', msg)}
                    label="Drop article cover image here"
                    hint="Drag and drop JPG, PNG, or WebP, or click Select File (max 5 MB)"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#334155]">Short Excerpt *</label>
                  <Textarea
                    required
                    value={blogExcerpt}
                    onChange={(e) => setBlogExcerpt(e.target.value)}
                    placeholder="Short 2 to 3 sentence summary..."
                    className="min-h-[76px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#334155]">
                    Article Body * (Use blank lines for paragraphs &amp; &ldquo;### &rdquo; for headings)
                  </label>
                  <Textarea
                    required
                    value={blogContent}
                    onChange={(e) => setBlogContent(e.target.value)}
                    placeholder="Write full article content here..."
                    className="min-h-[160px]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#334155]">Author</label>
                    <Input value={blogAuthor} onChange={(e) => setBlogAuthor(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#334155]">Role</label>
                    <Input value={blogRole} onChange={(e) => setBlogRole(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#334155]">Read Time (min)</label>
                    <Input
                      type="number"
                      min={1}
                      max={60}
                      value={blogReadMin}
                      onChange={(e) => setBlogReadMin(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#334155]">
                    Tags (comma separated)
                  </label>
                  <Input value={blogTags} onChange={(e) => setBlogTags(e.target.value)} />
                </div>

                <Button type="submit" variant="teal" disabled={savingBlog} className="w-full h-11 rounded-xl">
                  {savingBlog ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : editingBlogId ? (
                    'Update Blog Article'
                  ) : (
                    'Publish Blog Article'
                  )}
                </Button>
              </form>
            </Card>

            <Card className="xl:col-span-5 p-5 sm:p-6 bg-white rounded-2xl space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#051B38]">
                  Published Articles ({blogs.length})
                </h2>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void handleDownload('blogs', 'csv')}
                  className="rounded-lg h-8 text-xs border-[#0A356B]/25 bg-white text-[#0A356B]"
                >
                  <Download className="h-3.5 w-3.5" /> CSV
                </Button>
              </div>
              <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1">
                {blogs.map((post) => (
                  <div
                    key={post.id}
                    className="rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-3 bg-[#F6FAFB]"
                  >
                    <div className="min-w-0 space-y-1">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="font-semibold text-sm text-[#051B38] hover:text-[#007F6B] line-clamp-2"
                      >
                        {post.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {post.authorName} · {post.readTimeMin} min read
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditBlog(post)}
                        className="rounded-lg p-2 text-slate-600 hover:bg-white hover:text-[#007F6B]"
                        aria-label="Edit post"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await apiClient.deleteBlogPost(post.id);
                          notify('ok', 'Blog article deleted.');
                          await refreshAll();
                        }}
                        className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Delete post"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* PORTION 6: CLIENTS & PARTNERS (FULL ADD / EDIT / DELETE + LOGO UPLOAD) */}
        {activeTab === 'clients' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card className="p-5 sm:p-6 bg-white rounded-2xl space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#051B38]">
                  Homepage Client Logos ({clients.length})
                </h2>
                {editingClientId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingClientId(null);
                      setClientName('');
                      setClientLogoUrl('');
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-[#051B38]"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
              <form
                onSubmit={handleSaveClient}
                className="space-y-3 rounded-2xl bg-[#F6FAFB] p-4 border border-slate-200"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <Input
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Client Brand Name"
                    className="bg-white sm:col-span-2"
                  />
                  <Input
                    type="number"
                    min={1}
                    max={99}
                    value={clientSortOrder}
                    onChange={(e) => setClientSortOrder(Number(e.target.value))}
                    placeholder="Order"
                    className="bg-white"
                  />
                </div>
                <ImageDropzone
                  compact
                  value={clientLogoUrl}
                  onChange={setClientLogoUrl}
                  onUploaded={() => {
                    notify('ok', 'Client logo uploaded.');
                    void refreshMedia();
                  }}
                  onError={(msg) => notify('err', msg)}
                  label="Drop client logo here"
                  hint="JPG, PNG, or WebP (max 5 MB)"
                />
                <Button type="submit" variant="teal" size="sm" className="w-full rounded-xl h-10">
                  <Plus className="h-4 w-4" />
                  {editingClientId ? 'Save Client Changes' : 'Add Client Logo'}
                </Button>
              </form>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {clients.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl border border-slate-200 p-3 bg-white flex flex-col items-center gap-2 relative"
                  >
                    <div className="absolute right-1.5 top-1.5 flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingClientId(c.id);
                          setClientName(c.name);
                          setClientLogoUrl(c.logoUrl);
                          setClientSortOrder(c.sortOrder);
                        }}
                        className="p-1 text-slate-400 hover:text-[#007F6B]"
                        aria-label={`Edit ${c.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await apiClient.deleteClientLogo(c.id);
                          notify('ok', `Removed ${c.name}`);
                          await refreshAll();
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600"
                        aria-label={`Delete ${c.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <img src={c.logoUrl} alt={c.name} className="h-12 object-contain mt-2" />
                    <p className="text-xs font-medium text-[#051B38] text-center truncate w-full">
                      {c.name}
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5 sm:p-6 bg-white rounded-2xl space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#051B38]">
                  Partners ({partners.length})
                </h2>
                {editingPartnerId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPartnerId(null);
                      setPartnerName('');
                      setPartnerDesc('');
                      setPartnerLogoUrl('');
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-[#051B38]"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
              <form
                onSubmit={handleSavePartner}
                className="space-y-3 rounded-2xl bg-[#F6FAFB] p-4 border border-slate-200"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Input
                    required
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                    placeholder="Partner Name"
                    className="bg-white"
                  />
                  <Input
                    value={partnerCategory}
                    onChange={(e) => setPartnerCategory(e.target.value)}
                    placeholder="Category (Payments, Shipping...)"
                    className="bg-white"
                  />
                </div>
                <Input
                  value={partnerBadge}
                  onChange={(e) => setPartnerBadge(e.target.value)}
                  placeholder="Badge Text (e.g. Official Partner)"
                  className="bg-white"
                />
                <Textarea
                  required
                  value={partnerDesc}
                  onChange={(e) => setPartnerDesc(e.target.value)}
                  placeholder="Short partner description..."
                  className="bg-white min-h-[68px]"
                />
                <ImageDropzone
                  compact
                  value={partnerLogoUrl}
                  onChange={setPartnerLogoUrl}
                  onUploaded={() => {
                    notify('ok', 'Partner logo uploaded.');
                    void refreshMedia();
                  }}
                  onError={(msg) => notify('err', msg)}
                  label="Optional Partner Logo"
                  hint="JPG, PNG, or WebP (max 5 MB)"
                />
                <Button type="submit" variant="teal" size="sm" className="w-full rounded-xl h-10">
                  <Plus className="h-4 w-4" />
                  {editingPartnerId ? 'Save Partner Changes' : 'Add Partner'}
                </Button>
              </form>

              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {partners.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3 bg-[#F6FAFB]"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#051B38] truncate">{p.name}</p>
                      <p className="text-xs text-slate-500">
                        {p.category} · {p.badgeText}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPartnerId(p.id);
                          setPartnerName(p.name);
                          setPartnerCategory(p.category);
                          setPartnerBadge(p.badgeText);
                          setPartnerDesc(p.description);
                          setPartnerLogoUrl(p.logoUrl || '');
                        }}
                        className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-[#007F6B]"
                        aria-label={`Edit partner ${p.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await apiClient.deletePartner(p.id);
                          notify('ok', `Removed partner ${p.name}`);
                          await refreshAll();
                        }}
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Delete partner ${p.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* PORTION 7: DEMO LEADS & REGISTERED USERS */}
        {activeTab === 'leads' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5">
                <button
                  type="button"
                  onClick={() => setLeadsSubTab('demos')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    leadsSubTab === 'demos'
                      ? 'bg-[#0A356B] text-white'
                      : 'text-slate-600 hover:text-[#0A356B]'
                  }`}
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Demo Bookings ({demos.length})
                </button>
                <button
                  type="button"
                  onClick={() => setLeadsSubTab('users')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    leadsSubTab === 'users'
                      ? 'bg-[#0A356B] text-white'
                      : 'text-slate-600 hover:text-[#0A356B]'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  Registered Accounts ({users.length})
                </button>
              </div>

              <Button
                variant="teal"
                size="sm"
                onClick={() => void handleDownload(leadsSubTab === 'demos' ? 'demos' : 'users', 'csv')}
                className="rounded-xl"
              >
                <Download className="h-3.5 w-3.5" />
                Download {leadsSubTab === 'demos' ? 'Leads' : 'Users'} CSV
              </Button>
            </div>

            {leadsSubTab === 'demos' ? (
              <Card className="p-5 sm:p-6 bg-white rounded-2xl space-y-4">
                <div className="md:hidden space-y-3">
                  {demos.map((req) => (
                    <div
                      key={req.id}
                      className="rounded-xl border border-slate-200 bg-[#F6FAFB] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[#051B38] truncate">
                            {req.fullName}
                          </p>
                          <p className="text-xs text-slate-500 break-all">
                            {req.companyName} · {req.workEmail}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await apiClient.deleteDemoRequest(req.id);
                            notify('ok', 'Demo request removed.');
                            await refreshAll();
                          }}
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 shrink-0"
                          aria-label={`Delete booking for ${req.fullName}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#0A356B]">
                          {req.preferredDate || 'Date flexible'} · {req.preferredTime || 'Any time'}
                        </span>
                        <Badge variant="teal">{req.interest}</Badge>
                      </div>
                      <select
                        value={req.status}
                        onChange={async (e) => {
                          await apiClient.updateDemoRequestStatus(
                            req.id,
                            e.target.value as 'NEW' | 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'
                          );
                          notify('ok', 'Booking status updated.');
                          await refreshAll();
                        }}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#051B38]"
                      >
                        <option value="NEW">NEW</option>
                        <option value="SCHEDULED">SCHEDULED</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </div>
                  ))}
                </div>

                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F6FAFB] text-xs uppercase text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4">Lead</th>
                        <th className="py-3 px-4">Preferred Date &amp; Time</th>
                        <th className="py-3 px-4">Interest</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {demos.map((req) => (
                        <tr key={req.id} className="hover:bg-[#F6FAFB]">
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-[#051B38]">{req.fullName}</p>
                            <p className="text-xs text-slate-500">
                              {req.companyName} · {req.workEmail}
                            </p>
                            {req.phone && <p className="text-xs text-slate-400">{req.phone}</p>}
                          </td>
                          <td className="py-3.5 px-4 text-xs">
                            <p className="font-semibold text-[#0A356B]">
                              {req.preferredDate || 'Not set'}
                            </p>
                            <p className="text-slate-500">{req.preferredTime || 'Flexible'}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            <Badge variant="teal">{req.interest}</Badge>
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={req.status}
                              onChange={async (e) => {
                                await apiClient.updateDemoRequestStatus(
                                  req.id,
                                  e.target.value as 'NEW' | 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'
                                );
                                notify('ok', 'Booking status updated.');
                                await refreshAll();
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#051B38]"
                            >
                              <option value="NEW">NEW</option>
                              <option value="SCHEDULED">SCHEDULED</option>
                              <option value="COMPLETED">COMPLETED</option>
                              <option value="CANCELLED">CANCELLED</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={async () => {
                                await apiClient.deleteDemoRequest(req.id);
                                notify('ok', 'Demo request removed.');
                                await refreshAll();
                              }}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              aria-label={`Delete booking for ${req.fullName}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            ) : (
              <Card className="p-5 sm:p-6 bg-white rounded-2xl space-y-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F6FAFB] text-xs uppercase text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4">Member</th>
                        <th className="py-3 px-4">Business &amp; Phone</th>
                        <th className="py-3 px-4">Role</th>
                        <th className="py-3 px-4">Joined</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-[#F6FAFB]">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#051B38]">{u.fullName}</p>
                            <p className="text-xs text-slate-500">{u.email}</p>
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600">
                            <p>{u.companyName || 'Not provided'}</p>
                            <p className="text-slate-400">{u.phone || ''}</p>
                          </td>
                          <td className="py-3 px-4">
                            <Badge variant={u.role === 'ADMIN' ? 'dark' : 'teal'}>{u.role}</Badge>
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-500">
                            {u.createdAt ? u.createdAt.slice(0, 10) : 'Active'}
                          </td>
                          <td className="py-3 px-4 text-right">
                            {u.id !== user.id ? (
                              <button
                                type="button"
                                onClick={async () => {
                                  await apiClient.deleteUser(u.id);
                                  notify('ok', `Removed user ${u.email}.`);
                                  await refreshAll();
                                }}
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                aria-label={`Delete user ${u.email}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            ) : (
                              <span className="text-[11px] font-medium text-slate-400">You</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </div>
        )}

        {/* PORTION 8: MEDIA LIBRARY & DOWNLOAD CENTER */}
        {activeTab === 'media' && (
          <AdminMediaExportsPanel
            assets={mediaAssets}
            onRefreshAssets={refreshMedia}
            onDownload={(ds, fmt) => void handleDownload(ds, fmt)}
            onNotify={notify}
          />
        )}

        {/* PORTION 9: PERSONAL ACCOUNT SECURITY */}
        {activeTab === 'account' && (
          <div className="max-w-2xl">
            <Card className="p-6 sm:p-7 bg-white rounded-2xl border-slate-200/80 space-y-5">
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-[#051B38]">
                  Personal Account &amp; Security Credentials
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Change your display name, login email address, or password anytime. Current
                  password is required when updating email or password.
                </p>
              </div>

              <form onSubmit={handleUpdateCredentials} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="acct-name" className="text-xs font-semibold text-[#334155]">
                      Full Name / Username
                    </label>
                    <div className="relative">
                      <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <Input
                        id="acct-name"
                        required
                        value={acctName}
                        onChange={(e) => setAcctName(e.target.value)}
                        className="pl-10 h-11"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="acct-email" className="text-xs font-semibold text-[#334155]">
                      Login Email Address
                    </label>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <Input
                        id="acct-email"
                        type="email"
                        required
                        value={acctEmail}
                        onChange={(e) => setAcctEmail(e.target.value)}
                        className="pl-10 h-11"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="acct-current-pw" className="text-xs font-semibold text-[#334155]">
                    Current Password (required for email/password change)
                  </label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <Input
                      id="acct-current-pw"
                      type={showAcctCurrPw ? 'text' : 'password'}
                      maxLength={20}
                      autoComplete="current-password"
                      value={acctCurrentPw}
                      onChange={(e) => setAcctCurrentPw(e.target.value)}
                      placeholder="Enter your current password"
                      className="pl-10 pr-11 h-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAcctCurrPw((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#051B38]"
                      aria-label={showAcctCurrPw ? 'Hide current password' : 'Show current password'}
                    >
                      {showAcctCurrPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="acct-new-pw" className="text-xs font-semibold text-[#334155]">
                      New Password (optional · 6 to 20 English chars)
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowAcctPwGuide((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#F0FAF8] border border-[#007F6B]/25 px-2.5 py-1 text-[11px] font-semibold text-[#006958] hover:bg-[#007F6B] hover:text-white transition-colors"
                    >
                      <Info className="h-3.5 w-3.5" />
                      Rules &amp; Suggestion
                    </button>
                  </div>

                  {showAcctPwGuide && (
                    <div className="rounded-2xl border border-[#007F6B]/30 bg-[#F8FAFC] p-4 text-xs text-[#051B38] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold flex items-center gap-1.5">
                          <Wand2 className="h-3.5 w-3.5 text-[#007F6B]" />
                          Password Rules &amp; Suggestion
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowAcctPwGuide(false)}
                          className="text-slate-500 hover:text-[#051B38]"
                          aria-label="Close password rules"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <ul className="space-y-1 text-slate-600">
                        <li>• 6 to 20 English characters (no spaces)</li>
                        <li>• At least 1 uppercase (A-Z), 1 lowercase (a-z), and 1 number (0-9)</li>
                      </ul>
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white border border-slate-200 px-3 py-2">
                        <code className="text-xs font-bold text-[#051B38]">{acctSuggestedPw}</code>
                        <button
                          type="button"
                          onClick={() => {
                            setAcctNewPw(acctSuggestedPw);
                            setAcctConfirmPw(acctSuggestedPw);
                            setShowAcctNewPw(true);
                            setShowAcctConfirmPw(true);
                            setAcctSuggestSeed((s) => s + 1);
                          }}
                          className="rounded-lg bg-[#007F6B] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#006958] transition-colors"
                        >
                          Use Suggested Password
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="relative">
                      <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <Input
                        id="acct-new-pw"
                        type={showAcctNewPw ? 'text' : 'password'}
                        maxLength={20}
                        autoComplete="new-password"
                        value={acctNewPw}
                        onChange={(e) => setAcctNewPw(e.target.value)}
                        placeholder="Leave blank to keep current"
                        className="pl-10 pr-11 h-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAcctNewPw((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#051B38]"
                        aria-label={showAcctNewPw ? 'Hide new password' : 'Show new password'}
                      >
                        {showAcctNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>

                    <div className="relative">
                      <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <Input
                        id="acct-confirm-pw"
                        type={showAcctConfirmPw ? 'text' : 'password'}
                        maxLength={20}
                        autoComplete="new-password"
                        value={acctConfirmPw}
                        onChange={(e) => setAcctConfirmPw(e.target.value)}
                        placeholder="Confirm new password"
                        className="pl-10 pr-11 h-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAcctConfirmPw((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#051B38]"
                        aria-label={showAcctConfirmPw ? 'Hide confirm password' : 'Show confirm password'}
                      >
                        {showAcctConfirmPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {acctNewPw.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { ok: acctStrength.checks.length, label: '6 to 20 chars' },
                        { ok: acctStrength.checks.englishOnly, label: 'English only' },
                        { ok: acctStrength.checks.upper, label: '1+ Uppercase' },
                        { ok: acctStrength.checks.lower, label: '1+ Lowercase' },
                        { ok: acctStrength.checks.number, label: '1+ Number' },
                      ].map((rule) => (
                        <span
                          key={rule.label}
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10.5px] font-medium ${
                            rule.ok ? 'bg-[#E6FAF6] text-[#006958]' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          <Check className={`h-3 w-3 ${rule.ok ? 'opacity-100' : 'opacity-30'}`} />
                          {rule.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="teal"
                  disabled={savingAccount}
                  className="w-full sm:w-auto h-11 px-7 rounded-xl font-semibold"
                >
                  {savingAccount ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Saving Changes...
                    </>
                  ) : (
                    'Save Account Changes'
                  )}
                </Button>
              </form>
            </Card>
          </div>
        )}
      </div>

      {/* Mobile Clean Dock Bottom Control Bar (Option 1 — visible below lg) */}
      <nav
        aria-label="Mobile studio quick controls"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur-md shadow-[0_-6px_24px_rgba(6,18,36,0.08)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-[62px] max-w-lg mx-auto px-1">
          {[
            { key: 'analytics' as TabKey, label: 'Stats', icon: BarChart3 },
            { key: 'content' as TabKey, label: 'CMS', icon: Sliders },
            { key: 'videos' as TabKey, label: 'Videos', icon: Video },
            { key: 'leads' as TabKey, label: 'Leads', icon: Calendar },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveTab(item.key);
                  setSidebarOpen(false);
                }}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-[#007F6B] font-semibold' : 'text-slate-500 hover:text-[#0A356B]'
                }`}
              >
                <span
                  className={`absolute top-0 h-[2.5px] w-8 rounded-b-full transition-colors ${
                    active ? 'bg-[#007F6B]' : 'bg-transparent'
                  }`}
                />
                <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.3 : 1.9} />
                <span className="text-[11px] leading-none">{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            className={`relative flex flex-col items-center justify-center gap-1 transition-colors ${
              sidebarOpen ? 'text-[#007F6B] font-semibold' : 'text-slate-500 hover:text-[#0A356B]'
            }`}
          >
            <span
              className={`absolute top-0 h-[2.5px] w-8 rounded-b-full transition-colors ${
                sidebarOpen ? 'bg-[#007F6B]' : 'bg-transparent'
              }`}
            />
            <Menu className="h-[19px] w-[19px]" strokeWidth={sidebarOpen ? 2.3 : 1.9} />
            <span className="text-[11px] leading-none">More</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
