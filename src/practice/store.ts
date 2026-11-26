/* Shared frontend state for the practice demo. One store, every page reads it, every action
   writes an Activity event. Nothing leaves the browser: bookings, messages and payments are simulated. */
import { useSyncExternalStore } from "react";
import { buildSeed, fmt, addDays, TODAY, SOP_FOR_TYPE } from "./seed";
import type { ActCat, Appointment, DemoState, PayMethod, RoleKey, Task } from "./types";

const KEY = "px-demo-state-v5";
let state: DemoState = load();
const listeners = new Set<() => void>();

function load(): DemoState {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as DemoState;
  } catch { /* storage blocked: fall back to seed */ }
  return buildSeed();
}
function save() { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ } }

export function getState() { return state; }
export function subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; }
function emit() { save(); listeners.forEach(f => f()); }
export function usePx(): DemoState { return useSyncExternalStore(subscribe, getState); }

/** Mutate a deep copy, then publish it. */
function update(fn: (d: DemoState) => void) {
  const d = structuredClone(state);
  fn(d);
  state = d;
  emit();
}

export function resetDemo() { state = buildSeed(); try { sessionStorage.removeItem(KEY); } catch { /* ignore */ } emit(); }

/* ---------- navigation bridge (PulseLogic registers itself) ---------- */
let navFn: ((page: string, section?: string) => void) | null = null;
export function registerNav(fn: (page: string, section?: string) => void) { navFn = fn; }
export function go(page: string, section?: string) { if (navFn) navFn(page, section); }

/* ---------- focus: which record a page should open on arrival ---------- */
let focusId: string | null = null;
export function focus(id: string | null) { focusId = id; emit(); }
export function takeFocus(): string | null { return focusId; }

/* ---------- roles (simulated previews, not security enforcement) ---------- */
export const ROLE_LABEL: Record<RoleKey, string> = {
  owner: "Owner (David O'Malley)", associate: "Associate dentist (Dr. Emma Byrne)", hygienist: "Hygienist (Sarah Walsh)",
  manager: "Practice manager (Sophie Ryan)", reception: "Reception (Chloe Brennan)", nurse: "Dental nurse (Megan O'Connor)", accountant: "Accountant (external)",
};
export const ROLE_STAFF: Record<RoleKey, string> = { owner: "STF-DO", associate: "STF-EB", hygienist: "STF-SW", manager: "STF-SR", reception: "STF-CB", nurse: "STF-MO", accountant: "EXT-ACC" };
type Perm = "clinical.signoff" | "clinical.view" | "sop.publish" | "sop.edit" | "booking" | "finance.reconcile" | "finance.view" | "plan.edit" | "comm.approve" | "refund" | "business.view" | "settings";
const PERMS: Record<Perm, RoleKey[]> = {
  "clinical.signoff": ["owner", "associate", "hygienist"],
  "clinical.view": ["owner", "associate", "hygienist"],
  "sop.publish": ["owner"],
  "sop.edit": ["owner", "manager"],
  booking: ["owner", "manager", "reception", "associate", "hygienist"],
  "finance.reconcile": ["owner", "manager"],
  "finance.view": ["owner", "manager", "accountant", "reception"],
  "plan.edit": ["owner", "associate"],
  "comm.approve": ["owner", "manager", "reception"],
  refund: ["owner", "manager"],
  "business.view": ["owner", "manager"],
  settings: ["owner", "manager"],
};
export function can(p: Perm, role: RoleKey = state.role) { return PERMS[p].includes(role); }
export function setRole(role: RoleKey) { update(d => { d.role = role; log(d, "Role preview", "system", "staff", "Role preview switched to " + ROLE_LABEL[role] + " (simulated)", "SETTINGS", "Settings"); }); }
function actorName(d: DemoState) { const id = ROLE_STAFF[d.role]; return id === "EXT-ACC" ? "Accountant (external)" : d.staff.find(s => s.id === id)!.name; }
function actorId(d: DemoState) { return ROLE_STAFF[d.role]; }

/* ---------- helpers ---------- */
export const eur = (cents: number, dp = false) => (cents < 0 ? "−" : "") + "€" + (Math.abs(cents) / 100).toLocaleString("en-IE", { minimumFractionDigits: dp ? 2 : 0, maximumFractionDigits: dp ? 2 : 0 });
export { fmt, addDays, TODAY };
function stamp(d: DemoState) { return d.nowDate + "T" + fmt(d.nowMin); }
function nid(d: DemoState, prefix: string) { d.seq += 1; return prefix + "-" + d.seq; }
function log(d: DemoState, actor: string, kind: "staff" | "agent" | "system", cat: ActCat, text: string, objectId: string, page: string, section?: string) {
  d.activity.push({ id: nid(d, "ACT"), at: stamp(d), actor, actorKind: kind, cat, text, objectId, page, section });
}
function closeTask(d: DemoState, id: string) { const t = d.tasks.find(x => x.id === id); if (t && t.status === "Open") t.status = "Done"; }
function addTask(d: DemoState, t: Omit<Task, "id" | "status">) { const id = nid(d, "TSK"); d.tasks.push({ ...t, id, status: "Open" }); return id; }
export type Result = { ok: boolean; message: string; alternatives?: { date: string; start: number; surgeryId: string; staffId: string }[] };
const ok = (message: string): Result => ({ ok: true, message });
const fail = (message: string, alternatives?: Result["alternatives"]): Result => ({ ok: false, message, alternatives });

