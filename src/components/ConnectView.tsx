import React, { useRef, useState } from 'react';
import { TabType, ServiceCategory, Appointment } from '../types';
import { SERVICES } from '../data/mockData';
import { submitAppointment, newAppointmentId, forgetAppointment, contactProblem, REFUSED_MESSAGE, NOT_DISCUSSED } from '../lib/leads';
import { trackGoal } from '../lib/analytics';
import { SpamTrap, caughtBySpamTrap } from './SpamTrap';
import { firstBookableDay, longDate, nextBusinessDay, slotLabel, todayISO, TIME_SLOTS } from '../lib/dates';

interface AppointmentBookingViewProps {
  onTabChange?: (tab: TabType) => void;
  preselectedService?: ServiceCategory;
  /** Starts the notes field, e.g. with the brief built on the Services page. */
  initialNotes?: string;
  onAppointmentCreated?: (appointment: Appointment) => void;
  /** 'quote': a request for a written quote, with no call time to pick. */
  purpose?: 'appointment' | 'quote';
}

export const ConnectView: React.FC<AppointmentBookingViewProps> = ({
  onTabChange,
  preselectedService = 'web_design',
  initialNotes = '',
  onAppointmentCreated,
  purpose = 'appointment'
}) => {
  const quote = purpose === 'quote';
  const [website, setWebsite] = useState('');
  // Booking Form State
  const [selectedService, setSelectedService] = useState<ServiceCategory>(preselectedService);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [preferredDate, setPreferredDate] = useState(nextBusinessDay);
  const [preferredTimeSlot, setPreferredTimeSlot] = useState('10:00 AM - 11:00 AM CT');
  // Not asked for, and not guessed at. This form has no budget field: the
  // client never saw a number, so recording one as theirs invented a data
  // point and then showed it back to them as a fact. Money is settled in the
  // itemised quote Otis sends after the call, not assumed at booking.
  const [budgetRange] = useState(NOT_DISCUSSED);
  const [notes, setNotes] = useState(initialNotes);

  // Submission State
  const [createdAppointment, setCreatedAppointment] = useState<Appointment | null>(null);
  // `sending` stops a double click from booking twice (each click mints a new
  // reference, so the CRM would get two deals). `delivered` is whether the
  // studio actually received it: the form used to say "Successfully Booked"
  // even when the request failed and the booking existed only in this browser.
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false); // state alone misses clicks landing in the same tick
  const [delivered, setDelivered] = useState(true);
  // A detail the visitor can correct. The form stays as they filled it.
  const [formError, setFormError] = useState<string | null>(null);

  const activeServiceObj = SERVICES.find(s => s.id === selectedService) || SERVICES[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sendingRef.current) return;
    const problem = contactProblem(clientName, clientEmail);
    setFormError(problem);
    if (problem) return;
    sendingRef.current = true;
    setSending(true);

    const newApt: Appointment = {
      id: newAppointmentId(),
      clientName: clientName.trim(),
      clientEmail: clientEmail.trim(),
      clientPhone: clientPhone.trim(),
      companyName: companyName.trim(),
      serviceType: selectedService,
      serviceTitle: quote ? `Quote request: ${activeServiceObj.title}` : activeServiceObj.title,
      preferredDate: quote ? todayISO() : preferredDate,
      preferredTimeSlot: quote ? 'No call needed: quote request' : preferredTimeSlot,
      budgetRange,
      notes: quote
        ? ['Quote request.', website.trim() && `Website or social page: ${website.trim()}`, notes.trim()].filter(Boolean).join(' ')
        : notes,
      // A quote request books no call: it is in review until the quote goes out.
      status: quote ? 'In Review' : 'Scheduled',
      createdAt: todayISO()
    };

    // Route through the single submission seam: persists locally and, when the
    // marketing backend is connected, delivers to it. See src/lib/leads.ts.
    // A spam bot gets the confirmation and nothing is sent or saved.
    const spam = caughtBySpamTrap(e.currentTarget as HTMLFormElement);
    const result: { delivered: boolean; refused?: 400 | 429 } = spam ? { delivered: true } : await submitAppointment(newApt);
    sendingRef.current = false;
    setSending(false);
    if (result.refused) {
      forgetAppointment(newApt.id);
      setFormError(REFUSED_MESSAGE[result.refused]);
      return;
    }
    setDelivered(result.delivered);
    if (!spam) trackGoal(quote ? 'quote_request' : 'call_request', { service: selectedService, delivered: result.delivered, form: 'page' });

    if (onAppointmentCreated) {
      onAppointmentCreated(newApt);
    }

    setCreatedAppointment(newApt);
    // The form is long and the confirmation short: without this a phone is left
    // looking at the bottom of the page and never sees "Request sent".
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleReset = () => {
    setCreatedAppointment(null);
    setClientName('');
    setClientEmail('');
    setClientPhone('');
    setCompanyName('');
    setNotes('');
  };

  return (
    <main className="pt-24 pb-24 md:pb-16 px-4 md:px-12 max-w-[1440px] mx-auto animate-fadeIn bg-slate-50 min-h-screen">
      {/* Page Title */}
      <section className="mb-10 max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#0f172a] text-white rounded-full text-xs font-bold uppercase tracking-widest">
          {!quote && <span className="material-symbols-outlined text-sm" aria-hidden="true">calendar_add_on</span>}
          {quote ? 'Get a quote' : 'Book with Meridian'}
        </div>
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl text-slate-900 font-black leading-tight tracking-tight">
          {quote ? 'Get a quote for your business' : 'Book a call'}
        </h1>
        <p className="font-body text-base md:text-lg text-slate-600 leading-relaxed">
          {quote
            ? <>Tell us what your business needs: a website, video ads, a live digital card or something bigger. You get a written quote that lists every item and what it includes. Or call now: <a href="tel:+12818829198" className="inline-block py-1 font-semibold text-slate-900 whitespace-nowrap hover:underline">281-882-9198</a>.</>
            : 'Talk one on one about your website, video ads, live card or dashboard'}
        </p>
      </section>

      {createdAppointment ? (
        /* Confirmation Screen */
        <section data-private className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 md:p-10 shadow-xl space-y-6 text-center animate-fadeIn">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-sm">
            <span className="material-symbols-outlined text-3xl" aria-hidden="true">check_circle</span>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              {quote ? 'Request' : 'Appointment Reference'} #{createdAppointment.id}
            </span>
            <h2 className="font-display font-bold text-2xl md:text-3xl text-slate-900">
              {delivered ? 'Request sent' : 'Saved on this device'}
            </h2>
            <p className="text-slate-600 text-sm max-w-md mx-auto">
              Thank you, <strong className="text-slate-900">{createdAppointment.clientName}</strong>.{' '}
              {delivered ? 'We have your request.' : 'It has not reached the studio yet, see below.'}
            </p>
          </div>

          {!delivered && (
            <p role="alert" className="font-body text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3 text-left">
              We could not reach the studio's system just now, so this request is saved on this device only. If you do not
              hear back within one business day, email <a className="underline font-semibold" href="mailto:otis@meridianinterface.com">otis@meridianinterface.com</a> and it will not be lost.
            </p>
          )}

          <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 text-left space-y-3 text-xs text-slate-700">
            <div className="flex justify-between gap-4 border-b border-slate-200 pb-2">
              <span className="text-slate-500 font-semibold shrink-0">Service:</span>
              <span className="font-bold text-slate-900 text-right">{createdAppointment.serviceTitle}</span>
            </div>
            {!quote && (<>
            <div className="flex justify-between gap-4 border-b border-slate-200 pb-2">
              <span className="text-slate-500 font-semibold">Date you asked for:</span>
              <span className="font-bold text-slate-900 text-right">{longDate(createdAppointment.preferredDate)}</span>
            </div>
            <div className="flex justify-between gap-4 border-b border-slate-200 pb-2">
              <span className="text-slate-500 font-semibold">Time:</span>
              <span className="font-bold text-slate-900">{slotLabel(createdAppointment.preferredTimeSlot)}</span>
            </div>
            </>)}
            <div className="flex justify-between gap-4 border-b border-slate-200 pb-2">
              <span className="text-slate-500 font-semibold">Contact Email:</span>
              <span className="font-bold text-slate-900">{createdAppointment.clientEmail}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500 font-semibold">Status:</span>
              <span className="inline-block px-2 py-0.5 bg-blue-100 text-blue-800 rounded font-bold text-[11px] uppercase tracking-wider">
                {delivered ? createdAppointment.status : 'Not sent yet'}
              </span>
            </div>
          </div>

          {/*
            An invoice and a deposit receipt used to sit here, and both were
            fabricated: a hard-coded $3,500 total and a "Deposit Received
            ($250.00)" badge, shown to someone who had just booked a call and
            paid nothing. It carried an invoice number and a transaction
            reference for a transaction that never happened.

            A booking is a request, not a purchase. What follows a request is a
            quote, written once the work is understood — so that is what this
            says now.
          */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
              <span className="material-symbols-outlined text-base text-blue-700" aria-hidden="true">schedule</span>
              What happens next
            </div>
            {quote ? (
            <p className="text-xs text-slate-600 leading-relaxed">
              We reply within one business day. Once we understand what you need, you get a written quote that
              lists every item and says plainly what it does and does not include. Nothing is owed until you have
              seen it and agreed to it.
            </p>
            ) : (
            <p className="text-xs text-slate-600 leading-relaxed">
              We'll reply within one business day to confirm the details. Once we understand exactly what you need,
              you'll get a written quote that itemizes every line and says plainly what it does and
              doesn't include. Nothing is owed until you've seen that and agreed to it.
            </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-slate-100">
            <button
              onClick={() => onTabChange && onTabChange('appointments')}
              className="flex-1 py-3.5 bg-[#0f172a] text-white font-body font-bold text-xs uppercase tracking-wider rounded-lg hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">dashboard</span>
              View in My Appointments
            </button>
            <button
              onClick={quote ? () => onTabChange && onTabChange('home') : handleReset}
              className="px-6 py-3.5 bg-slate-100 text-slate-700 font-body font-bold text-xs uppercase tracking-wider rounded-lg hover:bg-slate-200 transition-all"
            >
              {quote ? 'Back to home' : 'Book another appointment'}
            </button>
          </div>

        </section>
      ) : (
        /* Multi-Step Appointment Form Grid */
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Appointment Form */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-md">
            <form onSubmit={handleSubmit} className="space-y-6">
              <SpamTrap />
              {/* Step 1: Service Selection */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
                  <span className="w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center text-[11px]">1</span>
                  {quote ? 'What do you need a quote for' : 'What do you need'}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SERVICES.map((s) => (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => setSelectedService(s.id)}
                      aria-pressed={selectedService === s.id}
                      className={`p-4 rounded-xl text-left border transition-all flex items-start gap-3 ${
                        selectedService === s.id
                          ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                          : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <span className={`material-symbols-outlined text-2xl mt-0.5 ${
                        selectedService === s.id ? 'text-blue-400' : 'text-slate-600'
                      }`} aria-hidden="true">
                        {s.icon}
                      </span>
                      <div className="space-y-0.5">
                        <div className="font-display font-bold text-sm">{s.title}</div>
                        <div className={`text-[11px] font-semibold ${
                          selectedService === s.id ? 'text-slate-300' : 'text-slate-600'
                        }`}>
                          {s.categoryName}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {!quote && (<>
              {/* Step 2: Date & Time Picker */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
                  <span className="w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center text-[11px]">2</span>
                  Pick a day and time
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Date
                    </label>
                    <input
                      type="date"
                      required
                      aria-label="Appointment date"
                      value={preferredDate}
                      min={firstBookableDay()}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-slate-900 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Time
                    </label>
                    <select
                      aria-label="Preferred time slot"
                      value={preferredTimeSlot}
                      onChange={(e) => setPreferredTimeSlot(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-slate-900 transition-colors"
                    >
                      {TIME_SLOTS.map((slot) => <option key={slot} value={slot}>{slotLabel(slot)}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              </>)}

              {/* Step 3: Contact & Project Details */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
                  <span className="w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center text-[11px]">{quote ? 2 : 3}</span>
                  Your details
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      aria-label="Full name"
                      placeholder="e.g. Sarah Jenkins"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full border border-slate-200 bg-slate-50 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-slate-900 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      aria-label="Email address"
                      placeholder="sarah@company.com"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      className="w-full border border-slate-200 bg-slate-50 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-slate-900 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Phone
                    </label>
                    <input
                      type="tel"
                      autoComplete="tel"
                      aria-label="Phone number"
                      placeholder="+1 (555) 000-0000"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      className="w-full border border-slate-200 bg-slate-50 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-slate-900 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Business name
                    </label>
                    <input
                      type="text"
                      autoComplete="organization"
                      aria-label="Company or brand name"
                      placeholder="e.g. Horizon Labs"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full border border-slate-200 bg-slate-50 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-slate-900 transition-colors"
                    />
                  </div>
                </div>

                {quote && (
                  <div className="pt-2">
                    <label htmlFor="quote-website" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Your website or social page
                    </label>
                    <input
                      id="quote-website"
                      type="text"
                      inputMode="url"
                      placeholder="e.g. yourbusiness.com or instagram.com/yourbusiness"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      className="w-full border border-slate-200 bg-slate-50 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-slate-900 transition-colors"
                    />
                  </div>
                )}

                <div className="pt-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    {quote ? 'Tell us what you need' : 'Tell us about your project'}
                  </label>
                  <textarea
                    rows={3}
                    aria-label="Project goals, description, or references"
                    placeholder={quote ? 'What you sell, who your customers are, and what you want built' : 'A few words about your website, video ads, card or dashboard'}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full border border-slate-200 bg-slate-50 rounded-lg p-3 text-sm outline-none focus:border-slate-900 transition-colors resize-none"
                  />
                </div>
              </div>

              {formError && (
                <p role="alert" className="font-body text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-lg p-3">{formError}</p>
              )}

              <button
                type="submit"
                disabled={sending}
                className="w-full bg-[#0f172a] text-white py-4 font-body font-bold text-xs uppercase tracking-widest rounded-lg hover:bg-slate-800 active:scale-[0.98] transition-all shadow-md flex items-center justify-center gap-2 mt-4 disabled:opacity-60 disabled:cursor-wait"
              >
                {!quote && <span className="material-symbols-outlined text-lg" aria-hidden="true">event_available</span>}
                {sending ? 'Sending…' : quote ? 'Send my quote request' : 'Request appointment'}
              </button>
            </form>
          </div>

          {/* Sidebar Summary Card */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-[#0f172a] text-white p-6 rounded-2xl shadow-md space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                <span className="material-symbols-outlined text-3xl text-blue-400" aria-hidden="true">verified</span>
                <div>
                  <h3 className="font-display font-bold text-lg">{quote ? 'Your quote' : 'Your appointment'}</h3>
                  <p className="text-slate-400 text-xs">{quote ? 'Written for your business by Otis' : 'One on one with Otis'}</p>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Service</span>
                  <span className="font-bold text-white text-right">{activeServiceObj.title}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Type</span>
                  <span className="font-bold text-white">{activeServiceObj.categoryName}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 space-y-2 text-[11px] text-slate-400">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">lock</span>
                  {quote ? 'Nothing owed until you agree' : 'No commitment to book'}
                </div>
                <p>{quote
                  ? 'Your written quote lists every item and what it includes. You decide after you have read it.'
                  : 'To change or cancel, email otis@meridianinterface.com or call 281-882-9198. My appointments shows what you have booked.'}</p>
              </div>
            </div>

            {/* Studio Contact Info */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-xs">
              <h4 className="font-display font-bold text-sm text-slate-900">Call the studio</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Need help now or have a bigger project in mind? Call or email us
              </p>
              <div className="space-y-1.5 pt-1 text-xs font-semibold text-slate-800">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-slate-500 text-base" aria-hidden="true">language</span>
                  meridianinterface.com
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-slate-500 text-base" aria-hidden="true">call</span>
                  281-882-9198
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-slate-500 text-base" aria-hidden="true">mail</span>
                  otis@meridianinterface.com
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
};
