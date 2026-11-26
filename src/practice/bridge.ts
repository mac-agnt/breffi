/* The seam between the Pulse shell (PulseLogic.js) and the practice model.
   Helios answers here are mocked: built from the shared state, never from a model or API. */
import { getState, subscribe, registerNav, go, eur, fmt, patientName, staffName, typeName, setTaskStatus } from "./store";
import { period, capacity, gaps, closeState, clinicalOps, sources, attention, pct, dayApts, balances, todayReceipts, snapBooked } from "./selectors";
import { PERIOD } from "./seed";
import { seedRuns } from "./agents";

type Sec = { id: string; label: string; count?: () => number };
export const PX_PAGES: Record<string, { hint: string; sections: Sec[] }> = {
  "Front Desk": { hint: "DEMO · FRI 27 NOV", sections: [
    { id: "overview", label: "Overview" },
    { id: "enquiries", label: "Enquiries", count: () => getState().enquiries.filter(e => !["Booked", "Closed"].includes(e.status)).length },
    { id: "checkin", label: "Check-in" }, { id: "checkout", label: "Checkout", count: () => getState().appointments.filter(a => a.date === getState().nowDate && a.status === "Ready for checkout").length },
    { id: "comms", label: "Comms" }] },
  Diary: { hint: "RULE-CHECKED", sections: [
    { id: "calendar", label: "Calendar" }, { id: "online", label: "Online" }, { id: "rules", label: "Rules" },
    { id: "waitlist", label: "Waitlist", count: () => getState().waitlist.filter(w => w.status === "Waiting" || w.status === "Offered").length }, { id: "capacity", label: "Capacity" }] },
  Patients: { hint: "SAMPLE RECORDS", sections: [
    { id: "directory", label: "Directory" }, { id: "journey", label: "Journey" }, { id: "plans", label: "Plans" },
    { id: "followups", label: "Follow-ups" }, { id: "documents", label: "Documents" }] },
  "Clinical Operations": { hint: "OPERATIONAL ONLY", sections: [
    { id: "visits", label: "Visits" }, { id: "library", label: "SOPs" }, { id: "adoption", label: "Adoption" },
    { id: "exceptions", label: "Exceptions", count: () => clinicalOps(getState()).open.length }, { id: "improvement", label: "Improvement" }] },
  "Growth & Retention": { hint: PERIOD.label.toUpperCase(), sections: [
    { id: "overview", label: "Overview" }, { id: "acquisition", label: "Acquisition" }, { id: "recalls", label: "Recalls", count: () => period(getState()).recallReview },
    { id: "reviews", label: "Reviews" }, { id: "campaigns", label: "Campaigns" }] },
  Finance: { hint: "DEMO LEDGER", sections: [
    { id: "overview", label: "Overview" }, { id: "payments", label: "Payments" }, { id: "close", label: "Daily close", count: () => (closeState(getState()).diff ? 1 : 0) },
    { id: "balances", label: "Balances" }, { id: "export", label: "Export" }] },
};
export const PX_DASH_SECTIONS = [
  { id: "executive", label: "Executive" }, { id: "journey", label: "Journey" }, { id: "capacity", label: "Capacity" },
  { id: "clinical", label: "Clinical" }, { id: "finance", label: "Finance" },
];

let booted = false;
export function pxSubscribe(fn: () => void) { if (!booted) { booted = true; seedRuns(); } return subscribe(fn); }
export function pxRegisterNav(fn: (page: string, section?: string) => void) { registerNav(fn); }

export function pxKpiDefs(): Record<string, { label: string; value: string; delta: string; dir: string; hint: string }> {
  const s = getState(), p = period(s), c = capacity(s);
  const cs = closeState(s);
  return {
    enquiries: { label: "Enquiries", value: String(p.enquiries), delta: "—", dir: "up", hint: PERIOD.label },
    conversion: { label: "Enquiry conversion", value: pct(p.converted, p.enquiries), delta: "target " + s.targets.conversion + "%", dir: p.converted / p.enquiries * 100 >= s.targets.conversion ? "up" : "down", hint: p.converted + " of " + p.enquiries + " booked" },
    dna: { label: "DNA rate", value: pct(p.dna, p.attended + p.dna), delta: "target ≤" + s.targets.dna + "%", dir: "down", hint: p.dna + " of " + (p.attended + p.dna) + " non-cancelled" },
    revenue: { label: "Treatment revenue", value: eur(p.revenue), delta: "—", dir: "up", hint: "posted charges, " + PERIOD.label },
    cash: { label: "Cash collections", value: eur(p.cash), delta: "—", dir: "up", hint: "receipts net of refunds" },
    capacity: { label: "Today's chair capacity", value: (c.pct * 100).toFixed(1) + "%", delta: c.free + " min free", dir: c.pct * 100 >= s.targets.capacity ? "up" : "down", hint: c.booked + " of " + c.sched + " min" },
    recall: { label: "Recalls due", value: String(p.recallDue), delta: p.recallReview + " need review", dir: p.recallReview ? "down" : "up", hint: "clinician-set dates" },
    plans: { label: "Open treatment plans", value: eur(p.openPlanCents), delta: p.openPlans + " awaiting", dir: "up", hint: "not revenue" },
    close: { label: "Today's close", value: cs.diff ? eur(cs.diff) + " out" : "Reconciled", delta: eur(cs.ledger) + " ledger", dir: cs.diff ? "down" : "up", hint: cs.c.id },
  };
}