export function patientName(d: DemoState, id: string) { return d.patients.find(p => p.id === id)?.name || id; }
export function staffName(d: DemoState, id: string) { return d.staff.find(s => s.id === id)?.name || (id === "EXT-ACC" ? "Accountant (external)" : id); }
export function typeName(d: DemoState, id: string) { return d.types.find(t => t.id === id)?.name || id; }

/* ---------- booking rules engine ---------- */
export function isWeekday(date: string) { const wd = new Date(date + "T12:00:00Z").getUTCDay(); return wd >= 1 && wd <= 5; }
export function validateSlot(d: DemoState, q: { typeId: string; staffId: string; surgeryId: string; date: string; start: number; minutes?: number; ignore?: string; patientFacing?: boolean }): string[] {
  const t = d.types.find(x => x.id === q.typeId);
  const reasons: string[] = [];
  if (!t) return ["Unknown appointment type"];
  if (!t.active) reasons.push(t.name + " is switched off in Booking rules");
  if (q.patientFacing && !t.selfBook) reasons.push(t.name + " is not approved for online self-booking; it goes to staff review");
  const mins = q.minutes || t.minutes;
  const end = q.start + mins;
  if (!isWeekday(q.date)) reasons.push("The practice is closed that day");
  if (!t.staff.includes(q.staffId)) reasons.push(staffName(d, q.staffId) + " is not authorised for " + t.name);
  if (!t.rooms.includes(q.surgeryId)) reasons.push(t.name + " is not permitted in " + q.surgeryId.replace("SUR-", "Surgery "));
  const blk = d.blocks.find(b => b.surgeryId === q.surgeryId && b.staffId === q.staffId && b.start <= q.start && b.end >= end);
  if (!blk) reasons.push("No rostered " + staffName(d, q.staffId) + " block covers " + fmt(q.start) + "–" + fmt(end) + " in " + q.surgeryId.replace("SUR-", "Surgery "));
  else if (!t.blocks.includes(blk.kind)) reasons.push(t.name + " is only bookable in " + t.blocks.join(" or ") + " blocks; this is a " + blk.kind + " block");
  const nb = d.nonBookable.find(n => n.surgeryId === q.surgeryId && n.start < end && n.end > q.start);
  if (nb) reasons.push(nb.label);
  const lead = (new Date(q.date + "T00:00:00Z").getTime() + q.start * 60000 - (new Date(d.nowDate + "T00:00:00Z").getTime() + d.nowMin * 60000)) / 3600000;
  if (lead < 0) reasons.push("That time has already passed");
  else if (lead < t.leadHours) reasons.push(t.name + " needs " + (t.leadHours < 1 ? Math.round(t.leadHours * 60) + " min" : t.leadHours + "h") + " notice");
  const clash = d.appointments.find(a => a.id !== q.ignore && a.date === q.date && a.status !== "Cancelled" && (a.surgeryId === q.surgeryId || a.staffId === q.staffId) && a.start < end + t.bufferMin && a.start + a.minutes + t.bufferMin > q.start);
  if (clash) reasons.push((clash.surgeryId === q.surgeryId ? "Surgery" : "Clinician") + " already booked " + fmt(clash.start) + "–" + fmt(clash.start + clash.minutes) + " (" + clash.id + ")");
  return reasons;
}
export function findSlots(d: DemoState, typeId: string, dates: string[], opts?: { patientFacing?: boolean; staffIds?: string[]; minutes?: number; ignore?: string }) {
  const t = d.types.find(x => x.id === typeId);
  const out: { date: string; start: number; surgeryId: string; staffId: string }[] = [];
  if (!t) return out;
  for (const date of dates) for (const b of d.blocks) {
    if (opts?.staffIds && !opts.staffIds.includes(b.staffId)) continue;
    for (let m = b.start; m + (opts?.minutes || t.minutes) <= b.end; m += 15) {
      if (validateSlot(d, { typeId, staffId: b.staffId, surgeryId: b.surgeryId, date, start: m, minutes: opts?.minutes, patientFacing: opts?.patientFacing, ignore: opts?.ignore }).length === 0)
        out.push({ date, start: m, surgeryId: b.surgeryId, staffId: b.staffId });
    }
  }
  return out;
}
export function nextDays(from: string, n: number) { const out: string[] = []; let x = from; while (out.length < n) { if (isWeekday(x)) out.push(x); x = addDays(x, 1); } return out; }

