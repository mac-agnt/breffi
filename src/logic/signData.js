/* Signatures (Work › Signatures): seed data for the e-sign tab.
   Re-skin per client like data.js: people, documents and wording all live here.
   Times are minutes before the page loads, so the demo always reads as recent.
   Every document here is a synthetic sample for the demo. None is legal advice. */

const D = 1440, H = 60;

/* Who is signed in. Envelopes with this email show "Your turn to sign". */
export const SIGN_ME = { name: "David O'Malley", email: "david@practice.example" };

/* One colour per signer, in the order they are added. Muted enough to read on dark and light. */
export const SIGN_COLORS = ["#5b8def", "#d98a3a", "#a07ad6", "#2fa39a"];

/* Shown in the audit trail next to each signer's IP. */
export const SIGN_WHERE = "Ireland";

/* Closing clauses every seeded document shares. */
export const SIGN_COMMON_CLAUSES = [
  ["Notices", "Notices about this document are given in writing to the addresses above, or by email to the named contacts."],
  ["Whole document", "This document is the whole sample on its subject. It replaces any earlier draft of the same sample."],
  ["Sample only", "This is synthetic sample text for a product demo. It has not been reviewed by a solicitor and is not legal advice."]
];

/* Documents render as real pages. `sides` label the two signature columns; `org`/`addr` set the letterhead. */
export const SIGN_DOCS = {
  "associate": {
    title: "Associate Agreement (sample)", ref: "DP-AA-2026-004",
    intro: "This sample agreement is between Dental Practice OS (“the Practice”) and Dr. Emma Byrne (“the Associate”). It sets out how sessions, surgeries and admin support work at the Practice.",
    sides: ["For Dental Practice OS", "Associate"],
    clauses: [
      ["Sessions", "The Associate works four sessions a week, mostly in Surgery 1. Session times are agreed with the practice manager each month."],
      ["Support", "The Practice provides a dental nurse for every session and front desk support for bookings, reminders and payments."],
      ["Fees", "The fee split is set out in the schedule. Figures in this sample are placeholders."],
      ["Leave", "Leave is requested through Sophie Ryan at least four weeks ahead so the diary can be adjusted."],
      ["Ending", "Either party may end the agreement on three months' written notice."]
    ]
  },
  "dpa": {
    title: "Data Processing Agreement, draft for review", ref: "DP-DPA-2026-002", org: "PRACTICE SOFTWARE LTD", addr: "Sample address, Ireland",
    intro: "This draft is between Practice Software Ltd (“the Processor”) and Dental Practice OS (“the Practice”). It is a sample shared for review and is not final.",
    sides: ["For Practice Software Ltd", "For Dental Practice OS"],
    clauses: [
      ["Scope", "The Processor hosts the practice dashboard, booking reminders and reporting. It processes patient contact details only to run those services."],
      ["Instructions", "The Processor acts only on the Practice's written instructions and does not use the data for anything else."],
      ["Access", "Access is limited to named staff who need it. Every access is logged."],
      ["Subprocessors", "Any subprocessor is listed in the schedule and the Practice is told before a new one is added."],
      ["Review", "This draft is open for comments until 4 December 2026."]
    ]
  },
  "consent": {
    title: "Patient Consent Form Template v2 (administrative)", ref: "DP-TPL-CF-002",
    intro: "This is the administrative layout of the consent form template, for sign-off by the Practice. It covers patient details and record keeping only. Clinical content is written by the treating dentist and is not part of this template.",
    sides: ["Approved for Dental Practice OS", "Reviewed by"],
    clauses: [
      ["Patient details", "Name, date of birth, patient ID (for example PAT-1042) and contact details, filled in by reception."],
      ["Appointment", "Date, surgery and treating dentist, filled in by reception."],
      ["Treating dentist section", "Left blank in this template. Completed by the treating dentist."],
      ["Record keeping", "The signed form is scanned to the patient record on the same day."]
    ]
  },
  "lab": {
    title: "Dental Lab Service Agreement (sample)", ref: "DP-LAB-2026-011", org: "SAMPLE DENTAL LAB LTD", addr: "Sample address, Ireland",
    intro: "This sample agreement is between Sample Dental Lab Ltd (“the Lab”) and Dental Practice OS (“the Practice”) for collection, delivery and invoicing of lab work.",
    sides: ["For Sample Dental Lab Ltd", "For Dental Practice OS"],
    clauses: [
      ["Collection", "Work is collected from the practice each weekday at 16:00."],
      ["Turnaround", "Turnaround times are set out in the schedule. Figures in this sample are placeholders."],
      ["Invoicing", "The Lab invoices monthly in euro, quoting the practice job reference."],
      ["Ending", "Either party may end the agreement on one month's written notice."]
    ]
  },
  "variation": {
    title: "Contract Variation, Dental Hygienist (sample)", ref: "DP-HR-2026-009",
    intro: "This sample letter varies the contract between Dental Practice OS (“the Practice”) and Sarah Walsh (“the Employee”). All other terms stay the same.",
    sides: ["For Dental Practice OS", "Employee"],
    clauses: [
      ["Role", "Dental hygienist, with Friday sessions moving to Surgery 2 from 1 December 2026."],
      ["Hours", "Hours stay the same. Session times are confirmed on the monthly rota."],
      ["Support", "A dental nurse is rostered for each Friday session."]
    ]
  },
  "accountant": {
    title: "Accountant Engagement Letter (sample)", ref: "DP-ACC-2026-001", org: "SAMPLE ACCOUNTANTS", addr: "Sample address, Ireland",
    intro: "This sample letter is between Sample Accountants (“the Accountant”) and Dental Practice OS (“the Practice”) for monthly bookkeeping exports and year-end accounts.",
    sides: ["For Sample Accountants", "For Dental Practice OS"],
    clauses: [
      ["Monthly export", "The Practice sends a monthly export by the third working day: posted treatment charges, collections by channel and any unreconciled items."],
      ["Treatment plans", "Open treatment plans are reported for information only and are not treated as revenue."],
      ["Queries", "Queries go to Sophie Ryan, practice manager."],
      ["Fees", "Fees are set out in the schedule. Figures in this sample are placeholders."]
    ]
  },
  "cleaning": {
    title: "Cleaning Services Agreement (sample)", ref: "DP-CL-2026-003", org: "SAMPLE CLEANING CO", addr: "Sample address, Ireland",
    intro: "This sample agreement is between Sample Cleaning Co (“the Contractor”) and Dental Practice OS (“the Practice”) for evening cleaning of the practice.",
    sides: ["For Sample Cleaning Co", "For Dental Practice OS"],
    clauses: [
      ["Hours", "Monday to Friday from 18:30, once the daily close is done."],
      ["Areas", "Reception, waiting room, staff room and corridors. Surgeries follow the practice's own procedures."],
      ["Ending", "Either party may end the agreement on one month's written notice."]
    ]
  },
  "it-support": {
    title: "IT Support Agreement (sample)", ref: "DP-IT-2026-006", org: "SAMPLE IT SERVICES", addr: "Sample address, Ireland",
    intro: "This sample agreement is between Sample IT Services (“the Provider”) and Dental Practice OS (“the Practice”) for support of front desk and surgery workstations.",
    sides: ["For Sample IT Services", "For Dental Practice OS"],
    clauses: [
      ["Cover", "Weekdays 08:00 to 18:30, matching practice hours."],
      ["Response", "Faults that stop a surgery working are answered within one hour."],
      ["Backups", "Backups run nightly and a restore is tested each quarter."]
    ]
  },
  "sop-ack": {
    title: "SOP Acknowledgement, SOP-003 v1.2", ref: "SOP-003",
    intro: "Staff sign below to confirm they have read SOP-003 v1.2, Hygiene appointment operational workflow. The SOP covers operational steps only.",
    sides: ["For Dental Practice OS", "Staff member"],
    clauses: [
      ["What it covers", "Booking, reminders, room set-up times, charges posted and recall set after a hygiene appointment."],
      ["Next version", "v1.3 is in draft. Staff will be asked to acknowledge it once it is approved."]
    ]
  },
  "nda": {
    title: "Mutual Non-Disclosure Agreement (sample)", ref: "DP-NDA-2026-005",
    intro: "This sample agreement is between Dental Practice OS and Sample Software Ltd ahead of a trial of a new reminders tool.",
    sides: ["For Dental Practice OS", "For Sample Software Ltd"],
    clauses: [
      ["Confidential information", "Practice figures, process documents and anything marked confidential that either party shares during the trial."],
      ["Use", "Confidential information is used only to run the trial."],
      ["Duration", "These obligations last for two years from signing."]
    ]
  },
  "locum": {
    title: "Locum Agreement Template (sample)", ref: "DP-TPL-LOC-001",
    intro: "This sample template is for locum cover at Dental Practice OS. Names, dates and fees are filled in for each booking.",
    sides: ["For Dental Practice OS", "Locum"],
    clauses: [
      ["Sessions", "Dates, sessions and surgery, as agreed for each booking."],
      ["Support", "The Practice provides a dental nurse and front desk support for every session."],
      ["Fees", "Set out for each booking. Figures in this sample are placeholders."]
    ]
  },
  "equipment-lease": {
    title: "Equipment Lease, Surgery 2 (sample)", ref: "DP-EQ-2026-008", org: "SAMPLE EQUIPMENT FINANCE", addr: "Sample address, Ireland",
    intro: "This sample lease is between Sample Equipment Finance (“the Lessor”) and Dental Practice OS (“the Lessee”) for equipment in Surgery 2.",
    sides: ["For Sample Equipment Finance", "For Dental Practice OS"],
    clauses: [
      ["Equipment", "As listed in the schedule. This sample lists no real equipment."],
      ["Term", "Sixty months from delivery."],
      ["Service", "Servicing dates are added to the practice calendar."]
    ]
  }
};

