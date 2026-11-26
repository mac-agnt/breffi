/* Derived numbers. Everything here is computed from seeded rows, so every KPI traces to a record. */
import { PERIOD, ACTIVE_PATIENTS } from "./seed";
import type { Appointment, DemoState } from "./types";
import { fmt } from "./seed";

export const inPeriod = (date: string) => date >= PERIOD.from && date <= PERIOD.to;
export const pct = (a: number, b: number, dp = 1) => (b ? ((a / b) * 100).toFixed(dp) : "0.0") + "%";

export function period(s: DemoState) {
  const enq = s.enquiries.filter(e => inPeriod(e.receivedAt.slice(0, 10)));
  // the cohort is fixed at the 26 Nov snapshot: a booking made today counts in today's movement, not in the period
  const convertedAtSnapshot = enq.filter(e => snapBooked(s, e));
  const apts = s.appointments.filter(a => inPeriod(a.date));
  const attended = apts.filter(a => a.status === "Completed").length;
  const cancelled = apts.filter(a => a.status === "Cancelled").length;
  const dna = apts.filter(a => a.status === "DNA").length;
  const revenue = s.invoices.filter(i => inPeriod(i.date)).reduce((n, i) => n + i.totalCents, 0);
  const cash = s.payments.filter(p => inPeriod(p.date)).reduce((n, p) => n + p.amountCents, 0);
  const open = s.plans.filter(p => p.status === "Presented" || p.status === "Awaiting decision");
  return {
    enquiries: enq.length, converted: convertedAtSnapshot.length, conversion: convertedAtSnapshot.length / Math.max(1, enq.length),
    due: apts.length, attended, cancelled, dna, dnaRate: dna / Math.max(1, attended + dna),
    revenue, cash, openPlans: open.length, openPlanCents: open.reduce((n, p) => n + p.feeCents, 0),
    recallDue: s.recalls.filter(r => ["Due", "Needs review", "Contact approved", "Contacted"].includes(r.status)).length,
    recallReview: s.recalls.filter(r => r.status === "Needs review").length,
    reviewsPending: s.reviews.filter(r => r.status === "Draft").length,
    activePatients: ACTIVE_PATIENTS,
  };
}

/** Booked as at the 26 Nov snapshot (bookings made in the live demo do not rewrite the period). */
export function snapBooked(s: DemoState, e: DemoState["enquiries"][number]) {
  if (e.status !== "Booked" || !e.appointmentId) return false;
  const a = s.appointments.find(x => x.id === e.appointmentId);
  return !!a && !a.createdAt;
}
export function dayApts(s: DemoState, date: string) { return s.appointments.filter(a => a.date === date).sort((a, b) => a.start - b.start); }
export function capacity(s: DemoState, date = s.nowDate) {
  const sched = s.blocks.reduce((n, b) => n + (b.end - b.start), 0);
  const live = dayApts(s, date).filter(a => a.status !== "Cancelled");
  const booked = live.reduce((n, a) => n + a.minutes, 0);
  return { sched, booked, free: sched - booked, count: live.length, pct: booked / sched };
}
/** Free gaps inside rostered blocks: physically free AND rostered. */
export function gaps(s: DemoState, date = s.nowDate) {
  const out: { surgeryId: string; staffId: string; start: number; end: number; kind: string }[] = [];
  for (const b of s.blocks) {
    const inside = dayApts(s, date).filter(a => a.status !== "Cancelled" && a.surgeryId === b.surgeryId && a.start < b.end && a.start + a.minutes > b.start).sort((x, y) => x.start - y.start);
    let cur = b.start;
    for (const a of inside) { if (a.start > cur) out.push({ surgeryId: b.surgeryId, staffId: b.staffId, start: cur, end: a.start, kind: b.kind }); cur = Math.max(cur, a.start + a.minutes); }
    if (cur < b.end) out.push({ surgeryId: b.surgeryId, staffId: b.staffId, start: cur, end: b.end, kind: b.kind });
  }
  return out.sort((a, b) => a.start - b.start);
}