export function pxWorkTasks() {
  const s = getState();
  return s.tasks.map(t => {
    const today = t.due.slice(0, 10) === s.nowDate;
    const late = t.status === "Open" && t.due < s.nowDate + "T" + fmt(s.nowMin);
    const st = s.staff.find(x => x.id === t.ownerId);
    return { id: t.id, px: true, title: t.title, status: t.status === "Done" ? "Done" : late ? "In progress" : t.priority === "High" ? "In progress" : "Not started", priority: t.priority,
      who: st ? st.initials : "EX", due: t.status === "Done" ? "Done" : late ? "Overdue · " + t.due.slice(11) : today ? "Due " + t.due.slice(11) : "Due " + t.due.slice(8, 10) + " Nov",
      late, client: t.relatedId + " · " + t.dept, day: today ? "Today" : "This week", mins: t.next, view: t.status === "Done" ? "Done" : today || late ? "Due tasks" : "All tasks", done: t.status === "Done" };
  });
}
export function pxToggleTask(id: string, done: boolean) { setTaskStatus(id, done); }

/* The five shell inbox items map onto live practice state. */
export function pxItemResolved(k: string) {
  const s = getState();
  if (k === "sync") return closeState(s).diff === 0;
  if (k === "po") return s.approvals.find(a => a.id === "APR-401")?.status !== "Pending";
  if (k === "visit") return s.waitlist.some(w => w.status === "Booked" && w.appointmentId && s.appointments.find(a => a.id === w.appointmentId)?.start === 855);
  if (k === "auto") return period(s).recallReview === 0;
  if (k === "task") return !!s.visits.find(v => v.id === "VIS-207")?.checklist.find(c => c.id === "c4")?.doneBy;
  return false;
}
export function pxItemOpen(k: string) {
  const m: Record<string, [string, string]> = { sync: ["Finance", "close"], po: ["Clinical Operations", "library"], visit: ["Diary", "waitlist"], auto: ["Growth & Retention", "recalls"], task: ["Clinical Operations", "exceptions"] };
  if (!m[k]) return false;
  go(m[k][0], m[k][1]);
  return true;
}

export const QUESTIONS = [
  "Where are we losing chair time?",
  "Show today's appointments that need attention",
  "Which SOPs still need sign-off?",
  "What changed in bookings this month?",
  "Why doesn't the daily close match?",
];

export function pxHome() {
  const s = getState(), p = period(s), c = capacity(s), cs = closeState(s);
  const open = s.approvals.filter(a => a.status === "Pending").length;
  return {
    subline: "Friday 27 November · " + c.count + " booked, " + (c.pct * 100).toFixed(1) + "% chair time · demo data",
    pill: open + " APPROVALS · " + (cs.diff ? eur(cs.diff) + " CLOSE GAP" : "CLOSE RECONCILED"),
    questions: QUESTIONS,
    p, c, cs,
  };
}

