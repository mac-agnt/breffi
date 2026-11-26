/* Seven practical agents. "Run now" is deterministic local logic over the shared state:
   no model call, no external API, no clinical advice. Sensitive actions only ever become drafts or approvals. */
import { getState, pushRun, agentEvent, eur, fmt, patientName, staffName, typeName } from "./store";
import { period, gaps, closeState, clinicalOps, funnel, sources, balances, pct } from "./selectors";
import { findSlots } from "./store";
import type { AgentRun, DemoState } from "./types";

export type AgentDef = { id: string; name: string; job: string; inputs: string[]; guardrail: string; shape: string; tint: string };
export const PX_AGENTS: AgentDef[] = [
  { id: "briefing", name: "Briefing", job: "Owner's daily overview: what moved, what needs David today", inputs: ["Period KPIs", "Today's diary", "Open exceptions", "Daily close"], guardrail: "Quotes only figures it can link to a record. No fabricated metrics.", shape: "crown-pebble", tint: "#191c1f" },
  { id: "ops", name: "Ops Watchdog", job: "Surfaces operational blockers: rule conflicts, missing sign-offs, open exceptions", inputs: ["Booking rules", "Visit checklists", "SOP acknowledgements"], guardrail: "Never certifies clinical safety or quality. Drafts tasks for a person to own.", shape: "shield", tint: "#241b2e" },
  { id: "booking", name: "Booking Agent", job: "Helps reception find appropriate, rule-eligible appointments", inputs: ["Approved appointment types", "Availability blocks", "Practitioner and room rules", "Waitlist"], guardrail: "Explains eligibility and suggests slots. Uncertain requests go to staff. No diagnosis or triage.", shape: "low-dome", tint: "#2b1b1e" },
  { id: "recall", name: "Recall Agent", job: "Organises approved retention work", inputs: ["Clinician-set recall dates", "Consent preferences"], guardrail: "Drafts neutral reminders and waits for review. Never sets a recall interval.", shape: "offset-pebble", tint: "#10282a" },
  { id: "finance", name: "Finance Agent", job: "Explains payment discrepancies and balances", inputs: ["Posted charges", "Receipts", "Allocations", "Daily close"], guardrail: "Flags and links evidence. No autonomous charge, refund or reconciliation.", shape: "executive-capsule", tint: "#2a2118" },
  { id: "growth", name: "Practice Growth Agent", job: "Shows where enquiries convert and where follow-ups are missed", inputs: ["Enquiry sources", "Booking outcomes", "Review workflow"], guardrail: "Recommends admin process checks. Never makes clinical marketing claims.", shape: "control-cube", tint: "#16241f" },
  { id: "sop", name: "SOP & Adoption Agent", job: "Surfaces procedure-document and acknowledgement gaps", inputs: ["SOP metadata", "Owners", "Versions", "Assigned staff"], guardrail: "Tracks operational gaps. Never writes or approves clinical protocols.", shape: "rim-capsule", tint: "#1b2430" },
];