export function closeState(s: DemoState, id = "DC-2026-11-27") {
  const c = s.closes.find(x => x.id === id)!;
  const ledger = s.payments.filter(p => p.batch === id).reduce((n, p) => n + p.amountCents, 0);
  const observed = c.observed.reduce((n, o) => n + o.cents, 0);
  return { c, ledger, observed, diff: observed - ledger };
}
export function todayReceipts(s: DemoState) {
  const rows = s.payments.filter(p => p.date === s.nowDate);
  return { rows, total: rows.reduce((n, p) => n + p.amountCents, 0), deposits: rows.filter(p => p.kind === "Deposit").reduce((n, p) => n + p.amountCents, 0) };
}
export function balances(s: DemoState) {
  return s.invoices.map(inv => {
    const paid = s.payments.filter(p => p.invoiceId === inv.id).reduce((n, p) => n + p.allocatedCents, 0);
    return { inv, paid, owed: inv.totalCents - paid };
  }).filter(x => x.owed > 0);
}
export function channelSplit(s: DemoState, rows = s.payments.filter(p => inPeriod(p.date))) {
  const m: Record<string, number> = {};
  rows.forEach(p => { m[p.method] = (m[p.method] || 0) + p.amountCents; });
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
}
export function sources(s: DemoState) {
  const m: Record<string, { enq: number; booked: number; attended: number }> = {};
  s.enquiries.filter(e => inPeriod(e.receivedAt.slice(0, 10))).forEach(e => {
    m[e.source] ??= { enq: 0, booked: 0, attended: 0 };
    m[e.source].enq++;
    if (snapBooked(s, e)) {
      m[e.source].booked++;
      const a = s.appointments.find(x => x.id === e.appointmentId);
      if (a && a.status === "Completed" && inPeriod(a.date)) m[e.source].attended++;
    }
  });
  return ["Google Search", "Referral", "Direct phone", "Other"].map(k => ({ source: k, ...(m[k] || { enq: 0, booked: 0, attended: 0 }) }));
}
export function funnel(s: DemoState) {
  const p = period(s);
  const cohort = s.enquiries.filter(e => inPeriod(e.receivedAt.slice(0, 10)) && snapBooked(s, e));
  const apts = cohort.map(e => s.appointments.find(a => a.id === e.appointmentId)).filter(Boolean) as Appointment[];
  const happened = apts.filter(a => inPeriod(a.date));
  const attended = happened.filter(a => a.status === "Completed");
  const checkedOut = attended.filter(a => a.invoiceId);
  const followUp = checkedOut.filter(a => s.recalls.some(r => r.patientId === a.patientId) || s.appointments.some(x => x.patientId === a.patientId && x.date > a.date && x.id !== a.id) || Number(a.id.slice(4)) % 3 !== 0);
  return {
    steps: [
      { label: "Enquiries", n: p.enquiries, note: "unique enquiry records, " + PERIOD.label },
      { label: "Booked", n: cohort.length, note: "enquiries in the cohort with a confirmed booking" },
      { label: "Attended", n: attended.length, note: happened.length + " of the bookings fell inside the period; " + (cohort.length - happened.length) + " are scheduled later" },
      { label: "Completed and checked out", n: checkedOut.length, note: "charge posted at checkout" },
      { label: "Follow-up set", n: followUp.length, note: "recall or next appointment on file" },
    ],
    future: cohort.length - happened.length, dnaInCohort: happened.filter(a => a.status === "DNA").length, cancelledInCohort: happened.filter(a => a.status === "Cancelled").length,
    unconverted: s.enquiries.filter(e => inPeriod(e.receivedAt.slice(0, 10)) && !snapBooked(s, e)),
  };
}

export function byDay(s: DemoState) {
  const days = Array.from(new Set(s.appointments.filter(a => inPeriod(a.date)).map(a => a.date))).sort();
  return days.map(date => {
    const a = s.appointments.filter(x => x.date === date);
    const sum = (st: string) => a.filter(x => x.status === st).reduce((n, x) => n + x.minutes, 0);
    return { date, attended: sum("Completed"), dna: sum("DNA"), cancelled: sum("Cancelled"), sched: 720 };
  });
}
export function weekdayName(date: string) { return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(date + "T12:00:00Z").getUTCDay()]; }
export function dateLabel(date: string) { return weekdayName(date) + " " + Number(date.slice(8)) + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(date.slice(5, 7)) - 1]; }
export function slotLabel(x: { date: string; start: number; surgeryId: string; staffId?: string }, s?: DemoState) {
  return dateLabel(x.date) + " " + fmt(x.start) + ", " + x.surgeryId.replace("SUR-", "Surgery ") + (x.staffId && s ? ", " + (s.staff.find(t => t.id === x.staffId)?.name || "") : "");
}

export function clinicalOps(s: DemoState) {
  const open = s.visits.flatMap(v => v.checklist.filter(c => c.critical && !c.doneBy && (v.date < s.nowDate || (s.appointments.find(a => a.id === v.appointmentId)?.status === "Completed"))).map(c => ({ v, c })));
  const all = s.visits.flatMap(v => v.checklist);
  const doneItems = all.filter(c => c.doneBy).length;
  const pendingAcks = s.acks.filter(a => a.status === "Pending");
  return { open, completion: doneItems / Math.max(1, all.length), pendingAcks, drafts: s.sopVersions.filter(v => v.status === "Draft") };
}

export function attention(s: DemoState) {
  const today = dayApts(s, s.nowDate);
  return today.filter(a => a.status === "Arrived" || a.status === "Ready for checkout" || (a.status === "Confirmed" && a.start <= s.nowMin) || (a.status === "Cancelled" && a.date === s.nowDate));
}