/* ---------- Front desk: enquiries ---------- */
export function createEnquiry(input: { name: string; source: string; typeId: string; note: string; patientId?: string | null }) {
  let id = "";
  update(d => {
    const n = d.enquiries.length + 1;
    id = "ENQ-" + String(n).padStart(3, "0");
    const existing = input.patientId ? d.patients.find(p => p.id === input.patientId) : d.patients.find(p => p.name.toLowerCase() === input.name.trim().toLowerCase());
    d.enquiries.push({ id, name: input.name.trim(), patientId: existing ? existing.id : null, source: input.source, receivedAt: stamp(d), ownerId: actorId(d) === "EXT-ACC" ? "STF-CB" : actorId(d), status: "New", typeId: input.typeId, note: input.note });
    log(d, actorName(d), "staff", "booking", actorName(d).split(" ")[0] + " created enquiry " + id + (existing ? " (linked to " + existing.id + ")" : ""), id, "Front Desk", "enquiries");
  });
  return id;
}
export function setEnquiryStatus(id: string, status: DemoState["enquiries"][number]["status"], reason?: string) {
  update(d => {
    const e = d.enquiries.find(x => x.id === id)!; e.status = status; if (reason) e.closedReason = reason;
    if (status === "Contacted" || status === "Closed") { const t = d.tasks.find(x => x.relatedId === id && x.status === "Open" && x.title.startsWith("Log")); if (t && status === "Closed") t.status = "Done"; }
    log(d, actorName(d), "staff", "booking", "Enquiry " + id + " moved to " + status + (reason ? " (" + reason + ")" : ""), id, "Front Desk", "enquiries");
  });
}
export function updateEnquiry(id: string, patch: { note?: string; ownerId?: string; callbackDue?: string; source?: string }) {
  update(d => { const e = d.enquiries.find(x => x.id === id)!; Object.assign(e, patch);
    log(d, actorName(d), "staff", "booking", "Enquiry " + id + " updated" + (patch.ownerId ? ", callback assigned to " + staffName(d, patch.ownerId) : ""), id, "Front Desk", "enquiries"); });
}
export function linkEnquiryPatient(id: string, patientId: string) {
  update(d => { const e = d.enquiries.find(x => x.id === id)!; e.patientId = patientId; log(d, actorName(d), "staff", "booking", "Enquiry " + id + " linked to existing patient " + patientId, id, "Front Desk", "enquiries"); });
}

/* ---------- Diary: booking, deposits, changes ---------- */
export function book(q: { typeId: string; staffId: string; surgeryId: string; date: string; start: number; patientId?: string; enquiryId?: string; source: Appointment["source"]; takeDeposit?: boolean; patientFacing?: boolean; newPatientName?: string; minutes?: number; waitlistId?: string }): Result & { id?: string } {
  const reasons = validateSlot(state, q);
  if (reasons.length) {
    const alts = findSlots(state, q.typeId, nextDays(q.date, 3), { patientFacing: q.patientFacing, minutes: q.minutes }).slice(0, 4);
    return { ...fail(reasons.join(". ")), alternatives: alts };
  }
  let id = "";
  update(d => {
    const t = d.types.find(x => x.id === q.typeId)!;
    let pid = q.patientId;
    const enq = q.enquiryId ? d.enquiries.find(e => e.id === q.enquiryId) : undefined;
    if (!pid && enq) {
      if (enq.patientId) pid = enq.patientId;
      else { pid = "PAT-" + (1300 + d.patients.length); d.patients.push({ id: pid, name: enq.name, phone: "08* *** ****", email: enq.name.toLowerCase().replace(/[^a-z]+/g, ".") + "@patient.example", consentSms: true, consentEmail: true, optedOut: false, source: enq.source, sample: true, notesPlaceholder: "Clinical notes are held in the practice management system (role-restricted placeholder)" }); enq.patientId = pid; }
    }
    if (!pid && q.newPatientName) { pid = "PAT-" + (1300 + d.patients.length); d.patients.push({ id: pid, name: q.newPatientName, phone: "08* *** ****", email: "new@patient.example", consentSms: true, consentEmail: true, optedOut: false, source: "Online booking", sample: true, notesPlaceholder: "Clinical notes are held in the practice management system (role-restricted placeholder)" }); }
    id = "APT-" + (700 + d.seq++);
    const appt: Appointment = { id, patientId: pid!, typeId: q.typeId, staffId: q.staffId, surgeryId: q.surgeryId, date: q.date, start: q.start, minutes: q.minutes || t.minutes, status: "Confirmed", source: q.source, enquiryId: q.enquiryId, createdAt: stamp(d) };
    d.appointments.push(appt);
    if (enq) { enq.status = "Booked"; enq.appointmentId = id; closeTask(d, "TSK-309"); }
    const who = q.source === "online" ? "Online booking (patient preview)" : actorName(d);
    log(d, who, q.source === "online" ? "system" : "staff", "booking", "Booked " + id + ": " + t.name + ", " + patientName(d, pid!) + ", " + q.date.slice(8) + " Nov " + fmt(q.start) + ", " + q.surgeryId.replace("SUR-", "Surgery ") + " with " + staffName(d, q.staffId), id, "Diary", "calendar");
    if (q.takeDeposit && t.depositCents > 0) {
      const pay = nid(d, "PAY");
      d.payments.push({ id: pay, patientId: pid!, date: d.nowDate, time: fmt(d.nowMin), amountCents: t.depositCents, method: "Payment link", kind: "Deposit", appointmentId: id, allocatedCents: 0, batch: "RUNNING-" + d.nowDate, status: "Received", note: "Simulated deposit, no card data stored" });
      appt.depositPaymentId = pay;
      log(d, "Payment link (simulated)", "system", "financial", "Deposit " + eur(t.depositCents) + " received for " + id + " (advance payment, not revenue)", pay, "Finance", "payments");
    }
  });
  return { ok: true, message: "Booked " + id, id };
}

