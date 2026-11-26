/* Deterministic seed for the Dental Practice OS demo. Same input, same output, every reload.
   All people, prices, volumes and records are synthetic illustrations. */
import type {
  Ack, Appointment, AppointmentType, AvailabilityBlock, Campaign, Communication, DailyClose, DemoState, Enquiry,
  EnquiryStatus, Invoice, NonBookable, Patient, Payment, PayMethod, Recall, ReviewRequest, Sop, SopVersion, Staff,
  Task, TreatmentPlan, Visit, WaitlistEntry, ActivityEvent, AgentRun, Approval, ChecklistItem,
} from "./types";

export const TODAY = "2026-11-27";
export const SOP_FOR_TYPE: Record<string, string> = { "np-exam": "001", "routine-exam": "002", "hyg-review": "003", "hyg-appt": "003", restorative: "004", crown: "006", endo: "011", extraction: "013", aligner: "014", emergency: "018", "follow-up": "019", "treat-review": "019", longer: "004" };
export const NOW_MIN = 10 * 60 + 40; // Friday 10:40, the demo snapshot
export const PERIOD = { from: "2026-11-01", to: "2026-11-26", label: "1–26 Nov 2026" };
export const ACTIVE_PATIENTS = 1200;

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const STAFF: Staff[] = [
  { id: "STF-DO", name: "David O'Malley", role: "Principal dentist · owner", roleKey: "owner", email: "david@practice.example", initials: "DO", pattern: "Mon–Fri", tint: "#176B70" },
  { id: "STF-EB", name: "Dr. Emma Byrne", role: "Associate dentist", roleKey: "associate", email: "emma@practice.example", initials: "EB", pattern: "Tue–Fri, finishes 16:00", tint: "#4f8f88" },
  { id: "STF-SW", name: "Sarah Walsh", role: "Dental hygienist", roleKey: "hygienist", email: "sarah@practice.example", initials: "SW", pattern: "Mon, Wed, Fri mornings", tint: "#80A99D" },
  { id: "STF-SR", name: "Sophie Ryan", role: "Practice manager", roleKey: "manager", email: "sophie@practice.example", initials: "SR", pattern: "Mon–Fri", tint: "#b98a4e" },
  { id: "STF-CB", name: "Chloe Brennan", role: "Reception lead", roleKey: "reception", email: "chloe@practice.example", initials: "CB", pattern: "Mon–Fri", tint: "#8b7fc7" },
  { id: "STF-MO", name: "Megan O'Connor", role: "Dental nurse", roleKey: "nurse", email: "megan@practice.example", initials: "MO", pattern: "Mon–Fri, Surgery 1", tint: "#c7798b" },
  { id: "STF-RN", name: "Rachel Nolan", role: "Dental nurse", roleKey: "nurse", email: "rachel@practice.example", initials: "RN", pattern: "Tue–Fri, Surgery 2", tint: "#6f97c4" },
];

export const SURGERIES = [
  { id: "SUR-1", name: "Surgery 1", note: "Principal dentist list, nurse Megan O'Connor" },
  { id: "SUR-2", name: "Surgery 2", note: "Hygiene mornings, associate afternoons, nurse Rachel Nolan" },
];

const E = (n: number) => n * 100;
export const TYPES: AppointmentType[] = [
  { id: "np-exam", name: "New patient examination", minutes: 30, staff: ["STF-DO", "STF-EB"], rooms: ["SUR-1", "SUR-2"], blocks: ["general"], bufferMin: 0, leadHours: 0.25, depositCents: E(30), feeCents: E(90), cancelPolicy: "24h notice, deposit transferable", review: false, selfBook: true, active: true },
  { id: "routine-exam", name: "Routine examination", minutes: 30, staff: ["STF-DO", "STF-EB"], rooms: ["SUR-1", "SUR-2"], blocks: ["general"], bufferMin: 0, leadHours: 0.25, depositCents: 0, feeCents: E(60), cancelPolicy: "24h notice", review: false, selfBook: true, active: true },
  { id: "hyg-review", name: "Hygiene review", minutes: 30, staff: ["STF-SW"], rooms: ["SUR-2"], blocks: ["hygiene"], bufferMin: 0, leadHours: 12, depositCents: E(20), feeCents: E(75), cancelPolicy: "24h notice, deposit transferable", review: false, selfBook: true, active: true },
  { id: "hyg-appt", name: "Hygiene appointment", minutes: 45, staff: ["STF-SW"], rooms: ["SUR-2"], blocks: ["hygiene"], bufferMin: 0, leadHours: 12, depositCents: 0, feeCents: E(95), cancelPolicy: "24h notice", review: false, selfBook: false, active: true },
  { id: "restorative", name: "Restorative appointment", minutes: 45, staff: ["STF-DO", "STF-EB"], rooms: ["SUR-1", "SUR-2"], blocks: ["general", "treatment"], bufferMin: 0, leadHours: 24, depositCents: 0, feeCents: E(150), cancelPolicy: "48h notice", review: true, selfBook: false, active: true },
  { id: "crown", name: "Crown appointment", minutes: 60, staff: ["STF-DO"], rooms: ["SUR-1"], blocks: ["general", "treatment"], bufferMin: 0, leadHours: 48, depositCents: 0, feeCents: E(650), cancelPolicy: "48h notice", review: true, selfBook: false, active: true },
  { id: "longer", name: "Longer treatment session", minutes: 60, staff: ["STF-DO", "STF-EB"], rooms: ["SUR-1", "SUR-2"], blocks: ["treatment", "general"], bufferMin: 0, leadHours: 48, depositCents: 0, feeCents: E(450), cancelPolicy: "48h notice", review: true, selfBook: false, active: true, note: "45–90 min, length set by the clinician" },
  { id: "endo", name: "Endodontic appointment", minutes: 60, staff: ["STF-DO"], rooms: ["SUR-1"], blocks: ["treatment"], bufferMin: 0, leadHours: 48, depositCents: 0, feeCents: E(480), cancelPolicy: "48h notice", review: true, selfBook: false, active: true },
  { id: "emergency", name: "Emergency appointment intake", minutes: 30, staff: ["STF-DO", "STF-EB"], rooms: ["SUR-1", "SUR-2"], blocks: ["general", "treatment"], bufferMin: 0, leadHours: 0, depositCents: 0, feeCents: E(95), cancelPolicy: "n/a", review: true, selfBook: false, active: true, note: "Staff take the call; no online self-booking" },
  { id: "extraction", name: "Extraction appointment", minutes: 45, staff: ["STF-DO"], rooms: ["SUR-1"], blocks: ["treatment"], bufferMin: 0, leadHours: 48, depositCents: 0, feeCents: E(210), cancelPolicy: "48h notice", review: true, selfBook: false, active: true },
  { id: "follow-up", name: "Follow-up review", minutes: 15, staff: ["STF-DO", "STF-EB"], rooms: ["SUR-1", "SUR-2"], blocks: ["general", "treatment"], bufferMin: 0, leadHours: 2, depositCents: 0, feeCents: E(40), cancelPolicy: "24h notice", review: false, selfBook: false, active: true },
  { id: "treat-review", name: "Treatment review (clinician-approved)", minutes: 45, staff: ["STF-EB", "STF-DO"], rooms: ["SUR-2", "SUR-1"], blocks: ["treatment"], bufferMin: 0, leadHours: 2, depositCents: 0, feeCents: E(120), cancelPolicy: "24h notice", review: true, selfBook: false, active: true },
  { id: "aligner", name: "Aligner consultation", minutes: 60, staff: ["STF-EB"], rooms: ["SUR-2"], blocks: ["treatment"], bufferMin: 0, leadHours: 24, depositCents: E(50), feeCents: E(120), cancelPolicy: "48h notice", review: true, selfBook: false, active: true },
];

