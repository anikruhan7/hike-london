'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Info,
  Layers,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type { AdminUserDTO } from '@shared/types';
import { apiClient, setStoredAdminToken } from '@/lib/api-client';
import { HikeLondonLogo } from '@/components/brand/EasyManagerLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface AdminAuthCardsProps {
  onAuthenticated: (user: AdminUserDTO) => void;
  accessNotice?: string | null;
}

/**
 * Private Administrator Sign-In gate.
 * Admin credentials are provisioned in PostgreSQL (never displayed publicly)
 * and can be changed anytime inside Account Settings after signing in.
 */
export function AdminAuthCards({ onAuthenticated, accessNotice }: AdminAuthCardsProps) {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [showPwGuide, setShowPwGuide] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(accessNotice || null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiClient.loginAdmin({
        email: loginEmail,
        password: loginPassword,
      });
      if (res.user.role !== 'ADMIN') {
        await apiClient.logoutAdmin().catch(() => {});
        setStoredAdminToken(null);
        setError('This portal is restricted to authorized administrators. Please use the standard Sign In page for user accounts.');
        return;
      }
      setStoredAdminToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="relative min-h-screen w-full bg-[#F8FAFC] py-6 sm:py-10 lg:py-14 flex flex-col justify-center">
      <div className="em-container relative z-10 space-y-5">
        <div className="mx-auto max-w-5xl flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#0A356B] shadow-2xs hover:border-[#007F6B] hover:bg-[#E6FAF6]/60 hover:text-[#006958] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Website
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3 py-1 text-[11px] font-semibold text-[#0A356B]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#007F6B]" />
            Restricted Workspace
          </span>
        </div>

        <div className="mx-auto max-w-5xl rounded-3xl overflow-hidden shadow-[0_24px_64px_rgba(5,27,56,0.14)] border border-slate-200/80 bg-white grid grid-cols-1 lg:grid-cols-12">
          {/* Left Panel: Deep Navy Brand Showcase */}
          <div className="lg:col-span-5 hl-sidebar-gradient text-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-7 relative overflow-hidden">
            <div className="space-y-6 relative z-10">
              <div className="pt-1">
                <HikeLondonLogo variant="light" size="md" />
              </div>

              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#007F6B]/25 border border-[#6CE8D2]/35 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#6CE8D2]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Authorized Access Only
                </span>
                <h1 className="text-2xl sm:text-[28px] font-semibold leading-tight tracking-tight text-white">
                  Manage Hike London from your private dashboard
                </h1>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Sign in with your database-provisioned administrator credentials to publish
                  content, manage media and logos, review bookings, and update account security.
                </p>
              </div>
            </div>

            <div className="space-y-3 relative z-10">
              {[
                {
                  icon: Sparkles,
                  title: 'Live Dynamic Publishing',
                  text: 'Update blogs, video links, client logos, and pricing in real time.',
                },
                {
                  icon: Layers,
                  title: 'Protected Role Security',
                  text: 'Signed HttpOnly session cookies and self-service credential rotation.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl hl-glass-dark p-3.5 flex items-start gap-3"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl hl-ai-icon-dark text-[#6CE8D2]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white">{item.title}</p>
                      <p className="text-[11.5px] text-slate-300 mt-0.5 leading-snug">
                        {item.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Panel: Private Sign-In Form */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-11 flex flex-col justify-center bg-white">
            {error && (
              <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-rose-800 font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-1">
                <h2 className="text-2xl font-semibold text-[#051B38]">Administrator Sign In</h2>
                <p className="text-sm text-slate-500">
                  Enter your authorized email and password to open your control panel.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="admin-login-email" className="text-xs font-semibold text-[#334155]">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <Input
                    id="admin-login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="Enter authorized email"
                    className="pl-10 h-11"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="admin-login-password" className="text-xs font-semibold text-[#334155]">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPwGuide((prev) => !prev)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#007F6B]/25 bg-[#F0FAF8] px-2.5 py-0.5 text-[11px] font-semibold text-[#006958] hover:bg-[#007F6B] hover:text-white transition-colors"
                    aria-expanded={showPwGuide}
                  >
                    <Info className="h-3.5 w-3.5" />
                    Password Info
                  </button>
                </div>

                {showPwGuide && (
                  <div className="rounded-xl border border-[#007F6B]/30 bg-[#F0FAF8] p-3 text-xs text-[#051B38] space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-[#006958]">Password Policy</p>
                      <button
                        type="button"
                        onClick={() => setShowPwGuide(false)}
                        className="text-slate-500 hover:text-[#051B38]"
                        aria-label="Close password info"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-slate-700">
                      Passwords use 6 to 20 English characters including uppercase, lowercase, and
                      numbers. You can update your email, name, or password anytime inside Account
                      Settings after signing in.
                    </p>
                  </div>
                )}

                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <Input
                    id="admin-login-password"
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
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#051B38] transition-colors"
                    aria-label={showLoginPw ? 'Hide password' : 'Show password'}
                  >
                    {showLoginPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="default"
                disabled={submitting}
                className="w-full h-12 text-sm font-semibold rounded-xl"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