export function cancelAppointment(id: string, reason: string) {
  update(d => {
    const a = d.appointments.find(x => x.id === id)!; a.status = "Cancelled"; a.cancelledAt = stamp(d); a.note = reason;
    log(d, actorName(d), "staff", "booking", "Cancelled " + id + " (" + reason + "); " + a.minutes + " min released in " + a.surgeryId.replace("SUR-", "Surgery "), id, "Diary", "calendar");
    if (a.date === d.nowDate) {
      const matches = d.waitlist.filter(w => w.status === "Waiting" && w.consent && findSlots(d, w.typeId, [a.date], { staffIds: w.staffIds }).some(s => s.start === a.start && s.surgeryId === a.surgeryId)).length;
      log(d, "Booking Agent", "agent", "agent", "Booking Agent flagged the released slot " + fmt(a.start) + " (" + matches + " eligible waitlist match" + (matches === 1 ? "" : "es") + ")", id, "Diary", "waitlist");
    }
  });
}
export function reschedule(id: string, to: { date: string; start: number; surgeryId: string; staffId: string }): Result {
  const a = state.appointments.find(x => x.id === id)!;
  const reasons = validateSlot(state, { typeId: a.typeId, staffId: to.staffId, surgeryId: to.surgeryId, date: to.date, start: to.start, minutes: a.minutes, ignore: id });
  if (reasons.length) return fail(reasons.join(". "), findSlots(state, a.typeId, nextDays(to.date, 2), { ignore: id, minutes: a.minutes }).slice(0, 4));
  update(d => { const x = d.appointments.find(y => y.id === id)!; const from = fmt(x.start) + " " + x.surgeryId.replace("SUR-", "S"); Object.assign(x, to);
    log(d, actorName(d), "staff", "booking", "Rescheduled " + id + " from " + from + " to " + to.date.slice(8) + " Nov " + fmt(to.start) + " " + to.surgeryId.replace("SUR-", "S"), id, "Diary", "calendar"); });
  return ok("Moved");
}
export function setApptStatus(id: string, status: Appointment["status"]): Result {
  const a = state.appointments.find(x => x.id === id)!;
  if (status === "DNA") {
    const started = a.date < state.nowDate || (a.date === state.nowDate && a.start <= state.nowMin);
    if (!started) return fail("Did not attend can only be recorded after the scheduled start (" + fmt(a.start) + ")");
  }
  update(d => {
    const x = d.appointments.find(y => y.id === id)!; x.status = status;
    if ((status === "Arrived" || status === "In surgery") && !x.visitId) {
      const vid = nid(d, "VIS");
      const ver = x.typeId.startsWith("hyg") ? "SOPV-003-1.2" : (d.sopVersions.find(v => v.status === "Published" && v.sopId === sopForType(x.typeId))?.id || "SOPV-001-1.0");
      d.visits.push({ id: vid, appointmentId: x.id, patientId: x.patientId, date: x.date, clinicianId: x.staffId, sopVersionId: ver, checklist: [
        { id: "c1", label: "Identity verified at arrival", ownerRole: ["reception", "manager"], ownerLabel: "Reception", critical: false, doneBy: actorId(d), doneAt: stamp(d) },
        { id: "c2", label: "Required forms reviewed", ownerRole: ["reception", "manager", "owner", "associate", "hygienist"], ownerLabel: "Authorised staff", critical: false },
        { id: "c3", label: "Room readiness confirmed", ownerRole: ["nurse", "hygienist"], ownerLabel: "Assigned nurse", critical: false },
        { id: "c4", label: "Clinical record finalised", ownerRole: ["owner", "associate", "hygienist"], ownerLabel: "Treating clinician", critical: true },
        { id: "c5", label: "Follow-up instruction reviewed", ownerRole: ["owner", "associate", "hygienist"], ownerLabel: "Treating clinician", critical: true },
      ] });
      x.visitId = vid;
    }
    log(d, actorName(d), "staff", "booking", (status === "DNA" ? "Recorded did not attend for " : "Marked " + id + " ") + (status === "DNA" ? id : status.toLowerCase()), id, status === "DNA" ? "Diary" : "Front Desk", status === "DNA" ? "calendar" : "checkin");
  });
  return ok(status);
}
function sopForType(typeId: string) { return "SOP-" + (SOP_FOR_TYPE[typeId] || "002"); }

/* Complete the visit for a simulated run-through (e.g. Niamh) */
export function completeVisit(id: string): Result {
  const a = state.appointments.find(x => x.id === id)!;
  if (!["Arrived", "In surgery", "Confirmed"].includes(a.status)) return fail("Visit is " + a.status);
  update(d => {
    const x = d.appointments.find(y => y.id === id)!; x.status = "Ready for checkout";
    log(d, actorName(d), "staff", "booking", id + " ready for checkout (simulated visit completion)", id, "Front Desk", "checkout");
  });
  return ok("Ready for checkout");
}

