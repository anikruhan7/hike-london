'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Building2,
  Calculator,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MonitorSmartphone,
  Phone,
  ShoppingBag,
  Tag,
  User,
  UserPlus,
  Wand2,
  X,
} from 'lucide-react';
import type { AdminUserDTO } from '@shared/types';
import { evaluatePasswordStrength, generateSuggestedPassword } from '@shared/math';
import { apiClient, setStoredAdminToken } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useBookDemo } from '@/components/modals/BookDemoContext';

export default function AccountPage() {
  const router = useRouter();
  const { openDemoModal } = useBookDemo();

  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState<AdminUserDTO | null>(null);
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);

  // Register fields (open to new users; creates role: 'USER')
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regCompany, setRegCompany] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);
  const [showPwGuide, setShowPwGuide] = useState(false);
  const [suggestionSeed, setSuggestionSeed] = useState(0);

  // Profile & security edit fields (signed-in users)
  const [profName, setProfName] = useState('');
  const [profEmail, setProfEmail] = useState('');
  const [profCompany, setProfCompany] = useState('');
  const [profPhone, setProfPhone] = useState('');
  const [profCurrPw, setProfCurrPw] = useState('');
  const [profNewPw, setProfNewPw] = useState('');
  const [profConfirmPw, setProfConfirmPw] = useState('');
  const [showProfCurrPw, setShowProfCurrPw] = useState(false);
  const [showProfNewPw, setShowProfNewPw] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const regStrength = useMemo(() => evaluatePasswordStrength(regPassword), [regPassword]);
  const suggestedPassword = useMemo(
    () => generateSuggestedPassword(suggestionSeed),
    [suggestionSeed]
  );

  function hydrateProfile(u: AdminUserDTO) {
    setUser(u);
    setProfName(u.fullName);
    setProfEmail(u.email);
    setProfCompany(u.companyName || '');
    setProfPhone(u.phone || '');
  }

  useEffect(() => {
    apiClient
      .getAdminMe()
      .then((res) => {
        if (res.authenticated && res.user) {
          if (res.user.role === 'ADMIN') {
            router.replace('/admin');
            return;
          }
          hydrateProfile(res.user);
        }
      })
      .catch(() => {
        // Guest visitor
      })
      .finally(() => setChecking(false));
  }, [router]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await apiClient.loginAdmin({ email: loginEmail, password: loginPassword });
      setStoredAdminToken(res.token);
      if (res.user.role === 'ADMIN') {
        router.push('/admin');
        return;
      }
      hydrateProfile(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!regStrength.isValid) {
      setError(
        'Password must be 6 to 20 English characters with uppercase, lowercase, and a number.'
      );
      return;
    }
    if (regPassword !== regConfirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiClient.registerAdmin({
        fullName: regName,
        email: regEmail,
        password: regPassword,
        companyName: regCompany || undefined,
        phone: regPhone || undefined,
      });
      setStoredAdminToken(res.token);
      hydrateProfile(res.user);
      setSuccess('Welcome to Hike London! Your account is ready.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (profNewPw && profNewPw !== profConfirmPw) {
      setError('New passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiClient.updateAdminCredentials({
        fullName: profName.trim() || undefined,
        email: profEmail.trim() || undefined,
        companyName: profCompany.trim(),
        phone: profPhone.trim(),
        currentPassword: profCurrPw || undefined,
        newPassword: profNewPw || undefined,
      });
      setStoredAdminToken(res.token);
      hydrateProfile(res.user);
      setProfCurrPw('');
      setProfNewPw('');
      setProfConfirmPw('');
      setSuccess('Your profile has been updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save profile changes.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignOut() {
    await apiClient.logoutAdmin().catch(() => {});
    setStoredAdminToken(null);
    setUser(null);
    setSuccess(null);
    setError(null);
  }

  if (checking) {
    return (
      <section className="min-h-[65vh] flex items-center justify-center bg-[#F8FAFC] text-slate-500 gap-2 text-sm">
        <Loader2 className="h-5 w-5 animate-spin text-[#007F6B]" />
        Loading your account...
      </section>
    );
  }

  // Signed-in User Profile Workspace
  if (user) {
    return (
      <section className="w-full bg-[#F8FAFC] py-12 sm:py-16">
        <div className="em-container max-w-5xl space-y-8">
          <div className="rounded-3xl hl-hero-gradient text-white p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6CE8D2]">
                Hike London Member Account
              </p>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                Welcome, {user.fullName}
              </h1>
              <p className="text-sm text-slate-300">
                {user.email}
                {user.companyName ? ` · ${user.companyName}` : ''}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button
                variant="ice"
                size="sm"
                onClick={() => openDemoModal('Only E-commerce')}
                className="rounded-xl"
              >
                Book a Demo
              </Button>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 text-sm font-medium text-white hover:bg-white/20 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <Card className="lg:col-span-8 p-6 sm:p-7 bg-white rounded-2xl border-slate-200 space-y-5">
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-[#051B38]">
                  Profile &amp; Account Settings
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Set up your business profile or update your login email and password anytime.
                </p>
              </div>

              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-rose-800 font-medium">
                  {error}
                </div>
              )}
              {success && (
                <div className="rounded-xl bg-[#E6FAF6] border border-[#007F6B]/30 px-4 py-3 text-xs sm:text-sm text-[#051B38] font-medium flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#007F6B] shrink-0" />
                  {success}
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="prof-name" className="text-xs font-semibold text-[#334155]">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <Input
                        id="prof-name"
                        required
                        value={profName}
                        onChange={(e) => setProfName(e.target.value)}
                        className="pl-10 h-11"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="prof-company" className="text-xs font-semibold text-[#334155]">
                      Business / Store Name
                    </label>
                    <div className="relative">
                      <Building2 className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <Input
                        id="prof-company"
                        value={profCompany}
                        onChange={(e) => setProfCompany(e.target.value)}
                        placeholder="Your store or brand name"
                        className="pl-10 h-11"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="prof-email" className="text-xs font-semibold text-[#334155]">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <Input
                        id="prof-email"
                        type="email"
                        required
                        value={profEmail}
                        onChange={(e) => setProfEmail(e.target.value)}
                        className="pl-10 h-11"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="prof-phone" className="text-xs font-semibold text-[#334155]">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <Input
                        id="prof-phone"
                        value={profPhone}
                        onChange={(e) => setProfPhone(e.target.value)}
                        placeholder="+44 7700 900123"
                        className="pl-10 h-11"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <p className="text-xs font-semibold text-[#0A356B]">
                    Change Email or Password (optional)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="relative">
                      <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <Input
                        type={showProfCurrPw ? 'text' : 'password'}
                        maxLength={20}
                        value={profCurrPw}
                        onChange={(e) => setProfCurrPw(e.target.value)}
                        placeholder="Current password"
                        className="pl-10 pr-10 h-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowProfCurrPw((v) => !v)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-500"
                        aria-label="Toggle current password"
                      >
                        {showProfCurrPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <Input
                        type={showProfNewPw ? 'text' : 'password'}
                        maxLength={20}
                        value={profNewPw}
                        onChange={(e) => setProfNewPw(e.target.value)}
                        placeholder="New password"
                        className="pl-10 pr-10 h-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowProfNewPw((v) => !v)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-500"
                        aria-label="Toggle new password"
                      >
                        {showProfNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <Input
                      type={showProfNewPw ? 'text' : 'password'}
                      maxLength={20}
                      value={profConfirmPw}
                      onChange={(e) => setProfConfirmPw(e.target.value)}
                      placeholder="Confirm new password"
                      className="h-11"
                    />
                  </div>
                </div>

                <Button type="submit" variant="teal" disabled={submitting} className="h-11 px-7 rounded-xl">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Profile'}
                </Button>
              </form>
            </Card>

            <div className="lg:col-span-4 space-y-3">
              <Card className="p-5 bg-white rounded-2xl border-slate-200 space-y-3">
                <h3 className="text-sm font-semibold text-[#051B38]">Explore Hike London</h3>
                <div className="space-y-2">
                  {[
                    { label: 'E-commerce Suite', href: '/solutions/ecommerce', icon: ShoppingBag },
                    { label: 'Point of Sale', href: '/solutions/point-of-sale', icon: MonitorSmartphone },
                    { label: '60% OFF Pricing Plans', href: '/pricing', icon: Tag },
                    { label: 'ROI Calculator', href: '/roi-calculator', icon: Calculator },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-medium text-[#051B38] hover:border-[#007F6B] hover:text-[#006958] transition-colors"
                      >
                        <Icon className="h-4 w-4 text-[#007F6B] shrink-0" />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Public Guest Sign In & Register Card
  return (
    <section className="w-full bg-[#F8FAFC] py-12 sm:py-16">
      <div className="em-container max-w-xl">
        <Card className="p-6 sm:p-9 bg-white rounded-3xl border-slate-200/90 shadow-[0_20px_50px_rgba(5,27,56,0.08)]">
          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 border border-slate-200/80 p-1.5 mb-7">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all ${
                mode === 'login'
                  ? 'bg-[#0A356B] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#0A356B]'
              }`}
            >
              <Lock className={`h-4 w-4 ${mode === 'login' ? 'text-[#6CE8D2]' : 'text-slate-400'}`} />
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all ${
                mode === 'register'
                  ? 'bg-[#0A356B] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#0A356B]'
              }`}
            >
              <UserPlus className={`h-4 w-4 ${mode === 'register' ? 'text-[#6CE8D2]' : 'text-slate-400'}`} />
              Register
            </button>
          </div>

          {error && (
            <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-rose-800 font-medium">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1">
                <h1 className="text-2xl font-semibold text-[#051B38]">Welcome back</h1>
                <p className="text-sm text-slate-500">
                  Sign in to access your Hike London account and business profile.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="user-login-email" className="text-xs font-semibold text-[#334155]">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <Input
                    id="user-login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="pl-10 h-11"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="user-login-pw" className="text-xs font-semibold text-[#334155]">
                  Password
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <Input
                    id="user-login-pw"
                    type={showLoginPw ? 'text' : 'password'}
                    required
                    maxLength={20}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="pl-10 pr-11 h-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPw((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#051B38]"
                    aria-label={showLoginPw ? 'Hide password' : 'Show password'}
                  >
                    {showLoginPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" variant="default" disabled={submitting} className="w-full h-12 rounded-xl font-semibold">
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign In'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1">
                <h1 className="text-2xl font-semibold text-[#051B38]">Create your account</h1>
                <p className="text-sm text-slate-500">
                  Register for free to set up your business profile and explore Hike London tools.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label htmlFor="user-reg-name" className="text-xs font-semibold text-[#334155]">
                    Full Name *
                  </label>
                  <Input
                    id="user-reg-name"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Your full name"
                    className="h-11"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="user-reg-email" className="text-xs font-semibold text-[#334155]">
                    Email Address *
                  </label>
                  <Input
                    id="user-reg-email"
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="h-11"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label htmlFor="user-reg-company" className="text-xs font-semibold text-[#334155]">
                    Business Name (optional)
                  </label>
                  <Input
                    id="user-reg-company"
                    value={regCompany}
                    onChange={(e) => setRegCompany(e.target.value)}
                    placeholder="Your store or brand"
                    className="h-11"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="user-reg-phone" className="text-xs font-semibold text-[#334155]">
                    Phone (optional)
                  </label>
                  <Input
                    id="user-reg-phone"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+44 7700 900123"
                    className="h-11"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="user-reg-pw" className="text-xs font-semibold text-[#334155]">
                    Password (6 to 20 English chars) *
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPwGuide((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#F0FAF8] border border-[#007F6B]/25 px-2.5 py-1 text-[11px] font-semibold text-[#006958] hover:bg-[#007F6B] hover:text-white transition-colors"
                  >
                    <Info className="h-3.5 w-3.5" />
                    Rules &amp; Suggestion
                  </button>
                </div>

                {showPwGuide && (
                  <div className="rounded-2xl border border-[#007F6B]/30 bg-[#F8FAFC] p-3.5 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#051B38] flex items-center gap-1.5">
                        <Wand2 className="h-3.5 w-3.5 text-[#007F6B]" />
                        Password Rules &amp; Suggestion
                      </span>
                      <button type="button" onClick={() => setShowPwGuide(false)} aria-label="Close">
                        <X className="h-3.5 w-3.5 text-slate-500" />
                      </button>
                    </div>
                    <p className="text-slate-600">
                      6 to 20 English characters with uppercase (A-Z), lowercase (a-z), and number (0-9).
                    </p>
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-white border border-slate-200 px-3 py-2">
                      <code className="font-bold text-[#051B38]">{suggestedPassword}</code>
                      <button
                        type="button"
                        onClick={() => {
                          setRegPassword(suggestedPassword);
                          setRegConfirm(suggestedPassword);
                          setShowRegPw(true);
                          setShowRegConfirm(true);
                          setSuggestionSeed((s) => s + 1);
                        }}
                        className="rounded-lg bg-[#007F6B] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#006958]"
                      >
                        Use Suggested
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="relative">
                    <Input
                      id="user-reg-pw"
                      type={showRegPw ? 'text' : 'password'}
                      required
                      minLength={6}
                      maxLength={20}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Create password"
                      className="pr-10 h-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPw((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500"
                      aria-label="Toggle password"
                    >
                      {showRegPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="relative">
                    <Input
                      id="user-reg-confirm"
                      type={showRegConfirm ? 'text' : 'password'}
                      required
                      minLength={6}
                      maxLength={20}
                      value={regConfirm}
                      onChange={(e) => setRegConfirm(e.target.value)}
                      placeholder="Confirm password"
                      className="pr-10 h-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegConfirm((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500"
                      aria-label="Toggle confirm password"
                    >
                      {showRegConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {regPassword.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { ok: regStrength.checks.length, label: '6 to 20 chars' },
                      { ok: regStrength.checks.englishOnly, label: 'English only' },
                      { ok: regStrength.checks.upper, label: '1+ Uppercase' },
                      { ok: regStrength.checks.lower, label: '1+ Lowercase' },
                      { ok: regStrength.checks.number, label: '1+ Number' },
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

              <Button type="submit" variant="teal" disabled={submitting} className="w-full h-12 rounded-xl font-semibold">
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Account'}
              </Button>
            </form>
          )}
        </Card>
      </div>
    </section>
  );
}
