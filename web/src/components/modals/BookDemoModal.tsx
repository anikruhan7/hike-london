'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { apiClient } from '@/lib/api-client';

interface BookDemoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultInterest?: string;
}

const BASE_INTEREST_OPTIONS = [
  'Only E-commerce',
  'POS & E-commerce',
  'Elite Plan (All AI Automations Free)',
  'Point of Sale',
  'Inventory Management',
  'Lifetime Package (One-Time)',
  'Multi-store migration',
];

const TIME_SLOTS = [
  'Morning (09:00 to 12:00)',
  'Afternoon (12:00 to 15:00)',
  'Late Afternoon (15:00 to 18:00)',
  'Flexible',
];

export function BookDemoModal({
  open,
  onOpenChange,
  defaultInterest = 'Only E-commerce',
}: BookDemoModalProps) {
  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState(todayIso);
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[0]);
  const [storeCount, setStoreCount] = useState('1-2 stores');
  const [interest, setInterest] = useState(defaultInterest);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedInfo, setSubmittedInfo] = useState<{
    id: string;
    date: string;
    time: string;
  } | null>(null);

  useEffect(() => {
    setInterest(defaultInterest || 'Only E-commerce');
  }, [defaultInterest]);

  const interestOptions = useMemo(() => {
    if (interest && !BASE_INTEREST_OPTIONS.includes(interest)) {
      return [interest, ...BASE_INTEREST_OPTIONS];
    }
    return BASE_INTEREST_OPTIONS;
  }, [interest]);

  const handleClose = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
    if (!nextOpen) {
      setTimeout(() => {
        setSubmittedInfo(null);
        setError(null);
      }, 200);
    }
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const created = await apiClient.createDemoRequest({
        fullName,
        workEmail,
        companyName,
        phone,
        preferredDate,
        preferredTime,
        storeCount,
        interest,
        notes,
        source: 'modal',
      });
      setSubmittedInfo({
        id: created.id,
        date: preferredDate,
        time: preferredTime,
      });
      setFullName('');
      setWorkEmail('');
      setCompanyName('');
      setPhone('');
      setNotes('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not submit request. Ensure the Hike London API is running.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[560px] max-h-[92vh] overflow-y-auto">
        {submittedInfo ? (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E6FAF6] text-[#00A88F]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <DialogHeader className="text-center">
              <DialogTitle className="text-center text-2xl">
                Your demo request is booked!
              </DialogTitle>
              <DialogDescription className="text-center space-y-1">
                <span className="block">
                  Saved securely to Hike London CRM (Ref:{' '}
                  <span className="font-mono text-xs text-[#09152B]">
                    {submittedInfo.id.slice(0, 10)}
                  </span>
                  ).
                </span>
                {submittedInfo.date && (
                  <span className="block font-medium text-[#09152B] pt-1">
                    Scheduled preference: {submittedInfo.date} · {submittedInfo.time}
                  </span>
                )}
              </DialogDescription>
            </DialogHeader>
            <Button onClick={() => handleClose(false)} className="mt-2">
              Back to Hike London
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl text-[#09152B]">
                Book a personalised demo
              </DialogTitle>
              <DialogDescription>
                Pick your preferred date and see how Hike London powers your E-commerce storefront,
                POS, and live inventory.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#334155]">Full name *</label>
                  <Input
                    required
                    placeholder="Alex Morgan"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#334155]">Work email *</label>
                  <Input
                    required
                    type="email"
                    placeholder="alex@yourbrand.co.uk"
                    value={workEmail}
                    onChange={(e) => setWorkEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#334155]">
                    Company / Store name *
                  </label>
                  <Input
                    required
                    placeholder="London Beauty Boutique"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#334155]">Phone number</label>
                  <Input
                    type="tel"
                    placeholder="+44 7778 607131"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              {/* Preferred Demo Date & Time Slot */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#334155] inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#00A88F]" />
                    Preferred demo date *
                  </label>
                  <Input
                    required
                    type="date"
                    min={todayIso}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#334155] inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#00A88F]" />
                    Preferred time slot
                  </label>
                  <select
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="flex h-11 w-full rounded-lg border border-[#D3DAE4] bg-white px-3 text-sm text-[#051B38] focus:outline-none focus:ring-2 focus:ring-[#00A88F]"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#334155]">Number of stores</label>
                  <select
                    value={storeCount}
                    onChange={(e) => setStoreCount(e.target.value)}
                    className="flex h-11 w-full rounded-lg border border-[#D3DAE4] bg-white px-3 text-sm text-[#051B38] focus:outline-none focus:ring-2 focus:ring-[#00A88F]"
                  >
                    <option value="Online only">Online store only</option>
                    <option value="1-2 stores">1–2 stores</option>
                    <option value="3-5 stores">3–5 stores</option>
                    <option value="6-15 stores">6–15 stores</option>
                    <option value="15+ stores">15+ stores</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#334155]">Primary interest</label>
                  <select
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className="flex h-11 w-full rounded-lg border border-[#D3DAE4] bg-white px-3 text-sm text-[#051B38] focus:outline-none focus:ring-2 focus:ring-[#00A88F]"
                  >
                    {interestOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#334155]">
                  Anything specific you&apos;d like to see?
                </label>
                <Textarea
                  placeholder="Tell us about your E-commerce goals, catalogue size, or preferred package..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="min-h-[72px]"
                />
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                  {error}
                </p>
              )}

              <Button type="submit" disabled={submitting} className="w-full h-11">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Booking demo...
                  </>
                ) : (
                  'Book my live demo'
                )}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