/** Checkout: post the charge, allocate any deposit, collect only the balance. */
export function checkout(id: string, method: PayMethod): Result {
  const a = state.appointments.find(x => x.id === id)!;
  if (a.status !== "Ready for checkout" && a.status !== "In surgery") return fail("Only visits ready for checkout can be checked out");
  let msg = "";
  update(d => {
    const x = d.appointments.find(y => y.id === id)!;
    const t = d.types.find(y => y.id === x.typeId)!;
    const invId = "INV-" + (5400 + d.seq++);
    d.invoices.push({ id: invId, patientId: x.patientId, appointmentId: x.id, date: d.nowDate, lines: [{ label: t.name, cents: t.feeCents }], totalCents: t.feeCents });
    x.invoiceId = invId;
    let due = t.feeCents;
    const dep = x.depositPaymentId ? d.payments.find(p => p.id === x.depositPaymentId) : undefined;
    if (dep && dep.status === "Received") { dep.allocatedCents = dep.amountCents; dep.invoiceId = invId; dep.status = "Allocated"; due -= dep.amountCents;
      log(d, actorName(d), "staff", "financial", "Allocated deposit " + eur(dep.amountCents) + " (" + dep.id + ") to " + invId + "; not a new receipt", dep.id, "Finance", "payments"); }
    if (due > 0) {
      const pay = nid(d, "PAY");
      d.payments.push({ id: pay, patientId: x.patientId, date: d.nowDate, time: fmt(d.nowMin), amountCents: due, method, kind: "Payment", invoiceId: invId, appointmentId: x.id, allocatedCents: due, batch: "RUNNING-" + d.nowDate, status: "Allocated", note: "Simulated, no card data stored" });
    }
    x.status = "Completed";
    const v = x.visitId ? d.visits.find(y => y.id === x.visitId) : undefined;
    if (v) { const c3 = v.checklist.find(c => c.id === "c3"); if (c3 && !c3.doneBy) { /* left for nurse */ } }
    d.reviews.push({ id: nid(d, "REV"), patientId: x.patientId, visitDate: d.nowDate, status: "Draft", channel: "SMS" });
    msg = "Charge " + eur(t.feeCents) + (dep ? ", deposit " + eur(dep.amountCents) + " allocated" : "") + ", collected " + eur(Math.max(0, due)) + " by " + method;
    log(d, actorName(d), "staff", "financial", "Checked out " + id + ": " + msg, invId, "Front Desk", "checkout");
  });
  return ok(msg);
}

/* ---------- waitlist recovery ---------- */
export function offerWaitlist(wlId: string, slot: { date: string; start: number; surgeryId: string; staffId: string }): Result {
  const w = state.waitlist.find(x => x.id === wlId)!;
  if (!w.consent) return fail("No contact consent on file; offer cannot be sent");
  if (!can("comm.approve")) return fail("Your role preview cannot approve patient contact");
  update(d => {
    const x = d.waitlist.find(y => y.id === wlId)!; x.status = "Offered"; x.offeredSlot = slot.date + "|" + slot.start + "|" + slot.surgeryId + "|" + slot.staffId;
    d.comms.push({ id: nid(d, "COM"), patientId: x.patientId, channel: "SMS", direction: "Out", template: "Waitlist offer", preview: "An appointment is available " + fmt(slot.start) + " today. Reply YES to accept. (simulated)", status: "Sent (simulated)", at: stamp(d), ref: wlId });
    log(d, actorName(d), "staff", "communication", "Approved waitlist offer to " + patientName(d, x.patientId) + " for " + fmt(slot.start) + " (simulated send). Not yet reserved", wlId, "Diary", "waitlist");
  });
  return ok("Offer sent (simulated). Slot not reserved until accepted.");
}
export function acceptWaitlist(wlId: string): Result {
  const w = state.waitlist.find(x => x.id === wlId)!;
  if (w.status !== "Offered" || !w.offeredSlot) return fail("No open offer");
  const [date, start, surgeryId, staffId] = w.offeredSlot.split("|");
  const t = state.types.find(x => x.id === w.typeId)!;
  const reasons = validateSlot(state, { typeId: w.typeId, staffId, surgeryId, date, start: Number(start) });
  if (reasons.length) {
    const alts = findSlots(state, w.typeId, nextDays(date, 3), { staffIds: w.staffIds }).slice(0, 3);
    update(d => { const x = d.waitlist.find(y => y.id === wlId)!; x.status = "Waiting"; x.offeredSlot = undefined;
      log(d, "Booking Agent", "agent", "booking", "Acceptance from " + patientName(d, x.patientId) + " could not be committed: slot already taken. Alternative suggested", wlId, "Diary", "waitlist"); });
    return fail("Slot already taken by an earlier acceptance. " + reasons[0], alts);
  }
  let id = "";
  update(d => {
    const x = d.waitlist.find(y => y.id === wlId)!;
    id = "APT-" + (700 + d.seq++);
    d.appointments.push({ id, patientId: x.patientId, typeId: x.typeId, staffId, surgeryId, date, start: Number(start), minutes: t.minutes, status: "Confirmed", source: "waitlist", createdAt: stamp(d) });
    x.status = "Booked"; x.appointmentId = id;
    closeTask(d, "TSK-306");
    log(d, patientName(d, x.patientId) + " (simulated reply)", "system", "booking", "Waitlist offer accepted: " + id + " " + fmt(Number(start)) + " " + surgeryId.replace("SUR-", "Surgery ") + ", " + t.minutes + " min reserved. Expected value is an opportunity until charged", id, "Diary", "calendar");
  });
  return ok("Booked " + id);
}
export function declineWaitlist(wlId: string) {
  update(d => { const x = d.waitlist.find(y => y.id === wlId)!; x.status = "Waiting"; x.offeredSlot = undefined;
    log(d, patientName(d, x.patientId) + " (simulated reply)", "system", "booking", "Waitlist offer declined; slot stays available", wlId, "Diary", "waitlist"); });
}