/* ---------- Helios answers (mocked, derived from shared state) ---------- */
type Answer = { tool: string; effect: string; text: string; cols?: string[]; rows?: string[][]; actions?: [string, number][]; nav?: boolean };
const OPEN: [RegExp, string, string, string][] = [
  [/waitlist/, "Diary", "waitlist", "Diary → Waitlist"], [/online booking/, "Diary", "online", "Diary → Online booking"], [/booking rules|rules/, "Diary", "rules", "Diary → Booking rules"],
  [/capacity/, "Dashboard", "capacity", "Dashboard → Capacity"], [/diary|calendar/, "Diary", "calendar", "Diary → Calendar"],
  [/daily close|close/, "Finance", "close", "Finance → Daily close"], [/payments/, "Finance", "payments", "Finance → Payments"], [/export/, "Finance", "export", "Finance → Accountant export"],
  [/exception/, "Clinical Operations", "exceptions", "Clinical Operations → Exceptions"], [/sop|library/, "Clinical Operations", "library", "Clinical Operations → SOP library"], [/visit board/, "Clinical Operations", "visits", "Clinical Operations → Visit board"],
  [/recall/, "Growth & Retention", "recalls", "Growth & Retention → Recalls"], [/acquisition|sources/, "Growth & Retention", "acquisition", "Growth & Retention → Acquisition"],
  [/enquir/, "Front Desk", "enquiries", "Front Desk → Enquiries"], [/check-?in/, "Front Desk", "checkin", "Front Desk → Check-in"], [/journey/, "Dashboard", "journey", "Dashboard → Patient journey"],
];
export function pxAnswer(q: string): Answer | null {
  const s = getState(), lo = q.toLowerCase().trim();
  if (/^open /.test(lo)) {
    const hit = OPEN.find(o => o[0].test(lo));
    if (hit) { go(hit[1], hit[2]); return { tool: "pulse_navigate", effect: "read", text: "Opened " + hit[3] + ". Same records as the answer above, so you can act on them there.", nav: true }; }
  }
  const p = period(s), cs = closeState(s);
  if (/chair time|losing|capacity|gap|no-?show|dna/.test(lo)) {
    const dnaMin = s.appointments.filter(a => a.status === "DNA" && a.date <= PERIOD.to).reduce((n, a) => n + a.minutes, 0);
    const canMin = s.appointments.filter(a => a.status === "Cancelled" && a.date <= PERIOD.to).reduce((n, a) => n + a.minutes, 0);
    const g = gaps(s).filter(x => x.start >= s.nowMin);
    return { tool: "practice_capacity", effect: "read",
      text: "Two places, " + PERIOD.label + ": " + p.dna + " did-not-attend appointments (" + pct(p.dna, p.attended + p.dna) + " of non-cancelled, " + dnaMin + " chair minutes) and " + p.cancelled + " advance cancellations (" + canMin + " minutes). Today " + capacity(s).booked + " of 720 minutes are booked; " + g.reduce((n, x) => n + x.end - x.start, 0) + " minutes are still open, including the 45 minutes released by APT-1127 at 14:15. A free surgery is not always bookable: Surgery 2 has no clinician 12:00–14:00. Demo data.",
      cols: ["Where", "Minutes", "Count", "Record"],
      rows: [["Did not attend", String(dnaMin), String(p.dna), "Dashboard → Capacity"], ["Advance cancellations", String(canMin), String(p.cancelled), "Diary"], ...g.map(x => ["Open today " + fmt(x.start) + " S" + x.surgeryId.slice(4), String(x.end - x.start), "1", x.start === 855 ? "APT-1127" : staffName(s, x.staffId)])],
      actions: [["Open Diary → Waitlist", 1], ["Open Dashboard → Capacity", 0]] };
  }
  if (/attention|today'?s appointments|today/.test(lo) && !/close/.test(lo)) {
    const list = attention(s);
    const vis = clinicalOps(s).open;
    return { tool: "practice_diary_today", effect: "read",
      text: "Friday 27 November, " + fmt(s.nowMin) + ": " + list.length + " appointments need a person now, and " + vis.length + " visit sign-off is outstanding from yesterday. Reception sees admin status only; clinical detail stays with the treating clinician.",
      cols: ["Time", "Patient", "Status", "Next step"],
      rows: [...list.map(a => [fmt(a.start) + " S" + a.surgeryId.slice(4), patientName(s, a.patientId), a.status, a.status === "Cancelled" ? "45 min released, waitlist match" : a.status === "Arrived" ? "Room readiness, then call in" : a.status === "Ready for checkout" ? "Checkout" : "Confirm arrival"]),
        ...vis.map(x => [x.v.date.slice(8) + " Nov", patientName(s, x.v.patientId), x.v.id, x.c.label + " · " + staffName(s, x.v.clinicianId)])],
      actions: [["Open Front Desk → Check-in", 1], ["Open Clinical Operations → Exceptions", 0]] };
  }
  if (/sop|sign-?off|acknowledg/.test(lo)) {
    const co = clinicalOps(s);
    return { tool: "practice_sop_status", effect: "read",
      text: co.open.length + " clinician sign-off outstanding, " + co.drafts.length + " draft version(s) waiting on the owner, and " + co.pendingAcks.length + " team acknowledgements pending. These are operational checklist steps only; the treating clinician decides clinical adequacy.",
      cols: ["Item", "Record", "Owner", "State"],
      rows: [...co.open.map(x => [x.c.label, x.v.id, staffName(s, x.v.clinicianId), "Outstanding"]),
        ...co.drafts.slice(0, 3).map(v => ["Publish " + v.sopId + " v" + v.version, v.id, "David O'Malley", "Draft"]),
        ...co.pendingAcks.slice(0, 4).map(a => ["Acknowledge " + a.sopVersionId.replace("SOPV-", "SOP-").replace(/-(\d\.\d)$/, " v$1"), a.id, staffName(s, a.staffId), "Pending"])],
      actions: [["Open Clinical Operations → Exceptions", 1], ["Open SOP library", 0]] };
  }
  if (/booking|bookings|enquir|convert/.test(lo)) {
    const src = sources(s);
    const live = s.enquiries.filter(e => e.status === "Booked" && !snapBooked(s, e)).length;
    return { tool: "practice_enquiries", effect: "read",
      text: PERIOD.label + ": " + p.enquiries + " enquiries, " + p.converted + " converted to a confirmed booking (" + pct(p.converted, p.enquiries) + "). " + p.due + " appointments were due: " + p.attended + " attended, " + p.cancelled + " cancelled, " + p.dna + " did not attend. Direct phone converts lowest. " + (live ? live + " enquiry booked today, counted in today's movement, not the period." : "Niamh Murphy's web enquiry (ENQ-064) from last night is still open."),
      cols: ["Source", "Enquiries", "Booked", "Conversion"],
      rows: src.map(x => [x.source, String(x.enq), String(x.booked), pct(x.booked, x.enq)]),
      actions: [["Open Front Desk → Enquiries", 1], ["Open Dashboard → Patient journey", 0]] };
  }
  if (/close|reconcil|cash|discrepan|match/.test(lo)) {
    return { tool: "practice_daily_close", effect: "read",
      text: cs.diff ? cs.c.id + " (receipts to " + cs.c.cutoff + "): terminal, payment-link and cash drawer total " + eur(cs.observed) + "; the ledger records " + eur(cs.ledger) + ". The " + eur(cs.diff) + " gap is in the cash drawer: CASH-050, " + eur(5000) + " handed in at 10:15 against a balance, was not keyed. Sophie Ryan owns the fix; recording it once closes the gap. This batch is separate from later bookings and checkouts."
        : cs.c.id + " is reconciled: " + eur(cs.ledger) + " in the ledger matches " + eur(cs.observed) + " observed. Later receipts today run in the next ledger, not the closed batch.",
      cols: ["Source", "Observed", "Ledger", "Difference"],
      rows: [["Card terminal (POS)", eur(cs.c.observed[0].cents), eur(s.payments.filter(x => x.batch === cs.c.id && x.method === "POS").reduce((n, x) => n + x.amountCents, 0)), "€0"],
        ["Payment link (simulated)", eur(cs.c.observed[1].cents), eur(s.payments.filter(x => x.batch === cs.c.id && x.method === "Payment link").reduce((n, x) => n + x.amountCents, 0)), "€0"],
        ["Cash drawer", eur(cs.c.observed[2].cents), eur(s.payments.filter(x => x.batch === cs.c.id && x.method === "Cash").reduce((n, x) => n + x.amountCents, 0)), eur(cs.diff)]],
      actions: [["Open Finance → Daily close", 1], ["Open Finance → Payments", 0]] };
  }
  if (/revenue|collect|balance|finance|money/.test(lo)) {
    const b = balances(s), tr = todayReceipts(s);
    return { tool: "practice_finance", effect: "read",
      text: "Posted treatment revenue " + eur(p.revenue) + " and cash collections " + eur(p.cash) + " for " + PERIOD.label + ". Open treatment plans (" + eur(p.openPlanCents) + ") are proposals, not revenue. Outstanding balances today " + eur(b.reduce((n, x) => n + x.owed, 0)) + "; today's running receipts " + eur(tr.total) + ", of which " + eur(tr.deposits) + " are advance deposits.",
      actions: [["Open Finance → Payments", 1]] };
  }
  if (/recall|retention|aoife/.test(lo)) {
    return { tool: "practice_recalls", effect: "read", text: p.recallDue + " recalls due, " + p.recallReview + " need review before any contact. Aoife Kelly (PAT-1091) is in the review queue. Dates are clinician-set; the Recall Agent only drafts neutral reminders.", actions: [["Open Growth & Retention → Recalls", 1]] };
  }
  if (/who|diary|tomorrow|week/.test(lo)) {
    const t = dayApts(s, s.nowDate).filter(a => a.status !== "Cancelled");
    return { tool: "practice_diary", effect: "read", text: t.length + " appointments today across Surgery 1 and Surgery 2.", cols: ["Time", "Type", "Clinician", "Status"], rows: t.slice(0, 8).map(a => [fmt(a.start), typeName(s, a.typeId), staffName(s, a.staffId), a.status]), actions: [["Open Diary", 1]] };
  }
  return null;
}
export { pct };

