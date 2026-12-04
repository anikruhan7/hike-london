'use client';

import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Loader2, Mail, Phone } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { useSiteContent } from '@/components/providers/SiteContentContext';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const TIME_SLOTS = [
  'Morning (09:00 to 12:00)',
  'Afternoon (12:00 to 15:00)',
  'Late Afternoon (15:00 to 18:00)',
  'Flexible',
];

export default function ContactPage() {
  const { content } = useSiteContent();
  const cf = content.contactFooter;
  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState(todayIso);
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[0]);
  const [storeCount, setStoreCount] = useState('Online only');
  const [interest, setInterest] = useState('Only E-commerce');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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
        source: 'contact-page',
      });
      setSavedId(created.id);
      setFullName('');
      setWorkEmail('');
      setCompanyName('');
      setPhone('');
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <section className="w-full hl-hero-gradient text-white py-16">
        <div className="em-container max-w-[780px] text-center space-y-4">
          <Badge variant="dark" className="mx-auto">
            Talk to Hike London
          </Badge>
          <h1 className="text-[36px] sm:text-[46px] font-medium tracking-[-0.02em]">
            Contact sales or schedule a live demo
          </h1>
          <p className="text-[16px] text-[#CBD8E6]">
            Questions about launching your E-commerce website, cloud POS, or our 60% OFF Lifetime
            packages? Choose your date below and our London team will connect with you.
          </p>
        </div>
      </section>

      <section className="w-full bg-[#F8FAFC] py-16">
        <div className="em-container grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-5">
            <Card className="p-7 space-y-4">
              <h2 className="text-xl font-semibold text-[#051B38]">Sales Enquiries</h2>
              <p className="text-sm text-[#475569]">
                Looking for unified E-commerce, POS, and inventory software for your brand?
              </p>
              <div className="space-y-2.5 text-sm text-[#051B38]">
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-[#00A88F]" /> {cf.phone}
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-[#00A88F]" /> {cf.email}
                </p>
                <p className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-[#00A88F]" /> {cf.hours}
                </p>
              </div>
            </Card>

            <Card className="p-7 space-y-4">
              <h2 className="text-xl font-semibold text-[#051B38]">Customer Support</h2>
              <p className="text-sm text-[#475569]">
                Need assistance with your online store, inventory sync, or POS setup?
              </p>
              <div className="space-y-2.5 text-sm text-[#051B38]">
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-[#00A88F]" /> +44 20 7946 0824
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-[#00A88F]" /> support@hikelondon.co.uk
                </p>
                <p className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-[#00A88F]" /> Mon–Fri 08:30–19:00 · Sat 11:00–19:00
                </p>
              </div>
            </Card>
          </div>

          <Card className="lg:col-span-7 p-8">
            {savedId ? (
              <div className="py-10 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E6FAF6] text-[#00A88F]">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="text-2xl font-semibold text-[#051B38]">
                  Message received. Thank you!
                </h2>
                <p className="text-sm text-[#475569] max-w-md mx-auto">
                  Your booking for <strong>{preferredDate}</strong> ({preferredTime}) has been
                  confirmed with our Hike London team (Ref:{' '}
                  <span className="font-mono text-xs text-[#051B38]">{savedId.slice(0, 10)}</span>).
                </p>
                <Button onClick={() => setSavedId(null)}>Send another enquiry</Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-2xl font-semibold text-[#09152B] mb-2">
                  Send a message or schedule a demo
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#334155]">Company name *</label>
                    <Input
                      required
                      placeholder="Hike Retail Ltd"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#334155]">Phone</label>
                    <Input
                      type="tel"
                      placeholder="+44 20 7946 0192"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#334155]">Store setup</label>
                    <select
                      value={storeCount}
                      onChange={(e) => setStoreCount(e.target.value)}
                      className="flex h-11 w-full rounded-lg border border-[#D3DAE4] bg-white px-3 text-sm"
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
                      className="flex h-11 w-full rounded-lg border border-[#D3DAE4] bg-white px-3 text-sm"
                    >
                      <option value="Only E-commerce">Only E-commerce</option>
                      <option value="POS & E-commerce">POS &amp; E-commerce</option>
                      <option value="Point of Sale">Point of Sale</option>
                      <option value="Inventory Management">Inventory Management</option>
                      <option value="Lifetime Package (One-Time)">Lifetime Package (One-Time)</option>
                      <option value="Partner Integration">Partner Integration</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#334155]">Message</label>
                  <Textarea
                    placeholder="Tell us about your E-commerce store, products, and goals..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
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
                      <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                    </>
                  ) : (
                    'Submit enquiry & book date'
                  )}
                </Button>
              </form>
            )}
          </Card>
        </div>
      </section>
    </>
  );
}
