import React, { useRef, useState, useEffect } from 'react';
import { Appointment } from '../types';
import { INITIAL_APPOINTMENTS } from '../data/mockData';
import { getAppointments, submitAppointment } from '../lib/leads';
import { useDialogFocus } from '../lib/useDialogFocus';
import { longDate, slotLabel } from '../lib/dates';

interface DashboardViewProps {
  onOpenBookModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onOpenBookModal }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [activeAppointment, setActiveAppointment] = useState<Appointment | null>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  useDialogFocus(detailsRef, activeAppointment !== null);
  // Sending again a request that never reached the studio.
  const [resending, setResending] = useState<string | null>(null);
  const [resendFailed, setResendFailed] = useState(false);
  const sendAgain = async (apt: Appointment) => {
    if (resending) return;
    setResending(apt.id);
    const result = await submitAppointment(apt);
    setResending(null);
    setResendFailed(!result.delivered);
    setAppointments(getAppointments());
  };

  useEffect(() => {
    // Read through the same seam every booking is written to (src/lib/leads.ts),
    // so there is one definition of "the client's appointments" rather than two
    // that can drift apart.
    try {
      // The examples step aside once there is something real to show: mixed in,
      // they made the counts at the top wrong.
      const booked = getAppointments();
      setAppointments(booked.length ? booked : INITIAL_APPOINTMENTS);
    } catch {
      setAppointments(INITIAL_APPOINTMENTS);
    }
  }, []);

  // Escape closes the details, as it does every other dialog on the site.
  useEffect(() => {
    if (!activeAppointment) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setActiveAppointment(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeAppointment]);

  const statusLabel = (apt: Appointment) => (apt.notSent ? 'Not sent' : apt.status);
  const statusClass = (apt: Appointment) => apt.notSent ? 'bg-rose-100 text-rose-800' : statusColor(apt.status);
  const statusColor = (status: Appointment['status']) =>
    status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800'
      : status === 'Scheduled' ? 'bg-blue-100 text-blue-800'
      : 'bg-amber-100 text-amber-800';

  /* Which rows are the seeded examples.
     This page is headed "My Appointments" and says "your appointments", then
     lists Alexander Hayes and Samantha Wu with their email addresses and
     budgets. Otis knows they are examples. A first-time visitor who has never
     booked anything does not, and the natural reading is not "nice demo" — it
     is "this site is showing me another client's data". That is a poor
     impression anywhere and a worse one on a page whose job is proving this
     studio can build a secure client portal. Labelling them costs nothing and
     removes the misreading entirely. */
  const EXAMPLE_IDS = new Set(INITIAL_APPOINTMENTS.map((a) => a.id));
  const isExample = (id: string) => EXAMPLE_IDS.has(id);
  const showingExamples = appointments.some((a) => isExample(a.id));
  const unsent = appointments.filter((a) => a.notSent).length;

  const filtered = appointments.filter(apt => {
    const matchesSearch = apt.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.serviceTitle.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = selectedStatus === 'All' || apt.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <main data-private className="pt-24 pb-24 md:pb-16 px-4 md:px-12 max-w-[1440px] mx-auto animate-fadeIn bg-slate-50 min-h-screen">
      {/* Top Banner */}
      <section className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-200 text-slate-800 rounded-full text-xs font-bold uppercase tracking-widest">
            <span className="material-symbols-outlined text-sm" aria-hidden="true">assignment_ind</span>
            Your appointments
          </div>
          <h1 className="font-display text-3xl sm:text-4xl text-slate-900 font-black tracking-tight">
            My Appointments
          </h1>
          <p className="font-body text-sm text-slate-600">
            See what you have booked. To change an appointment, email otis@meridianinterface.com or call 281-882-9198.
          </p>

          {showingExamples && (
            <div className="flex items-start gap-2 mt-3 px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-lg max-w-xl">
              <span className="material-symbols-outlined text-base text-amber-700 shrink-0 mt-px" aria-hidden="true">
                info
              </span>
              <p className="font-body text-[12px] text-amber-900 leading-relaxed">
                <span className="block font-bold">Sample data</span>
                These are examples showing how this page works once you book. They are not real clients, and nobody
                else can see your appointments here.
              </p>
            </div>
          )}

          {unsent > 0 && (
            <div role="alert" className="flex items-start gap-2 mt-3 px-3 py-2.5 bg-rose-50 border border-rose-200 rounded-lg max-w-xl">
              <span className="material-symbols-outlined text-base text-rose-700 shrink-0 mt-px" aria-hidden="true">info</span>
              <p className="font-body text-sm text-rose-900 leading-relaxed">
                {unsent === 1 ? 'One request has' : `${unsent} requests have`} not reached the studio.{' '}
                {resendFailed ? 'It still did not go through. Please call 281-882-9198.' : 'Press "Send again", or call 281-882-9198.'}
              </p>
            </div>
          )}
        </div>

        <button
          onClick={onOpenBookModal}
          className="shrink-0 whitespace-nowrap px-6 py-3 bg-[#0f172a] text-white font-body font-bold text-xs uppercase tracking-wider rounded-lg hover:bg-slate-800 transition-all shadow-md flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-base" aria-hidden="true">add_circle</span>
          Book an appointment
        </button>
      </section>

      {/* Analytics Counter Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Booked</div>
          <div className="font-display font-black text-2xl text-slate-900">{appointments.length}</div>
        </div>
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Confirmed</div>
          <div className="font-display font-black text-2xl text-slate-900">
            {appointments.filter(a => a.status === 'Confirmed').length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Scheduled</div>
          <div className="font-display font-black text-2xl text-blue-600">
            {appointments.filter(a => a.status === 'Scheduled' && !a.notSent).length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">In Review</div>
          <div className="font-display font-black text-2xl text-slate-900">
            {appointments.filter(a => a.status === 'In Review' && !a.notSent).length}
          </div>
        </div>
      </section>

      {/* Filter and Search Bar */}
      <section className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs mb-6 flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-80">
          <span className="material-symbols-outlined absolute left-3 top-2.5 text-slate-400 text-lg" aria-hidden="true">
            search
          </span>
          <input
            type="text"
            aria-label="Search by reference or name"
            placeholder="Search by reference or name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 pl-9 pr-3 py-2 text-xs font-semibold text-slate-800 rounded-lg outline-none focus:border-slate-900 transition-colors"
          />
        </div>

        <div className="flex flex-wrap gap-2 w-full sm:w-auto sm:shrink-0">
          {['All', 'Confirmed', 'Scheduled', 'In Review'].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-2 whitespace-nowrap rounded-md text-xs font-bold uppercase tracking-wider transition-all ${
                selectedStatus === st
                  ? 'bg-[#0f172a] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </section>

      {/* Appointments List */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-md">
        {filtered.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <span className="material-symbols-outlined text-4xl text-slate-400" aria-hidden="true">event_busy</span>
            <h3 className="font-display font-bold text-lg text-slate-800">No Appointments Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You don't have any appointments matching your search criteria. Book a new design appointment to get started.
            </p>
            <button
              onClick={onOpenBookModal}
              className="mt-2 px-4 py-2 bg-[#0f172a] text-white text-xs font-bold uppercase tracking-wider rounded-lg"
            >
              Book Appointment Now
            </button>
          </div>
        ) : (
          <>
          {/* Phones and iPads: one card per appointment. The table needs about
              1,000 px, so on anything narrower its dates and buttons were cut off. */}
          <ul className="lg:hidden divide-y divide-slate-200">
            {filtered.map((apt) => (
              <li key={apt.id} className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display font-bold text-base text-slate-900">{apt.serviceTitle}</p>
                    <p className="font-body text-sm text-slate-700 mt-0.5">{[longDate(apt.preferredDate), slotLabel(apt.preferredTimeSlot)].filter(Boolean).join(', ')}</p>
                  </div>
                  <span className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${statusClass(apt)}`}>{statusLabel(apt)}</span>
                </div>
                <p className="font-body text-sm text-slate-600 break-words">
                  {apt.clientName}, {apt.clientEmail || apt.clientPhone}{isExample(apt.id) && ' (example)'}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-xs font-bold text-slate-500">{apt.id}</span>
                  <span className="flex gap-2">
                    {apt.notSent && (
                      <button onClick={() => void sendAgain(apt)} disabled={resending !== null} className="px-4 py-2.5 rounded-lg bg-blue-600 text-white font-bold uppercase tracking-wider text-xs disabled:opacity-60">
                        {resending === apt.id ? 'Sending…' : 'Send again'}
                      </button>
                    )}
                    <button onClick={() => setActiveAppointment(apt)} aria-label={`View details of appointment ${apt.id}`} className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-800 font-bold uppercase tracking-wider text-xs hover:bg-slate-100">
                      View details
                    </button>
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <div className="max-lg:hidden overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600" tabIndex={0} role="region" aria-label="Your appointments">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="p-4">Ref ID</th>
                  <th className="p-4">Client / Company</th>
                  <th className="p-4">Service</th>
                  <th className="p-4">Date & Time</th>
                  <th className="p-4">Budget</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((apt) => (
                  <tr key={apt.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 font-mono font-bold text-slate-900">{apt.id}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{apt.clientName}</span>
                        {isExample(apt.id) && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-bold uppercase tracking-wider">
                            Example
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-600">{apt.clientEmail}</div>
                    </td>
                    <td className="p-4 font-semibold text-slate-800">{apt.serviceTitle}</td>
                    <td className="p-4">
                      <div className="font-bold text-slate-900">{longDate(apt.preferredDate)}</div>
                      <div className="text-[11px] text-slate-500">{slotLabel(apt.preferredTimeSlot)}</div>
                    </td>
                    <td className="p-4 text-slate-700 font-medium">{apt.budgetRange}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${statusClass(apt)}`}>
                        {statusLabel(apt)}
                      </span>
                    </td>
                    <td className="p-4 text-right text-[11px] text-slate-500">
                      {/* The per-row invoice and receipt buttons opened the same
                          fabricated document as everywhere else. A real invoice
                          is sent by the studio; nothing here should imply one
                          already exists. The details panel below was built but
                          had nothing that opened it; this button does. */}
                      {apt.notSent && (
                        <button onClick={() => void sendAgain(apt)} disabled={resending !== null} className="mr-2 inline-flex items-center px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold uppercase tracking-wider text-[11px] whitespace-nowrap disabled:opacity-60">
                          {resending === apt.id ? 'Sending…' : 'Send again'}
                        </button>
                      )}
                      <button
                        onClick={() => setActiveAppointment(apt)}
                        aria-label={`View details of appointment ${apt.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-800 font-bold uppercase tracking-wider text-[11px] hover:bg-slate-100 whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-sm" aria-hidden="true">visibility</span>
                        View details
                      </button>
                      <div className="mt-1 whitespace-nowrap">Quote sent separately</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </section>

      {/* Appointment Detail Modal */}
      {activeAppointment && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn" onClick={() => setActiveAppointment(null)}>
          <div ref={detailsRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`Appointment ${activeAppointment.id}`} onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl max-w-lg w-full p-6 md:p-8 relative border border-slate-200 shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setActiveAppointment(null)}
              aria-label="Close dialog"
              autoFocus
              className="absolute top-4 right-4 p-2 text-slate-500 hover:text-slate-900"
            >
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">close</span>
            </button>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold bg-slate-100 text-slate-800 px-2.5 py-1 rounded">
                  #{activeAppointment.id}
                </span>
                <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded ${statusClass(activeAppointment)}`}>
                  {statusLabel(activeAppointment)}
                </span>
              </div>

              <h3 className="font-display font-bold text-xl text-slate-900">
                {activeAppointment.serviceTitle}
              </h3>

              <div data-private className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500 font-medium shrink-0">Client Name:</span>
                  <span className="font-bold text-slate-900 text-right break-words min-w-0">{activeAppointment.clientName}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500 font-medium shrink-0">Email Address:</span>
                  <span className="font-bold text-slate-900 text-right break-words min-w-0">{activeAppointment.clientEmail}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500 font-medium shrink-0">Phone:</span>
                  <span className="font-bold text-slate-900 text-right break-words min-w-0">{activeAppointment.clientPhone || 'Not provided'}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500 font-medium shrink-0">Date & Time:</span>
                  <span className="font-bold text-slate-900 text-right break-words min-w-0">{[longDate(activeAppointment.preferredDate), slotLabel(activeAppointment.preferredTimeSlot)].filter(Boolean).join(', ')}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500 font-medium shrink-0">Budget Scope:</span>
                  <span className="font-bold text-slate-900 text-right break-words min-w-0">{activeAppointment.budgetRange}</span>
                </div>
              </div>

              {activeAppointment.notes && (
                <div className="space-y-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Project Notes:</div>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 leading-relaxed italic">
                    "{activeAppointment.notes}"
                  </div>
                </div>
              )}

              {/*
                "Service Invoice", "Payment Receipt" and "Generate Official Pass
                & Invoice" used to sit here, all three opening the same
                fabricated document — a hard-coded $3,500 total and a receipt
                for a $250 deposit nobody had paid, complete with an invoice
                number and a transaction reference.

                A real invoice comes from the owner portal, which is backed by
                the database and carries the figures actually agreed. Anything
                that looks like a financial record and is not one has no place
                in front of a client.
              */}
              <div className="pt-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-semibold text-slate-800">Your quote and invoice</span> are
                  sent to you directly once the scope is agreed. Nothing is owed until you've seen
                  the written quote.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

    </main>
  );
};