/** Weekday template: 720 schedulable chair minutes across two surgeries. */
export const BLOCKS: AvailabilityBlock[] = [
  { id: "BLK-S1-AM", staffId: "STF-DO", surgeryId: "SUR-1", start: 540, end: 780, kind: "general", nurseId: "STF-MO" },
  { id: "BLK-S1-PM", staffId: "STF-DO", surgeryId: "SUR-1", start: 840, end: 1020, kind: "treatment", nurseId: "STF-MO" },
  { id: "BLK-S2-AM", staffId: "STF-SW", surgeryId: "SUR-2", start: 540, end: 720, kind: "hygiene" },
  { id: "BLK-S2-PM", staffId: "STF-EB", surgeryId: "SUR-2", start: 840, end: 960, kind: "treatment", nurseId: "STF-RN" },
];
export const NON_BOOKABLE: NonBookable[] = [
  { surgeryId: "SUR-1", start: 780, end: 840, label: "Lunch and decontamination (not bookable)" },
  { surgeryId: "SUR-2", start: 720, end: 840, label: "Room free, no clinician rostered" },
  { surgeryId: "SUR-2", start: 960, end: 1020, label: "Room free, associate finishes 16:00" },
];

const FIRST = ["Ciara","Sean","Orla","Darragh","Aisling","Conor","Grainne","Eoin","Roisin","Cian","Sinead","Padraig","Clodagh","Oisin","Maeve","Ronan","Eimear","Fionn","Laoise","Donal","Ailbhe","Tadhg","Siobhan","Colm","Una","Brendan","Muireann","Kevin","Deirdre","Niall","Caoimhe","Declan","Eilis","Shane","Fiadh","Lorcan","Treasa","Barry","Saoirse","Diarmuid"];
const LAST = ["Hayes","Quinn","Moran","Lynch","Fitzpatrick","Daly","Keane","Power","Foley","Brady","Kavanagh","Dunphy","Hogan","Carroll","Tierney","Gallagher","McCarthy","Coughlan","Ahern","Duggan","Healy","Mulligan","Sheehan","Cassidy","Flanagan","Redmond","Whelan","Barrett","Lalor","Morrissey"];

function maskPhone(n: number) { return "08" + (5 + (n % 3)) + " *** **" + String(10 + (n * 7) % 90); }