/* Activity page streams, built from structured events. Demo time is mapped onto the wall clock
   so "12 min ago" reads against the 10:40 snapshot. */
export function pxFeeds() {
  const s = getState();
  const demoNow = Date.parse(s.nowDate + "T" + fmt(s.nowMin) + ":00");
  const wall = Date.now();
  const SRC: Record<string, string> = { booking: "Diary", financial: "Finance", sop: "Pulse", staff: "Pulse", agent: "Agent", integration: "Coincidental (demo snapshot)", communication: "Front desk" };
  const feeds: Record<string, unknown[]> = { data: [], people: [], ai: [] };
  [...s.activity].reverse().forEach((e, i) => {
    const stream = e.actorKind === "agent" ? "ai" : e.actorKind === "system" ? "data" : "people";
    const list = feeds[stream];
    if (list.length >= 14) return;
    const at = wall - Math.max(0, demoNow - Date.parse(e.at + ":00"));
    list.push({ id: "px" + i + e.id, stream, title: e.text.length > 64 ? e.text.slice(0, 62) + "…" : e.text, note: e.text, actor: e.actor, rel: e.objectId,
      src: SRC[e.cat] || "Pulse", status: /awaiting|needs|flagged|detected|found/i.test(e.text) && e.actorKind === "agent" ? "awaiting" : "completed", progress: 100, at, fresh: false,
      open: () => go(e.page, e.section) });
  });
  return feeds;
}