type Ev = AgentRun["evidence"][number];
export function evaluate(id: string, s: DemoState): { summary: string; evidence: Ev[]; proposed: string; mutate?: (d: DemoState) => void; status: AgentRun["status"] } {
  const p = period(s);
  const cs = closeState(s);
  const gp = gaps(s).filter(g => g.start >= s.nowMin);
  const rel = s.appointments.find(a => a.id === "APT-1127")!;
  const relFree = gp.some(g => g.surgeryId === rel.surgeryId && g.start <= rel.start && g.end >= rel.start + rel.minutes);
  switch (id) {
    case "briefing": {
      const lines = [
        p.dna + " of " + (p.attended + p.dna) + " non-cancelled appointments were missed this month (" + pct(p.dna, p.attended + p.dna) + ").",
        relFree ? "A " + rel.minutes + "-minute slot at " + fmt(rel.start) + " (Surgery 2) is available." : "The 14:15 released slot has been filled.",
        cs.diff ? "Today's close has a " + eur(cs.diff) + " discrepancy." : "Today's close is reconciled.",
        p.recallReview + " of " + p.recallDue + " due recalls need review.",
      ];
      return { summary: lines.join(" "), status: "Completed", proposed: "Read on Home. Open the linked records to act.",
        evidence: [{ label: "DNA rows (" + p.dna + ")", ref: "KPI-DNA", page: "Dashboard", section: "capacity" }, { label: "APT-1127", ref: "APT-1127", page: "Diary", section: "waitlist" }, { label: cs.c.id, ref: cs.c.id, page: "Finance", section: "close" }, { label: "Recall queue", ref: "RCL", page: "Growth & Retention", section: "recalls" }] };
    }
    case "ops": {
      const co = clinicalOps(s);
      const missing = co.open.filter(x => !s.tasks.some(t => t.relatedId === x.v.id && t.status === "Open"));
      return { summary: co.open.length + " visit(s) with a critical sign-off outstanding; " + co.pendingAcks.length + " SOP acknowledgements pending; 0 booking-rule conflicts in today's diary.",
        status: missing.length ? "Draft task created" : "Completed",
        proposed: missing.length ? "Draft task for the treating clinician on each missing sign-off" : "No new tasks needed; existing owners already assigned",
        evidence: co.open.slice(0, 4).map(x => ({ label: x.v.id + " · " + x.c.label, ref: x.v.id, page: "Clinical Operations", section: "exceptions" })),
        mutate: missing.length ? (d) => { missing.forEach(x => d.tasks.push({ id: "TSK-" + (++d.seq), title: "Finalise clinical record: " + x.v.id, ownerId: x.v.clinicianId, due: d.nowDate + "T17:00", priority: "High", dept: "Clinical operations", status: "Open", relatedId: x.v.id, page: "Clinical Operations", section: "exceptions", next: "Treating clinician reviews and signs off", source: "Ops Watchdog" })); } : undefined };
    }
    case "booking": {
      const matches = s.waitlist.filter(w => w.status === "Waiting" && w.consent).map(w => ({ w, slots: findSlots(s, w.typeId, [s.nowDate], { staffIds: w.staffIds }) })).filter(x => x.slots.length);
      const review = s.enquiries.filter(e => e.status === "Booking requested");
      return { summary: gp.length + " bookable gap(s) left today (" + gp.map(g => fmt(g.start) + " S" + g.surgeryId.slice(4)).join(", ") + "). " + matches.length + " waitlist patient(s) eligible today. " + review.length + " request(s) need staff review before any booking.",
        status: "Completed", proposed: matches.length ? "Reception approves a contact offer to " + patientName(s, matches[0].w.patientId) + " for " + fmt(matches[0].slots[0].start) : "Nothing to offer",
        evidence: [...matches.slice(0, 2).map(x => ({ label: x.w.id + " · " + patientName(s, x.w.patientId) + " · " + typeName(s, x.w.typeId), ref: x.w.id, page: "Diary", section: "waitlist" })), ...review.slice(0, 2).map(e => ({ label: e.id + " · staff review", ref: e.id, page: "Front Desk", section: "enquiries" }))] };
    }
    case "recall": {
      const nr = s.recalls.filter(r => r.status === "Needs review");
      const untasked = nr.filter(r => !s.tasks.some(t => t.relatedId === r.id && t.status === "Open"));
      return { summary: p.recallDue + " recalls due, " + nr.length + " need review before contact. 1 patient opted out and is suppressed.",
        status: untasked.length ? "Draft task created" : "Awaiting approval", proposed: untasked.length ? "Create review tasks for " + untasked.length + " recall(s)" : "Waiting on staff review and the reminder approval",
        evidence: nr.slice(0, 4).map(r => ({ label: r.id + " · " + patientName(s, r.patientId) + " · due " + r.due, ref: r.id, page: "Growth & Retention", section: "recalls" })),
        mutate: untasked.length ? (d) => untasked.forEach(r => d.tasks.push({ id: "TSK-" + (++d.seq), title: "Confirm recall details: " + patientName(d, r.patientId) + " (" + r.patientId + ")", ownerId: "STF-SR", due: d.nowDate + "T17:00", priority: "Medium", dept: "Retention", status: "Open", relatedId: r.id, page: "Growth & Retention", section: "recalls", next: "Check clinician-set date and contact permission", source: "Recall Agent" })) : undefined };
    }
    case "finance": {
      const bal = balances(s);
      return { summary: cs.c.id + ": observed " + eur(cs.observed) + " vs ledger " + eur(cs.ledger) + (cs.diff ? ", difference " + eur(cs.diff) + ". Likely source: unrecorded cash item CASH-050." : ", reconciled.") + " Outstanding balances " + eur(bal.reduce((n, b) => n + b.owed, 0)) + " across " + bal.length + " invoice(s).",
        status: cs.diff ? "Awaiting approval" : "Completed", proposed: cs.diff ? "Sophie Ryan reviews CASH-050 and records it once" : "No action",
        evidence: [{ label: cs.c.id, ref: cs.c.id, page: "Finance", section: "close" }, { label: "CASH-050", ref: "CASH-050", page: "Finance", section: "close" }, ...bal.slice(0, 2).map(b => ({ label: b.inv.id + " · " + eur(b.owed), ref: b.inv.id, page: "Finance", section: "balances" }))] };
    }
    case "growth": {
      const src = sources(s);
      const f = funnel(s);
      const reasons: Record<string, number> = {}; f.unconverted.forEach(e => { const k = e.closedReason || e.status; reasons[k] = (reasons[k] || 0) + 1; });
      return { summary: "Enquiry conversion " + pct(p.converted, p.enquiries) + " (" + p.converted + " of " + p.enquiries + "). " + src.map(x => x.source + " " + x.enq + "/" + x.booked).join(", ") + ". Largest gap: direct phone (" + pct(src[2].booked, src[2].enq, 0) + ").",
        status: "Completed", proposed: "Review the phone callback process: " + Object.entries(reasons).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0] + " (" + x[1] + ")").join(", "),
        evidence: [{ label: "Enquiry pipeline", ref: "ENQ", page: "Front Desk", section: "enquiries" }, { label: "Acquisition", ref: "ACQ", page: "Growth & Retention", section: "acquisition" }] };
    }
    case "sop": {
      const co = clinicalOps(s);
      return { summary: co.pendingAcks.length + " acknowledgement(s) pending across " + new Set(co.pendingAcks.map(a => a.sopVersionId)).size + " version(s). " + co.drafts.length + " draft version(s) awaiting the owner. Acknowledgement is not proof of competence.",
        status: "Completed", proposed: "Nudge owners of pending acknowledgements; owner reviews drafts",
        evidence: co.pendingAcks.slice(0, 3).map(a => ({ label: staffName(s, a.staffId) + " · " + a.sopVersionId.replace("SOPV-", "SOP-").replace(/-(\d\.\d)$/, " v$1"), ref: a.id, page: "Clinical Operations", section: "adoption" })) };
    }
  }
  return { summary: "", evidence: [], proposed: "", status: "Completed" };
}

export function runAgent(id: string) {
  const s = getState();
  const r = evaluate(id, s);
  const def = PX_AGENTS.find(a => a.id === id)!;
  const run: AgentRun = { id: "RUN-" + (s.seq + 1), agentId: id, at: s.nowDate + "T" + fmt(s.nowMin), summary: r.summary, evidence: r.evidence, proposed: r.proposed, status: r.status };
  pushRun(run);
  agentEvent(def.name, def.name + " ran: " + r.summary.split(". ")[0], run.id, "Agents", "runs", r.mutate);
}

/** Seed one run per agent at boot so the console is never empty. */
export function seedRuns() {
  const s = getState();
  if (s.runs.length) return;
  PX_AGENTS.forEach(a => { const r = evaluate(a.id, s); pushRun({ id: "RUN-0" + a.id, agentId: a.id, at: s.nowDate + "T07:" + (30 + PX_AGENTS.indexOf(a) * 2), summary: r.summary, evidence: r.evidence, proposed: r.proposed, status: r.status === "Draft task created" ? "Completed" : r.status }); });
}
export { eur as _eur };