/* ---------- clinical operations ---------- */
export function signItem(visitId: string, itemId: string): Result {
  const v = state.visits.find(x => x.id === visitId)!;
  const it = v.checklist.find(c => c.id === itemId)!;
  if (!it.ownerRole.includes(state.role)) return fail("Only " + it.ownerLabel.toLowerCase() + " can record this step. Your role preview: " + ROLE_LABEL[state.role]);
  if ((itemId === "c4" || itemId === "c5") && ROLE_STAFF[state.role] !== v.clinicianId) return fail("Only the treating clinician (" + staffName(state, v.clinicianId) + ") can sign this after review");
  update(d => {
    const x = d.visits.find(y => y.id === visitId)!; const c = x.checklist.find(y => y.id === itemId)!; c.doneBy = actorId(d); c.doneAt = stamp(d);
    const ver = d.sopVersions.find(s => s.id === x.sopVersionId);
    log(d, actorName(d), "staff", "sop", actorName(d) + " recorded “" + c.label + "” on " + visitId + " (SOP " + (ver ? ver.sopId + " v" + ver.version : "") + ")", visitId, "Clinical Operations", "visits");
    if (x.checklist.filter(y => y.critical).every(y => y.doneBy)) {
      const t = d.tasks.find(y => y.relatedId === visitId && y.status === "Open"); if (t) t.status = "Done";
    }
  });
  return ok("Recorded");
}
export function noteException(visitId: string, itemId: string, note: string) {
  update(d => { const x = d.visits.find(y => y.id === visitId)!; const c = x.checklist.find(y => y.id === itemId)!; c.exception = note;
    log(d, actorName(d), "staff", "sop", "Documented exception on " + visitId + " “" + c.label + "”: " + note, visitId, "Clinical Operations", "exceptions"); });
}
export function acknowledge(ackId: string): Result {
  const a = state.acks.find(x => x.id === ackId)!;
  if (ROLE_STAFF[state.role] !== a.staffId) return fail("Switch role preview to " + staffName(state, a.staffId) + " to acknowledge");
  update(d => { const x = d.acks.find(y => y.id === ackId)!; x.status = "Acknowledged"; x.at = stamp(d);
    const ver = d.sopVersions.find(v => v.id === x.sopVersionId)!;
    d.tasks.filter(t => t.status === "Open" && t.ownerId === x.staffId && t.relatedId === ver.sopId).forEach(t => (t.status = "Done"));
    log(d, staffName(d, x.staffId), "staff", "sop", staffName(d, x.staffId) + " acknowledged " + ver.sopId + " v" + ver.version + " (acknowledgement, not proof of competence)", ver.sopId, "Clinical Operations", "adoption"); });
  return ok("Acknowledged");
}
export function publishVersion(versionId: string): Result {
  if (!can("sop.publish")) return fail("Only the owner can approve and publish an SOP version");
  update(d => {
    const v = d.sopVersions.find(x => x.id === versionId)!;
    d.sopVersions.filter(x => x.sopId === v.sopId && x.status === "Published").forEach(x => (x.status = "Superseded"));
    v.status = "Published"; v.at = d.nowDate;
    const sop = d.sops.find(s => s.id === v.sopId)!;
    d.staff.filter(s => sop.relevantRoles.includes(s.roleKey)).forEach(s => {
      d.acks.push({ id: nid(d, "ACK"), sopVersionId: v.id, staffId: s.id, status: s.id === "STF-DO" ? "Acknowledged" : "Pending", at: s.id === "STF-DO" ? stamp(d) : undefined, due: addDays(d.nowDate, 7) });
      if (s.id !== "STF-DO") addTask(d, { title: "Acknowledge " + v.sopId + " v" + v.version, ownerId: s.id, due: addDays(d.nowDate, 7) + "T17:00", priority: "Medium", dept: "Clinical operations", relatedId: v.sopId, page: "Clinical Operations", section: "adoption", next: "Read the version and acknowledge", source: "SOP & Adoption Agent" });
    });
    const ap = d.approvals.find(a => a.relatedId === versionId && a.status === "Pending"); if (ap) { ap.status = "Approved"; ap.decidedBy = actorId(d); }
    log(d, actorName(d), "staff", "sop", "Published " + v.sopId + " v" + v.version + "; acknowledgement tasks created. Historical visits keep their recorded version", v.sopId, "Clinical Operations", "library");
  });
  return ok("Published");
}
export function draftVersion(sopId: string, note: string) {
  update(d => {
    const sop = d.sops.find(s => s.id === sopId)!;
    const latest = d.sopVersions.filter(v => v.sopId === sopId).map(v => Number(v.version)).sort((a, b) => b - a)[0] || 1;
    const ver = (latest + 0.1).toFixed(1);
    const id = "SOPV-" + sopId.slice(4) + "-" + ver;
    d.sopVersions.push({ id, sopId, version: ver, status: "Draft", at: d.nowDate, note });
    sop.versionIds.push(id);
    d.approvals.push({ id: nid(d, "APR"), kind: "SOP publish", title: "Publish " + sopId + " v" + ver, detail: note, requestedBy: actorId(d), approverRoles: ["owner"], status: "Pending", relatedId: id, at: stamp(d) });
    log(d, actorName(d), "staff", "sop", "Drafted " + sopId + " v" + ver + " from an improvement suggestion; owner review requested", sopId, "Clinical Operations", "library");
  });
}
export function assignSopOwner(sopId: string, staffId: string) {
  update(d => { d.sops.find(s => s.id === sopId)!.ownerId = staffId; log(d, actorName(d), "staff", "sop", sopId + " owner set to " + staffName(d, staffId), sopId, "Clinical Operations", "library"); });
}