export function buildSeed(): DemoState {
  const r = rng(20261127);
  let seq = 500;

  /* ---------- patients (sample records) ---------- */
  const patients: Patient[] = [];
  const used = new Set<string>();
  const mkPatient = (id: string, name: string, source: string, n: number, extra?: Partial<Patient>): Patient => {
    const slug = name.toLowerCase().replace(/[^a-z]+/g, ".").replace(/^\.|\.$/g, "");
    const p: Patient = { id, name, phone: maskPhone(n), email: slug + "@patient.example", consentSms: n % 9 !== 0, consentEmail: n % 4 !== 0,
      optedOut: false, source, sample: true, notesPlaceholder: "Clinical notes are held in the practice management system (role-restricted placeholder)", ...extra };
    patients.push(p); used.add(name); return p;
  };
  const FIXED: Record<number, string> = { 1042: "Niamh Murphy", 1086: "Liam Doyle", 1091: "Aoife Kelly" };
  let ni = 0;
  const nextName = () => {
    for (;;) {
      const nm = FIRST[ni % FIRST.length] + " " + LAST[(ni * 7 + Math.floor(ni / FIRST.length)) % LAST.length];
      ni++;
      if (!used.has(nm) && !Object.values(FIXED).includes(nm)) return nm;
    }
  };
  for (let n = 1001; n <= 1160; n++) {
    const name = FIXED[n] || nextName();
    if (n === 1042) mkPatient("PAT-1042", name, "Google Search", n, { consentSms: true, consentEmail: true });
    else mkPatient("PAT-" + n, name, ["Existing list", "Referral", "Direct phone", "Google Search"][n % 4], n,
      n === 1091 ? { consentSms: true, consentEmail: true } : n === 1086 ? { consentSms: true, consentEmail: true } : undefined);
  }
  const existing = patients.filter(p => !["PAT-1042"].includes(p.id) && Number(p.id.slice(4)) <= 1120);
  // opt-out example for consent checks
  const optOut = patients.find(p => p.id === "PAT-1117")!; optOut.optedOut = true; optOut.consentSms = false; optOut.consentEmail = false;

  /* ---------- period days ---------- */
  const days: string[] = [];
  for (let d = 2; d <= 26; d++) {
    const dt = new Date(Date.UTC(2026, 10, d));
    const wd = dt.getUTCDay();
    if (wd >= 1 && wd <= 5) days.push("2026-11-" + String(d).padStart(2, "0"));
  }

  type Slot = { sur: string; staff: string; start: number; type: string };
  const base = (i: number): Slot[] => [
    { sur: "SUR-1", staff: "STF-DO", start: 540, type: "routine-exam" },
    { sur: "SUR-1", staff: "STF-DO", start: 570, type: "restorative" },
    { sur: "SUR-1", staff: "STF-DO", start: 615, type: "restorative" },
    { sur: "SUR-1", staff: "STF-DO", start: 690, type: "routine-exam" },
    { sur: "SUR-1", staff: "STF-DO", start: 720, type: i % 2 ? "longer" : "crown" },
    { sur: "SUR-1", staff: "STF-DO", start: 840, type: i % 3 === 1 ? "crown" : "endo" },
    { sur: "SUR-1", staff: "STF-DO", start: 900, type: "emergency" },
    { sur: "SUR-1", staff: "STF-DO", start: 930, type: "extraction" },
    { sur: "SUR-2", staff: "STF-SW", start: 540, type: "hyg-review" },
    { sur: "SUR-2", staff: "STF-SW", start: 570, type: "hyg-appt" },
    { sur: "SUR-2", staff: "STF-SW", start: 615, type: "hyg-review" },
    { sur: "SUR-2", staff: "STF-SW", start: 645, type: "hyg-appt" },
    { sur: "SUR-2", staff: "STF-EB", start: 840, type: "follow-up" },
    { sur: "SUR-2", staff: "STF-EB", start: 900, type: i % 2 ? "longer" : "aligner" },
  ];
  const typeOf = (id: string) => TYPES.find(t => t.id === id)!;

  const appointments: Appointment[] = [];
  let aptN = 0;
  days.forEach((date, i) => {
    const slots = base(i);
    slots.push({ sur: "SUR-1", staff: "STF-DO", start: 660, type: "routine-exam" });
    slots.push({ sur: "SUR-2", staff: "STF-EB", start: 855, type: "treat-review" });
    if (i % 19 < 16 && i % 2 === 0 && appointments.length < 400 && [0, 2, 4, 6, 8, 10, 12, 14].includes(i)) slots.push({ sur: "SUR-1", staff: "STF-DO", start: 975, type: "restorative" });
    slots.sort((a, b) => a.sur.localeCompare(b.sur) || a.start - b.start);
    for (const s of slots) {
      aptN++;
      const t = typeOf(s.type);
      appointments.push({ id: "APT-" + String(aptN).padStart(4, "0"), patientId: existing[(aptN * 13) % existing.length].id, typeId: s.type,
        staffId: s.staff, surgeryId: s.sur, date, start: s.start, minutes: t.minutes, status: "Completed", source: "phone" });
    }
  });

  /* ---------- enquiries (64 in period) ---------- */
  const SRC: [string, number, number][] = [["Google Search", 26, 18], ["Referral", 16, 12], ["Direct phone", 18, 9], ["Other", 4, 2]];
  const srcList: { src: string; booked: boolean }[] = [];
  SRC.forEach(([src, n, b]) => { for (let k = 0; k < n; k++) srcList.push({ src, booked: k < b }); });
  // deterministic interleave by shuffle
  for (let k = srcList.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [srcList[k], srcList[j]] = [srcList[j], srcList[k]]; }
  // ENQ-064 must be Niamh: Google Search, not yet booked
  const niIdx = srcList.findIndex(x => x.src === "Google Search" && !x.booked);
  const [niEntry] = srcList.splice(niIdx, 1); srcList.push(niEntry);
  const OWNERS = ["STF-CB", "STF-CB", "STF-CB", "STF-SR"];
  const CLOSED = ["Price enquiry only", "Chose another practice", "No response after three attempts", "Outside catchment"];
  const enquiries: Enquiry[] = [];
  let pendingNo = 0;
  srcList.forEach((x, k) => {
    const id = "ENQ-" + String(k + 1).padStart(3, "0");
    const day = Math.min(26, 1 + Math.floor((k * 26) / 64));
    const hh = 9 + ((k * 5) % 8), mm = (k * 17) % 60;
    let status: EnquiryStatus = "Booked", closedReason: string | undefined;
    if (!x.booked) {
      pendingNo++;
      const cycle = pendingNo % 6;
      status = cycle === 0 ? "Awaiting response" : cycle === 1 ? "Closed" : cycle === 2 ? "Contacted" : cycle === 3 ? "Closed" : cycle === 4 ? "Booking requested" : "Closed";
      if (status === "Closed") closedReason = CLOSED[pendingNo % CLOSED.length];
    }
    enquiries.push({ id, name: nextName(), patientId: null, source: x.src, receivedAt: "2026-11-" + String(day).padStart(2, "0") + "T" + String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0"),
      ownerId: OWNERS[k % 4], status, typeId: k % 7 === 3 ? "emergency" : "np-exam", note: x.booked ? "Booked by phone" : "", closedReason });
  });
  const niEnq = enquiries[63];
  Object.assign(niEnq, { name: "Niamh Murphy", patientId: "PAT-1042", receivedAt: "2026-11-26T17:40", status: "New" as EnquiryStatus, typeId: "np-exam", note: "Web form: wants a new patient check-up, prefers Friday morning", closedReason: undefined });
  const br = enquiries.find(e => e.status === "Booking requested");
  if (br) { br.note = "Asked about a longer treatment; needs staff review before any booking"; br.typeId = "longer"; br.callbackDue = TODAY + "T12:00"; }

  // booked enquiries become patients; the earliest link to an exam slot inside the period
  const examSlots = appointments.filter(a => a.typeId === "routine-exam").sort((a, b) => (a.date + a.start).localeCompare(b.date + String(b.start)) || a.start - b.start);
  const usedSlots = new Set<string>();
  let futureN = 0;
  const FUTURE_DAYS = ["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"];
  enquiries.filter(e => e.status === "Booked").forEach((e, k) => {
    const pid = "PAT-" + (1201 + k);
    mkPatient(pid, e.name, e.source, 1201 + k);
    e.patientId = pid;
    const rdate = e.receivedAt.slice(0, 10);
    const slot = examSlots.find(a => a.date > rdate && !usedSlots.has(a.id) && a.date >= addDays(rdate, 2));
    if (slot && k < 29) {
      usedSlots.add(slot.id);
      slot.typeId = "np-exam"; slot.patientId = pid; slot.enquiryId = e.id;
      e.appointmentId = slot.id;
    } else {
      futureN++;
      const date = FUTURE_DAYS[futureN % FUTURE_DAYS.length];
      const id = "APT-" + (1300 + futureN);
      appointments.push({ id, patientId: pid, typeId: "np-exam", staffId: "STF-DO", surgeryId: "SUR-1", date, start: futureN % 2 ? 540 : 690, minutes: 30, status: "Confirmed", source: "phone", enquiryId: e.id });
      e.appointmentId = id;
    }
  });
  // future de-dupe: avoid two future bookings on the same slot
  const seen = new Set<string>();
  appointments.filter(a => a.date > TODAY).forEach(a => {
    let key = a.date + a.surgeryId + a.start;
    while (seen.has(key)) { a.start += 30; if (a.start === 660) a.start = 690; key = a.date + a.surgeryId + a.start; }
    seen.add(key);
  });

  /* ---------- statuses for the 312 period appointments: 271 attended, 20 cancelled, 21 DNA ---------- */
  const period = appointments.filter(a => a.date >= PERIOD.from && a.date <= PERIOD.to);
  const idx = period.map((_, k) => k);
  for (let k = idx.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [idx[k], idx[j]] = [idx[j], idx[k]]; }
  idx.slice(0, 20).forEach(k => { period[k].status = "Cancelled"; period[k].cancelledAt = addDays(period[k].date, -1); });
  idx.slice(20, 41).forEach(k => { period[k].status = "DNA"; });

  /* ---------- invoices for attended period appointments ---------- */
  const invoices: Invoice[] = [];
  let invN = 0;
  const attended = period.filter(a => a.status === "Completed").sort((a, b) => (a.date === b.date ? a.start - b.start : a.date.localeCompare(b.date)));
  attended.forEach(a => {
    invN++;
    const t = typeOf(a.typeId);
    const inv: Invoice = { id: "INV-" + (5000 + invN), patientId: a.patientId, appointmentId: a.id, date: a.date, lines: [{ label: t.name, cents: t.feeCents }], totalCents: t.feeCents };
    a.invoiceId = inv.id; invoices.push(inv);
  });
  // adjustments so posted treatment revenue nets to exactly €44,250
  const TARGET_REV = 4425000;
  let raw = invoices.reduce((n, i) => n + i.totalCents, 0);
  const outstandingPick = pickOutstanding(invoices, appointments);
  const adjustable = invoices.filter(i => !outstandingPick.ids.has(i.id) && i.totalCents >= 15000);
  let diff = raw - TARGET_REV;
  let ai = 0;
  while (diff !== 0 && ai < 400) {
    const inv = adjustable[(ai * 7) % adjustable.length];
    const cut = Math.min(diff > 0 ? diff : 0, 5000, inv.totalCents - 5000);
    if (diff < 0) { inv.lines.push({ label: "Additional material charge", cents: -diff }); inv.totalCents += -diff; diff = 0; break; }
    if (cut > 0) { inv.lines.push({ label: "Adjustment (courtesy or scheme)", cents: -cut }); inv.totalCents -= cut; diff -= cut; }
    ai++;
  }
  raw = invoices.reduce((n, i) => n + i.totalCents, 0);

  /* ---------- period receipts: everything paid except €1,570 outstanding ---------- */
  const payments: Payment[] = [];
  let payN = 0;
  const methodFor = (cents: number, n: number): PayMethod => cents >= 45000 && n % 3 === 0 ? "Finance settlement" : n % 9 === 0 ? "Payment link" : n % 6 === 0 ? "Cash" : "POS";
  invoices.forEach(inv => {
    const owe = outstandingPick.owed.get(inv.id) || 0;
    const pay = inv.totalCents - owe;
    if (pay <= 0) return;
    payN++;
    payments.push({ id: "PAY-" + (7000 + payN), patientId: inv.patientId, date: inv.date, time: fmt(appointments.find(a => a.id === inv.appointmentId)!.start + 50),
      amountCents: pay, method: methodFor(pay, payN), kind: "Payment", invoiceId: inv.id, appointmentId: inv.appointmentId, allocatedCents: pay, batch: "DC-" + inv.date, status: "Allocated" });
  });

  /* ---------- today, Friday 27 November ---------- */
  const today: [string, string, number, string, string][] = [
    ["SUR-1", "STF-DO", 540, "routine-exam", "Completed"], ["SUR-1", "STF-DO", 570, "restorative", "Completed"],
    ["SUR-1", "STF-DO", 615, "restorative", "In surgery"], ["SUR-1", "STF-DO", 690, "routine-exam", "Confirmed"],
    ["SUR-1", "STF-DO", 720, "crown", "Confirmed"], ["SUR-1", "STF-DO", 840, "endo", "Confirmed"],
    ["SUR-1", "STF-DO", 900, "emergency", "Confirmed"], ["SUR-1", "STF-DO", 930, "extraction", "Confirmed"],
    ["SUR-2", "STF-SW", 540, "hyg-review", "Completed"], ["SUR-2", "STF-SW", 570, "hyg-appt", "Completed"],
    ["SUR-2", "STF-SW", 615, "hyg-review", "In surgery"], ["SUR-2", "STF-SW", 645, "hyg-appt", "Arrived"],
    ["SUR-2", "STF-EB", 840, "follow-up", "Confirmed"], ["SUR-2", "STF-EB", 900, "aligner", "Confirmed"],
  ];
  const todayPts = ["PAT-1003", "PAT-1008", "PAT-1015", "PAT-1022", "PAT-1027", "PAT-1031", "PAT-1036", "PAT-1048", "PAT-1053", "PAT-1059", "PAT-1064", "PAT-1070", "PAT-1075", "PAT-1081"];
  today.forEach(([sur, staff, start, type, status], k) => {
    appointments.push({ id: "APT-" + (1110 + k), patientId: todayPts[k], typeId: type, staffId: staff, surgeryId: sur, date: TODAY, start, minutes: typeOf(type).minutes, status: status as Appointment["status"], source: "phone" });
  });
  appointments.push({ id: "APT-1127", patientId: "PAT-1097", typeId: "treat-review", staffId: "STF-EB", surgeryId: "SUR-2", date: TODAY, start: 855, minutes: 45, status: "Cancelled", source: "phone", cancelledAt: TODAY + "T08:12", note: "Patient called to cancel at 08:12 (unwell). Slot released." });

  // morning checkouts become today's invoices
  const todayInv = (aptId: string): Invoice => {
    const a = appointments.find(x => x.id === aptId)!; const t = typeOf(a.typeId);
    invN++; const inv: Invoice = { id: "INV-" + (5000 + invN), patientId: a.patientId, appointmentId: a.id, date: TODAY, lines: [{ label: t.name, cents: t.feeCents }], totalCents: t.feeCents };
    a.invoiceId = inv.id; invoices.push(inv); return inv;
  };
  const tPay = (id: string, inv: Invoice | null, cents: number, method: PayMethod, time: string, patientId: string, invoiceId?: string) => {
    payments.push({ id, patientId: inv ? inv.patientId : patientId, date: TODAY, time, amountCents: cents, method, kind: "Payment", invoiceId: inv ? inv.id : invoiceId,
      appointmentId: inv ? inv.appointmentId : undefined, allocatedCents: cents, batch: "DC-2026-11-27", status: "Allocated" });
  };
  const i1 = todayInv("APT-1110"), i2 = todayInv("APT-1111"), i3 = todayInv("APT-1118"), i4 = todayInv("APT-1119");
  tPay("PAY-T01", i1, 6000, "POS", "09:32", "");
  tPay("PAY-T02", i3, 7500, "POS", "10:05", "");
  tPay("PAY-T03", i2, 15000, "POS", "10:20", "");
  tPay("PAY-T04", i4, 9500, "POS", "10:22", "");
  const o = outstandingPick.list;
  tPay("PAY-T05", null, o.crown.owe, "Payment link", "09:10", o.crown.inv.patientId, o.crown.inv.id);
  tPay("PAY-T06", null, o.endo.owe, "POS", "09:45", o.endo.inv.patientId, o.endo.inv.id);
  tPay("PAY-T07", null, o.extraction.owe, "POS", "10:10", o.extraction.inv.patientId, o.extraction.inv.id);
  tPay("PAY-T08", null, o.hyg.owe, "Cash", "10:28", o.hyg.inv.patientId, o.hyg.inv.id);

  const closes: DailyClose[] = [{
    id: "DC-2026-11-27", date: TODAY, cutoff: "10:30", ownerId: "STF-SR", status: "Open",
    observed: [{ label: "Card terminal (POS) batch", cents: 107000 }, { label: "Payment link provider (simulated)", cents: 65000 }, { label: "Cash drawer count", cents: 13000 }],
    pending: [{ id: "CASH-050", label: "Cash handed in at the desk 10:15, balance on " + o.rest.inv.id + ", not keyed", cents: 5000, method: "Cash", patientId: o.rest.inv.patientId, recorded: false }],
  }];

  /* ---------- visits and SOPs ---------- */
  const SOP_TITLES: [string, string][] = [
    ["New patient examination", "David"], ["Routine examination", "David"], ["Hygiene appointment operational workflow", "David"], ["Restorative appointment", "David"],
    ["Crown consultation", "David"], ["Crown appointment", "David"], ["Bridge consultation", "David"], ["Denture consultation", "David"], ["Denture review", "David"],
    ["Endodontic consultation", "David"], ["Endodontic appointment", "David"], ["Extraction consultation", "David"], ["Extraction appointment", "David"],
    ["Aligner consultation", "Emma"], ["Aligner review", "Emma"], ["Implant consultation", "David"], ["Implant review", "David"],
    ["Emergency appointment intake", "Sophie"], ["Follow-up review", "Emma"], ["Patient discharge and recall", "Sophie"],
  ];
  const ownerId = (w: string) => (w === "David" ? "STF-DO" : w === "Emma" ? "STF-EB" : "STF-SR");
  const sops: Sop[] = []; const sopVersions: SopVersion[] = [];
  SOP_TITLES.forEach(([title, owner], k) => {
    const id = "SOP-" + String(k + 1).padStart(3, "0");
    const roles: Sop["relevantRoles"] = k === 2 ? ["owner", "associate", "hygienist", "nurse", "reception"] : k === 17 ? ["reception", "manager", "owner", "associate"] : ["owner", "associate", "nurse", "reception"];
    const vers: SopVersion[] = [];
    if (k === 2) {
      vers.push({ id: "SOPV-003-1.1", sopId: id, version: "1.1", status: "Superseded", at: "2026-10-06", note: "First operational checklist after acquisition" });
      vers.push({ id: "SOPV-003-1.2", sopId: id, version: "1.2", status: "Published", at: "2026-11-09", note: "Adds clinician record-finalisation sign-off before checkout" });
      vers.push({ id: "SOPV-003-1.3", sopId: id, version: "1.3", status: "Draft", at: "2026-11-25", note: "Draft: room-readiness step moves before patient call-in" });
    } else {
      const v = k % 5 === 0 ? "1.1" : "1.0";
      vers.push({ id: "SOPV-" + String(k + 1).padStart(3, "0") + "-" + v, sopId: id, version: v, status: [6, 9, 15].includes(k) ? "Draft" : "Published", at: "2026-10-" + String(5 + (k % 20)).padStart(2, "0"), note: [6, 9, 15].includes(k) ? "Draft awaiting owner approval" : "Operational metadata only" });
    }
    sopVersions.push(...vers);
    sops.push({ id, title, category: k === 17 || k === 19 ? "Administrative" : "Clinical-operational", ownerId: ownerId(owner), versionIds: vers.map(v => v.id), relevantRoles: roles });
  });

  const pubVer = (typeId: string) => { const sid = "SOP-" + (SOP_FOR_TYPE[typeId] || "002"); return (sopVersions.find(v => v.sopId === sid && v.status === "Published") || sopVersions.find(v => v.sopId === sid))!.id; };
  const checklist = (done: Partial<Record<string, [string, string]>>): ChecklistItem[] => {
    const items: ChecklistItem[] = [
      { id: "c1", label: "Identity verified at arrival", ownerRole: ["reception", "manager"], ownerLabel: "Reception", critical: false },
      { id: "c2", label: "Required forms reviewed", ownerRole: ["reception", "manager", "owner", "associate", "hygienist"], ownerLabel: "Authorised staff", critical: false },
      { id: "c3", label: "Room readiness confirmed", ownerRole: ["nurse", "hygienist"], ownerLabel: "Assigned nurse", critical: false },
      { id: "c4", label: "Clinical record finalised", ownerRole: ["owner", "associate", "hygienist"], ownerLabel: "Treating clinician", critical: true },
      { id: "c5", label: "Follow-up instruction reviewed", ownerRole: ["owner", "associate", "hygienist"], ownerLabel: "Treating clinician", critical: true },
    ];
    items.forEach(it => { const d = done[it.id]; if (d) { it.doneBy = d[0]; it.doneAt = d[1]; } });
    return items;
  };
  const visits: Visit[] = [];
  const allDone = (who: string, date: string, nurse: string) => ({ c1: ["STF-CB", date + "T09:00"] as [string, string], c2: ["STF-CB", date + "T09:02"] as [string, string], c3: [nurse, date + "T08:55"] as [string, string], c4: [who, date + "T17:10"] as [string, string], c5: [who, date + "T17:11"] as [string, string] });
  // 26 Nov hygiene visits, VIS-207 is missing the record finalisation
  const nov26 = appointments.filter(a => a.date === "2026-11-26" && a.status === "Completed").slice(0, 8);
  nov26.forEach((a, k) => {
    const id = "VIS-" + (200 + k);
    const isHyg = a.typeId.startsWith("hyg");
    const ver = isHyg ? "SOPV-003-1.2" : pubVer(a.typeId);
    const done: Partial<Record<string, [string, string]>> = allDone(a.staffId, a.date, a.surgeryId === "SUR-1" ? "STF-MO" : "STF-RN");
    visits.push({ id, appointmentId: a.id, patientId: a.patientId, date: a.date, clinicianId: a.staffId, sopVersionId: ver, checklist: checklist(done) });
    a.visitId = id;
  });
  // VIS-207: force onto a 26 Nov hygiene appointment by Sarah Walsh
  const hyg26 = appointments.find(a => a.date === "2026-11-26" && a.typeId === "hyg-appt" && a.status === "Completed") || appointments.find(a => a.date === "2026-11-26" && a.surgeryId === "SUR-2" && a.staffId === "STF-SW")!;
  hyg26.status = hyg26.status === "Completed" ? "Completed" : hyg26.status;
  const v207 = visits.find(v => v.id === "VIS-207")!;
  Object.assign(v207, { appointmentId: hyg26.id, patientId: hyg26.patientId, clinicianId: "STF-SW", sopVersionId: "SOPV-003-1.2" });
  hyg26.visitId = "VIS-207";
  const fullV207 = checklist({ c1: ["STF-CB", "2026-11-26T10:28"], c2: ["STF-CB", "2026-11-26T10:30"], c3: ["STF-RN", "2026-11-26T10:25"], c5: ["STF-SW", "2026-11-26T11:20"] });
  v207.checklist = fullV207;
  // today's visits (in progress)
  appointments.filter(a => a.date === TODAY && a.status !== "Cancelled").forEach((a, k) => {
    const id = "VIS-" + (220 + k);
    const ver = a.typeId.startsWith("hyg") ? "SOPV-003-1.2" : pubVer(a.typeId);
    const nurse = a.surgeryId === "SUR-1" ? "STF-MO" : "STF-RN";
    let done: Partial<Record<string, [string, string]>> = {};
    const t = fmt(a.start - 5);
    if (a.status === "Completed") done = { c1: ["STF-CB", TODAY + "T" + t], c2: ["STF-CB", TODAY + "T" + t], c3: [a.staffId === "STF-SW" ? "STF-SW" : nurse, TODAY + "T" + t], c4: [a.staffId, TODAY + "T" + fmt(a.start + a.minutes + 4)], c5: [a.staffId, TODAY + "T" + fmt(a.start + a.minutes + 5)] };
    else if (a.status === "In surgery" || a.status === "Arrived") done = { c1: ["STF-CB", TODAY + "T" + t], c2: ["STF-CB", TODAY + "T" + t], ...(a.status === "In surgery" ? { c3: [a.staffId === "STF-SW" ? "STF-SW" : nurse, TODAY + "T" + t] as [string, string] } : {}) };
    visits.push({ id, appointmentId: a.id, patientId: a.patientId, date: TODAY, clinicianId: a.staffId, sopVersionId: ver, checklist: checklist(done) });
    a.visitId = id;
  });

  const acks: Ack[] = [];
  let ackN = 0;
  const relevantStaff = (roles: string[]) => STAFF.filter(s => roles.includes(s.roleKey));
  sops.forEach(s => {
    const pub = sopVersions.find(v => s.versionIds.includes(v.id) && v.status === "Published");
    if (!pub) return;
    relevantStaff(s.relevantRoles).forEach((st, k) => {
      ackN++;
      const pending = (s.id === "SOP-003" && st.id === "STF-RN") || (ackN % 11 === 0);
      acks.push({ id: "ACK-" + (600 + ackN), sopVersionId: pub.id, staffId: st.id, status: pending ? "Pending" : "Acknowledged", at: pending ? undefined : addDays(pub.at, 1 + (k % 4)), due: addDays(pub.at, 14) });
    });
  });

  /* ---------- treatment plans: 12 awaiting decision, €18,400 ---------- */
  const PLAN: [number, string, TreatmentPlan["status"]][] = [
    [280000, "Restorative plan, three visits", "Awaiting decision"], [195000, "Crown plan", "Presented"], [340000, "Implant plan (consultation complete)", "Awaiting decision"],
    [65000, "Crown plan, single unit", "Awaiting decision"], [120000, "Aligner plan", "Presented"], [245000, "Bridge plan", "Awaiting decision"],
    [98000, "Denture plan", "Awaiting decision"], [160000, "Restorative plan, two visits", "Presented"], [72000, "Restorative plan", "Awaiting decision"],
    [130000, "Endodontic and crown plan", "Awaiting decision"], [45000, "Restorative plan", "Presented"], [90000, "Denture review plan", "Awaiting decision"],
  ];
  const plans: TreatmentPlan[] = PLAN.map(([c, title, status], k) => ({ id: "PLN-" + (801 + k), patientId: existing[(k * 11 + 5) % existing.length].id, clinicianId: k % 3 === 2 ? "STF-EB" : "STF-DO", title, status, feeCents: c, ownerId: "STF-SR", presentedAt: "2026-11-" + String(4 + k * 2).padStart(2, "0") }));
  plans.push({ id: "PLN-813", patientId: existing[40].id, clinicianId: "STF-DO", title: "Crown plan", status: "Accepted", feeCents: 65000, ownerId: "STF-SR", presentedAt: "2026-11-03" });
  plans.push({ id: "PLN-814", patientId: existing[44].id, clinicianId: "STF-EB", title: "Aligner plan", status: "Declined", feeCents: 120000, ownerId: "STF-SR", presentedAt: "2026-11-05" });
  plans.push({ id: "PLN-815", patientId: existing[48].id, clinicianId: "STF-DO", title: "Restorative plan", status: "Completed", feeCents: 30000, ownerId: "STF-SR", presentedAt: "2026-10-20" });

  /* ---------- recalls: 18 due, 6 need review ---------- */
  const recalls: Recall[] = [];
  const recallPts = ["PAT-1091", ...existing.filter(p => !["PAT-1091", "PAT-1086"].includes(p.id)).slice(60, 77).map(p => p.id)];
  recallPts.forEach((pid, k) => {
    recalls.push({ id: "RCL-" + (900 + k), patientId: pid, due: addDays("2026-11-20", k % 12), setBy: k % 3 === 0 ? "STF-SW" : "STF-DO", status: k < 6 ? "Needs review" : "Due", typeId: k % 3 === 0 ? "hyg-review" : "routine-exam",
      reviewNote: k < 6 ? (k === 0 ? "Clinician-set date and contact permissions to confirm before any reminder" : "Contact details changed since last visit") : undefined });
  });
  recalls.push({ id: "RCL-930", patientId: "PAT-1117", due: "2026-11-24", setBy: "STF-DO", status: "Opted out", typeId: "routine-exam" });
  recalls.push({ id: "RCL-931", patientId: existing[90].id, due: "2026-11-18", setBy: "STF-SW", status: "Booked", typeId: "hyg-review" });
  recalls.push({ id: "RCL-932", patientId: existing[92].id, due: "2026-12-02", setBy: "STF-DO", status: "Deferred", typeId: "routine-exam", reviewNote: "Patient travelling, asked to defer to January" });

  const reviews: ReviewRequest[] = appointments.filter(a => a.date === "2026-11-26" && a.status === "Completed").slice(0, 5).map((a, k) => ({ id: "REV-" + (300 + k), patientId: a.patientId, visitDate: a.date, status: "Draft", channel: k % 2 ? "Email" : "SMS" }));

  const waitlist: WaitlistEntry[] = [
    { id: "WL-11", patientId: "PAT-1086", typeId: "treat-review", staffIds: ["STF-EB"], preference: "Weekday afternoons, any surgery", consent: true, status: "Waiting", note: "Follow-up visit request approved by Dr. Emma Byrne on 19 Nov" },
    { id: "WL-12", patientId: "PAT-1044", typeId: "treat-review", staffIds: ["STF-EB", "STF-DO"], preference: "Friday afternoons", consent: true, status: "Waiting", note: "Clinician-approved treatment review" },
    { id: "WL-13", patientId: "PAT-1102", typeId: "hyg-review", staffIds: ["STF-SW"], preference: "Mornings before 11:00", consent: true, status: "Waiting" },
    { id: "WL-14", patientId: "PAT-1117", typeId: "routine-exam", staffIds: ["STF-DO", "STF-EB"], preference: "Any time", consent: false, status: "Waiting", note: "No consent to contact by SMS or email" },
  ];

  const tasks: Task[] = [
    { id: "TSK-301", title: "Resolve €50 difference on DC-2026-11-27", ownerId: "STF-SR", due: TODAY + "T12:00", priority: "High", dept: "Finance", status: "Open", relatedId: "DC-2026-11-27", page: "Finance", section: "close", next: "Inspect CASH-050 and record it once", source: "Finance Agent" },
    { id: "TSK-302", title: "Confirm recall details: Aoife Kelly (PAT-1091)", ownerId: "STF-SR", due: TODAY + "T13:00", priority: "Medium", dept: "Retention", status: "Open", relatedId: "RCL-900", page: "Growth & Retention", section: "recalls", next: "Check clinician-set date and contact permission", source: "Recall Agent" },
    { id: "TSK-303", title: "Finalise clinical record: VIS-207", ownerId: "STF-SW", due: TODAY + "T11:30", priority: "High", dept: "Clinical operations", status: "Open", relatedId: "VIS-207", page: "Clinical Operations", section: "exceptions", next: "Treating clinician reviews and signs off", source: "Ops Watchdog" },
    { id: "TSK-304", title: "Acknowledge SOP-003 v1.2", ownerId: "STF-RN", due: "2026-11-23T17:00", priority: "Medium", dept: "Clinical operations", status: "Open", relatedId: "SOP-003", page: "Clinical Operations", section: "adoption", next: "Read the version and acknowledge", source: "SOP & Adoption Agent" },
    { id: "TSK-305", title: "Call back " + (br ? br.id : "ENQ-061") + ": longer treatment request needs staff review", ownerId: "STF-CB", due: TODAY + "T12:00", priority: "Medium", dept: "Front desk", status: "Open", relatedId: br ? br.id : "ENQ-061", page: "Front Desk", section: "enquiries", next: "Call patient, route to clinician review", source: "Booking Agent" },
    { id: "TSK-306", title: "Offer released 14:15 slot (APT-1127) to waitlist", ownerId: "STF-CB", due: TODAY + "T12:30", priority: "High", dept: "Front desk", status: "Open", relatedId: "APT-1127", page: "Diary", section: "waitlist", next: "Approve a contact offer to an eligible patient", source: "Booking Agent" },
    { id: "TSK-307", title: "Approve 5 review request drafts", ownerId: "STF-SR", due: TODAY + "T16:00", priority: "Low", dept: "Growth", status: "Open", relatedId: "REV-300", page: "Growth & Retention", section: "reviews", next: "Check eligibility and approve", source: "Practice Growth Agent" },
    { id: "TSK-308", title: "Confirm November accountant export", ownerId: "STF-SR", due: TODAY + "T17:00", priority: "Low", dept: "Finance", status: "Open", relatedId: "EXP-NOV", page: "Finance", section: "export", next: "Preview and download the CSV", source: "Finance Agent" },
    { id: "TSK-309", title: "Log ENQ-064: Niamh Murphy web enquiry", ownerId: "STF-CB", due: TODAY + "T10:00", priority: "Medium", dept: "Front desk", status: "Open", relatedId: "ENQ-064", page: "Front Desk", section: "enquiries", next: "Call back and offer an eligible slot", source: "Booking Agent" },
  ];

  const approvals: Approval[] = [
    { id: "APR-401", kind: "SOP publish", title: "Publish SOP-003 v1.3 (operational checklist)", detail: "Draft moves room readiness before patient call-in. Publishing creates acknowledgement tasks; historical visits keep v1.2.", requestedBy: "STF-SR", approverRoles: ["owner"], status: "Pending", relatedId: "SOPV-003-1.3", at: "2026-11-25T16:20" },
    { id: "APR-402", kind: "Communication", title: "12 recall reminders (neutral template)", detail: "Due recalls with consent and no review flag. Simulated send only.", requestedBy: "STF-SR", approverRoles: ["owner", "manager", "reception"], status: "Pending", relatedId: "RCL-BATCH", at: TODAY + "T07:45" },
  ];

  const T = (h: string) => TODAY + "T" + h;
  const Y = (h: string) => "2026-11-26T" + h;
  const activity: ActivityEvent[] = [
    { id: "ACT-1", at: Y("09:05"), actor: "Chloe Brennan", actorKind: "staff", cat: "booking", text: "Chloe created enquiry ENQ-061 from a phone call", objectId: "ENQ-061", page: "Front Desk", section: "enquiries" },
    { id: "ACT-2", at: Y("11:20"), actor: "Sarah Walsh", actorKind: "staff", cat: "sop", text: "Sarah completed follow-up review step on VIS-207; record finalisation still open", objectId: "VIS-207", page: "Clinical Operations", section: "exceptions" },
    { id: "ACT-3", at: Y("16:20"), actor: "Sophie Ryan", actorKind: "staff", cat: "sop", text: "Sophie requested owner approval to publish SOP-003 v1.3", objectId: "SOP-003", page: "Clinical Operations", section: "library" },
    { id: "ACT-4", at: Y("17:40"), actor: "Web form", actorKind: "system", cat: "booking", text: "Enquiry ENQ-064 received from Niamh Murphy (Google Search)", objectId: "ENQ-064", page: "Front Desk", section: "enquiries" },
    { id: "ACT-5", at: Y("18:05"), actor: "Sophie Ryan", actorKind: "staff", cat: "financial", text: "Daily close DC-2026-11-26 reconciled", objectId: "DC-2026-11-26", page: "Finance", section: "close" },
    { id: "ACT-6", at: Y("18:30"), actor: "Coincidental (demo snapshot)", actorKind: "system", cat: "integration", text: "Demo snapshot: diary and patient list sample refreshed (no live sync)", objectId: "SYS-COIN", page: "Settings" },
    { id: "ACT-7", at: T("07:30"), actor: "Briefing", actorKind: "agent", cat: "agent", text: "Briefing posted the morning overview to Home", objectId: "RUN-1", page: "Agents", section: "runs" },
    { id: "ACT-8", at: T("07:40"), actor: "Recall Agent", actorKind: "agent", cat: "agent", text: "Recall Agent created a review task for Aoife Kelly (6 of 18 need review)", objectId: "TSK-302", page: "Growth & Retention", section: "recalls" },
    { id: "ACT-9", at: T("07:45"), actor: "Sophie Ryan", actorKind: "staff", cat: "communication", text: "Sophie queued 12 recall reminders for approval", objectId: "APR-402", page: "Agents", section: "approvals" },
    { id: "ACT-10", at: T("08:12"), actor: "Chloe Brennan", actorKind: "staff", cat: "booking", text: "Chloe cancelled APT-1127 (14:15, Surgery 2) at the patient's request; 45 min released", objectId: "APT-1127", page: "Diary", section: "calendar" },
    { id: "ACT-11", at: T("08:13"), actor: "Booking Agent", actorKind: "agent", cat: "agent", text: "Booking Agent flagged the 14:15 released slot and two eligible waitlist matches", objectId: "APT-1127", page: "Diary", section: "waitlist" },
    { id: "ACT-12", at: T("08:30"), actor: "Sophie Ryan", actorKind: "staff", cat: "sop", text: "Sophie assigned SOP-003 v1.2 acknowledgement to Rachel Nolan", objectId: "TSK-304", page: "Clinical Operations", section: "adoption" },
    { id: "ACT-13", at: T("09:00"), actor: "Ops Watchdog", actorKind: "agent", cat: "agent", text: "Ops Watchdog found VIS-207 missing clinician record finalisation", objectId: "VIS-207", page: "Clinical Operations", section: "exceptions" },
    { id: "ACT-14", at: T("09:10"), actor: "Payment link (simulated)", actorKind: "system", cat: "financial", text: "Payment link settlement recorded against " + o.crown.inv.id, objectId: "PAY-T05", page: "Finance", section: "payments" },
    { id: "ACT-15", at: T("09:32"), actor: "Chloe Brennan", actorKind: "staff", cat: "financial", text: "Chloe checked out APT-1110 (POS €60)", objectId: "APT-1110", page: "Front Desk", section: "checkout" },
    { id: "ACT-16", at: T("10:22"), actor: "Chloe Brennan", actorKind: "staff", cat: "financial", text: "Chloe checked out APT-1119 (POS €95)", objectId: "APT-1119", page: "Front Desk", section: "checkout" },
    { id: "ACT-17", at: T("10:30"), actor: "Sophie Ryan", actorKind: "staff", cat: "financial", text: "Sophie cut off batch DC-2026-11-27 at 10:30 for the morning close", objectId: "DC-2026-11-27", page: "Finance", section: "close" },
    { id: "ACT-18", at: T("10:34"), actor: "Finance Agent", actorKind: "agent", cat: "agent", text: "Finance Agent detected a €50 difference on DC-2026-11-27", objectId: "DC-2026-11-27", page: "Finance", section: "close" },
    { id: "ACT-19", at: T("10:36"), actor: "Chloe Brennan", actorKind: "staff", cat: "booking", text: "Chloe marked APT-1121 arrived (10:45 hygiene, Surgery 2)", objectId: "APT-1121", page: "Front Desk", section: "checkin" },
  ];

  const runs: AgentRun[] = [];

  const comms: Communication[] = [
    { id: "COM-1", patientId: "PAT-1097", channel: "Phone", direction: "In", template: "Call log", preview: "Cancelled 14:15 today, unwell. Will rebook next week.", status: "Logged", at: T("08:12"), ref: "APT-1127" },
    { id: "COM-2", patientId: "PAT-1042", channel: "Email", direction: "In", template: "Web enquiry", preview: "Web form: new patient check-up, prefers Friday morning.", status: "Logged", at: Y("17:40"), ref: "ENQ-064" },
    { id: "COM-3", patientId: appointments.find(a => a.id === "APT-1113")!.patientId, channel: "SMS", direction: "Out", template: "Appointment reminder", preview: "Reminder: appointment Fri 27 Nov 12:00. Reply C to confirm.", status: "Sent (simulated)", at: Y("10:00"), ref: "APT-1113" },
    { id: "COM-4", patientId: "PAT-1086", channel: "Phone", direction: "Out", template: "Call log", preview: "Discussed waitlist for a treatment review, happy with weekday afternoons.", status: "Logged", at: "2026-11-19T15:10", ref: "WL-11" },
    { id: "COM-5", patientId: "PAT-1117", channel: "Phone", direction: "In", template: "Preference change", preview: "Asked not to receive SMS or email reminders.", status: "Logged", at: "2026-11-12T12:05", ref: "PAT-1117" },
  ];

  const campaigns: Campaign[] = [{ id: "CMP-1", name: "New patient awareness", target: "Local search visibility and referral thank-you cards", channel: "Google Business profile, referral card", status: "Draft", audience: 0, excluded: 0 }];

  return {
    role: "owner", nowDate: TODAY, nowMin: NOW_MIN,
    staff: STAFF, surgeries: SURGERIES, types: TYPES.map(t => ({ ...t })), blocks: BLOCKS, nonBookable: NON_BOOKABLE,
    patients, enquiries, appointments, visits, sops, sopVersions, acks, tasks, plans, invoices, payments, closes, recalls, reviews,
    waitlist, approvals, activity, runs, comms, campaigns,
    targets: { dna: 5, conversion: 70, capacity: 85, collections: 95 },
    seq: seq + raw * 0,
  };
}