/* What "From Canvas" offers. `doc` points at SIGN_DOCS. */
export const SIGN_CANVAS_PICKS = [
  { name: "SOP-003 acknowledgement.pdf", where: "SOPs / Hygiene", meta: "2 pages", doc: "sop-ack" },
  { name: "Locum agreement template.pdf", where: "Templates", meta: "2 pages", doc: "locum" },
  { name: "Equipment lease, Surgery 2.pdf", where: "Surgeries / Surgery 2", meta: "2 pages", doc: "equipment-lease" },
  { name: "Mutual NDA, reminders trial.pdf", where: "Practice OS / Finance", meta: "2 pages", doc: "nda" }
];

/* Envelopes in the Sent list, newest work first. `party` is the signature column (0 left, 1 right). */
export const SIGN_ENVELOPES = [
  { id: "env-assoc", title: "Associate agreement, Dr. Emma Byrne (sample)", doc: "associate", status: "waiting", sentAgo: 3 * D + 2 * H,
    message: "Emma, the associate agreement we went through on Tuesday. Sign where marked when you are happy with it. David",
    signers: [
      { name: "David O'Malley", email: "david@practice.example", party: 0, me: true, state: "signed", signedAgo: 3 * D + 2 * H - 4 },
      { name: "Dr. Emma Byrne", email: "emma@practice.example", party: 1, state: "viewed", viewedAgo: D + 3 * H }
    ] },
  { id: "env-dpa", title: "Data processing agreement, draft for review", doc: "dpa", status: "waiting", sentAgo: D + 5 * H,
    message: "David, the draft for review as discussed. We have signed our side first. Practice Software",
    signers: [
      { name: "Gavin Reid", email: "gavin@software.example", party: 0, state: "signed", viewedAgo: D + 2 * H, signedAgo: 20 * H },
      { name: "David O'Malley", email: "david@practice.example", party: 1, me: true, state: "waiting" }
    ] },
  { id: "env-consent", title: "Patient consent form template v2 (admin)", doc: "consent", status: "draft", editedAgo: 7 * D + 2 * H, signers: [] },
  { id: "env-lab", title: "Dental lab service agreement (sample)", doc: "lab", status: "draft", editedAgo: 2 * D + 4 * H,
    message: "Hi, the lab agreement for the new collection times. Sophie countersigns for us. David",
    signers: [
      { name: "Karen Doyle", email: "karen@lab.example", party: 0, state: "waiting" },
      { name: "Sophie Ryan", email: "sophie@practice.example", party: 1, state: "waiting" }
    ] },
  { id: "env-sarah", title: "Hygienist contract variation, Sarah Walsh (sample)", doc: "variation", status: "signed", sentAgo: 9 * D,
    message: "Sarah, the variation moving your Friday sessions to Surgery 2. David",
    signers: [
      { name: "David O'Malley", email: "david@practice.example", party: 0, me: true, state: "signed", signedAgo: 9 * D - 10 },
      { name: "Sarah Walsh", email: "sarah@practice.example", party: 1, state: "signed", viewedAgo: 8 * D + 6 * H, signedAgo: 8 * D }
    ] },
  { id: "env-accountant", title: "Accountant engagement letter (sample)", doc: "accountant", status: "signed", sentAgo: 16 * D,
    message: "The engagement letter for the monthly exports, as discussed. David",
    signers: [
      { name: "Fiona Kenny", email: "fiona@accountants.example", party: 0, state: "signed", viewedAgo: 15 * D + 4 * H, signedAgo: 13 * D + 2 * H },
      { name: "David O'Malley", email: "david@practice.example", party: 1, me: true, state: "signed", signedAgo: 13 * D }
    ] },
  { id: "env-cleaning", title: "Cleaning services agreement (sample)", doc: "cleaning", status: "signed", sentAgo: 22 * D,
    message: "The cleaning agreement for evenings from December. Sophie signs for the practice. David",
    signers: [
      { name: "Mark Connolly", email: "mark@cleaning.example", party: 0, state: "signed", viewedAgo: 22 * D - 50, signedAgo: 21 * D + 3 * H },
      { name: "Sophie Ryan", email: "sophie@practice.example", party: 1, state: "signed", signedAgo: 21 * D }
    ] },
  { id: "env-it", title: "IT support agreement (sample)", doc: "it-support", status: "signed", sentAgo: 30 * D,
    message: "The support agreement covering front desk and both surgeries. David",
    signers: [
      { name: "Alan Brady", email: "alan@itservices.example", party: 0, state: "signed", viewedAgo: 30 * D - 40, signedAgo: 29 * D + H },
      { name: "David O'Malley", email: "david@practice.example", party: 1, me: true, state: "signed", signedAgo: 29 * D }
    ] }
];