/* "My work" queue on Home: the same tasks as Work, shaped for the shell widget. */
export function pxQueueTasks() {
  const s = getState();
  const me = { owner: "STF-DO", associate: "STF-EB", hygienist: "STF-SW", manager: "STF-SR", reception: "STF-CB", nurse: "STF-MO", accountant: "" }[s.role];
  const now = s.nowDate + "T" + fmt(s.nowMin);
  return s.tasks.filter(t => t.status === "Open" || t.due.slice(0, 10) === s.nowDate).map(t => {
    const late = t.status === "Open" && t.due < now;
    const q = [t.ownerId === me ? "mine" : "team"];
    if (late) q.push("overdue");
    if (t.due.slice(0, 10) > s.nowDate) q.push("upcoming");
    if (t.ownerId === "STF-DO" || t.ownerId === "STF-SR") q.push("mine");
    const st = s.staff.find(x => x.id === t.ownerId);
    return { id: t.id, px: true, done: t.status === "Done", title: t.title, due: t.due.slice(0, 10) === s.nowDate ? t.due.slice(11) : t.due.slice(8, 10) + " Nov", who: st ? st.initials : "—",
      queue: q, subject: t.relatedId, priority: t.priority === "High" ? "high" : t.priority === "Low" ? "low" : "normal", late, go: () => go(t.page, t.section) };
  });
}

/* Live text for the five shell inbox items. */
export function pxItemPatch(k: string): Record<string, string> {
  const s = getState(), p = period(s), cs = closeState(s);
  if (k === "auto") return { title: p.recallReview + " of " + p.recallDue + " recalls need review before any reminder" };
  if (k === "sync") return cs.diff ? { title: "Daily close " + cs.c.id + " is " + eur(cs.diff) + " out" } : { title: "Daily close " + cs.c.id + " reconciled" };
  return {};
}

export function pxActStats() {
  const s = getState();
  const staff = new Set(s.activity.filter(e => e.actorKind === "staff").map(e => e.actor));
  return {
    total: s.activity.length, staff: staff.size, agent: s.activity.filter(e => e.actorKind === "agent").length,
    agentToday: s.activity.filter(e => e.actorKind === "agent" && e.at.startsWith(s.nowDate)).length + s.runs.filter(r => r.at.startsWith(s.nowDate)).length,
    attention: s.approvals.filter(a => a.status === "Pending").length + clinicalOps(s).open.length + (closeState(s).diff ? 1 : 0),
    approvals: s.approvals.filter(a => a.status === "Pending").length,
  };
}