/* The five invoices left open at the 26 Nov snapshot: €1,570 in total. */
function pickOutstanding(invoices: Invoice[], appointments: Appointment[]) {
  const apt = (i: Invoice) => appointments.find(a => a.id === i.appointmentId)!;
  const late = [...invoices].reverse();
  const taken = new Set<string>();
  const find = (type: string) => { const i = late.find(x => apt(x).typeId === type && !taken.has(x.id) && !taken.has("p" + x.patientId)); if (!i) throw new Error("seed: no " + type); taken.add(i.id); taken.add("p" + i.patientId); return i; };
  const crown = find("crown"), endo = find("endo"), extraction = find("extraction"), hyg = find("hyg-appt"), rest = find("restorative");
  const list = { crown: { inv: crown, owe: 65000 }, endo: { inv: endo, owe: 48000 }, extraction: { inv: extraction, owe: 21000 }, hyg: { inv: hyg, owe: 8000 }, rest: { inv: rest, owe: 15000 } };
  const owed = new Map<string, number>(Object.values(list).map(x => [x.inv.id, x.owe]));
  return { list, owed, ids: new Set(owed.keys()) };
}

export function addDays(date: string, n: number) {
  const d = new Date(date.slice(0, 10) + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function fmt(min: number) { return String(Math.floor(min / 60)).padStart(2, "0") + ":" + String(min % 60).padStart(2, "0"); }