/* ---------- retention ---------- */
export function reviewRecall(id: string): Result {
  const rc = state.recalls.find(x => x.id === id)!;
  const p = state.patients.find(x => x.id === rc.patientId)!;
  if (p.optedOut) return fail("Patient has opted out of contact. No reminder can be sent");
  if (!can("comm.approve")) return fail("Your role preview cannot approve recall contact");
  update(d => {
    const x = d.recalls.find(y => y.id === id)!; x.status = "Contact approved"; x.reviewNote = "Reviewed: clinician-set date " + x.due + " and contact permission confirmed";
    d.tasks.filter(t => t.relatedId === id && t.status === "Open").forEach(t => (t.status = "Done"));
    log(d, actorName(d), "staff", "communication", "Reviewed recall " + id + " for " + patientName(d, x.patientId) + "; contact approved", id, "Growth & Retention", "recalls");
  });
  return ok("Reviewed");
}
export function sendRecall(id: string): Result {
  const rc = state.recalls.find(x => x.id === id)!;
  if (rc.status !== "Contact approved") return fail("Recall needs review and approval before any reminder");
  update(d => {
    const x = d.recalls.find(y => y.id === id)!; x.status = "Contacted";
    const p = d.patients.find(y => y.id === x.patientId)!;
    d.comms.push({ id: nid(d, "COM"), patientId: x.patientId, channel: p.consentSms ? "SMS" : "Email", direction: "Out", template: "Recall reminder (neutral)", preview: "Hello " + p.name.split(" ")[0] + ", you are due a routine visit. Reply or call to book a time that suits. (simulated)", status: "Sent (simulated)", at: stamp(d), ref: id });
    log(d, actorName(d), "staff", "communication", "Recall reminder sent (simulated) to " + p.name, id, "Growth & Retention", "recalls");
  });
  return ok("Sent (simulated)");
}
export function bookRecall(id: string, slot: { date: string; start: number; surgeryId: string; staffId: string }): Result {
  const rc = state.recalls.find(x => x.id === id)!;
  if (!["Contact approved", "Contacted"].includes(rc.status)) return fail("Recall must be reviewed first");
  const res = book({ typeId: rc.typeId, ...slot, patientId: rc.patientId, source: "recall" });
  if (!res.ok) return res;
  update(d => { const x = d.recalls.find(y => y.id === id)!; x.status = "Booked"; x.appointmentId = res.id;
    log(d, actorName(d), "staff", "booking", "Recall " + id + " booked as " + res.id, id, "Growth & Retention", "recalls"); });
  return ok("Booked " + res.id);
}
export function setReview(id: string, status: DemoState["reviews"][number]["status"]) {
  update(d => { const r = d.reviews.find(x => x.id === id)!; r.status = status; if (status !== "Draft") d.tasks.filter(t => t.id === "TSK-307" && d.reviews.filter(x => x.status === "Draft").length === 0).forEach(t => (t.status = "Done"));
    log(d, actorName(d), "staff", "communication", "Review request " + id + " " + status.toLowerCase() + " (neutral, no rating filter)", id, "Growth & Retention", "reviews"); });
}
export function setPlanStatus(id: string, status: DemoState["plans"][number]["status"]): Result {
  update(d => { const p = d.plans.find(x => x.id === id)!; const from = p.status; p.status = status;
    log(d, actorName(d), "staff", "staff", "Treatment plan " + id + " recorded as " + status + " (was " + from + "). Patient decision recorded neutrally", id, "Patients", "plans"); });
  return ok(status);
}
export function campaignStatus(id: string, status: DemoState["campaigns"][number]["status"]) {
  update(d => { const c = d.campaigns.find(x => x.id === id)!; c.status = status; c.audience = 214; c.excluded = 37;
    log(d, actorName(d), "staff", "communication", "Campaign " + c.name + " " + status.toLowerCase() + " (consent-checked, simulated)", id, "Growth & Retention", "campaigns"); });
}

/* ---------- finance ---------- */
export function reconcileCash(closeId: string, itemId: string): Result {
  const c = state.closes.find(x => x.id === closeId)!;
  const item = c.pending.find(p => p.id === itemId)!;
  if (!can("finance.reconcile")) return fail("Only the practice manager or owner can confirm a close entry");
  if (item.recorded) return fail(itemId + " is already recorded; nothing duplicated");
  update(d => {
    const x = d.closes.find(y => y.id === closeId)!; const it = x.pending.find(p => p.id === itemId)!;
    const inv = d.invoices.find(i => it.label.includes(i.id));
    d.payments.push({ id: "PAY-T09", patientId: it.patientId, date: x.date, time: "10:15", amountCents: it.cents, method: it.method, kind: "Payment", invoiceId: inv?.id, allocatedCents: it.cents, batch: x.id, status: "Allocated", note: "Recorded from " + itemId });
    it.recorded = true;
    const ledger = d.payments.filter(p => p.batch === x.id).reduce((n, p) => n + p.amountCents, 0);
    const observed = x.observed.reduce((n, o) => n + o.cents, 0);
    if (ledger === observed) { x.status = "Reconciled"; x.reconciledAt = stamp(d); }
    closeTask(d, "TSK-301");
    log(d, actorName(d), "staff", "financial", "Recorded " + itemId + " " + eur(it.cents) + " cash once; " + x.id + " ledger " + eur(ledger) + " vs observed " + eur(observed) + (x.status === "Reconciled" ? ", reconciled" : ""), x.id, "Finance", "close");
  });
  return ok("Reconciled");
}
export function refund(paymentId: string, cents: number): Result {
  if (!can("refund")) return fail("Refunds need the practice manager or owner");
  const p = state.payments.find(x => x.id === paymentId)!;
  if (cents <= 0 || cents > p.amountCents) return fail("Refund must be between €0.01 and " + eur(p.amountCents, true));
  update(d => {
    d.payments.push({ id: nid(d, "PAY"), patientId: p.patientId, date: d.nowDate, time: fmt(d.nowMin), amountCents: -cents, method: p.method, kind: "Refund", invoiceId: p.invoiceId, appointmentId: p.appointmentId, allocatedCents: -cents, batch: "RUNNING-" + d.nowDate, status: "Refunded", note: "Refund of " + paymentId + " (simulated)" });
    log(d, actorName(d), "staff", "financial", "Refunded " + eur(cents) + " against " + paymentId + " (simulated, net reversal)", paymentId, "Finance", "payments");
  });
  return ok("Refunded");
}
export function sendPaymentLink(invoiceId: string): Result {
  update(d => { const inv = d.invoices.find(i => i.id === invoiceId)!;
    d.comms.push({ id: nid(d, "COM"), patientId: inv.patientId, channel: "Email", direction: "Out", template: "Payment link", preview: "A secure payment link for your balance (simulated, no processor connected).", status: "Sent (simulated)", at: stamp(d), ref: invoiceId });
    log(d, actorName(d), "staff", "financial", "Payment link sent (simulated) for " + invoiceId, invoiceId, "Finance", "balances"); });
  return ok("Payment link sent (simulated)");
}
export function exportLogged(range: string) { update(d => { closeTask(d, "TSK-308"); log(d, actorName(d), "staff", "financial", "Accountant CSV exported locally (" + range + "), financial columns only", "EXP-NOV", "Finance", "export"); }); }

/* ---------- tasks, approvals, targets ---------- */
export function setTaskStatus(id: string, done: boolean) {
  update(d => { const t = d.tasks.find(x => x.id === id); if (!t) return; t.status = done ? "Done" : "Open";
    log(d, actorName(d), "staff", "staff", (done ? "Completed task " : "Reopened task ") + id + ": " + t.title, id, "Work", "tasks"); });
}
export function reassignTask(id: string, ownerId: string) {
  update(d => { const t = d.tasks.find(x => x.id === id)!; t.ownerId = ownerId; log(d, actorName(d), "staff", "staff", "Reassigned " + id + " to " + staffName(d, ownerId), id, "Work", "tasks"); });
}
export function decideApproval(id: string, approve: boolean): Result {
  const a = state.approvals.find(x => x.id === id)!;
  if (!a.approverRoles.includes(state.role)) return fail("Needs " + a.approverRoles.join(" or ") + " approval in role preview");
  if (a.kind === "SOP publish" && approve) return publishVersion(a.relatedId);
  update(d => {
    const x = d.approvals.find(y => y.id === id)!; x.status = approve ? "Approved" : "Rejected"; x.decidedBy = actorId(d);
    if (approve && x.relatedId === "RCL-BATCH") {
      d.recalls.filter(r => r.status === "Due" && !d.patients.find(p => p.id === r.patientId)!.optedOut).forEach(r => {
        r.status = "Contacted";
        d.comms.push({ id: nid(d, "COM"), patientId: r.patientId, channel: "SMS", direction: "Out", template: "Recall reminder (neutral)", preview: "You are due a routine visit. Reply or call to book. (simulated)", status: "Sent (simulated)", at: stamp(d), ref: r.id });
      });
    }
    log(d, actorName(d), "staff", "communication", (approve ? "Approved " : "Rejected ") + x.title, x.id, "Agents", "approvals");
  });
  return ok(approve ? "Approved" : "Rejected");
}
export function setTarget(key: string, value: number) { update(d => { d.targets[key] = value; }); }
export function toggleType(id: string, patch: Partial<DemoState["types"][number]>) {
  update(d => { const t = d.types.find(x => x.id === id)!; Object.assign(t, patch);
    log(d, actorName(d), "staff", "booking", "Booking rule " + t.name + " updated: " + Object.keys(patch).map(k => k + " " + JSON.stringify((patch as Record<string, unknown>)[k])).join(", "), id, "Diary", "rules"); });
}
export function logEvent(text: string, objectId: string, page: string, section?: string, cat: ActCat = "staff") { update(d => log(d, actorName(d), "staff", cat, text, objectId, page, section)); }
export function agentEvent(agent: string, text: string, objectId: string, page: string, section: string, mutate?: (d: DemoState) => void) {
  update(d => { if (mutate) mutate(d); log(d, agent, "agent", "agent", text, objectId, page, section); });
}
export function pushRun(run: DemoState["runs"][number]) { update(d => { d.runs.push(run); }); }
export { update as _update };
