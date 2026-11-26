/* Demo data and pure helpers for the Pulse prototype (Dental Practice OS demo). All data is synthetic. */

const INK="var(--ink)", BODY="var(--body)", DIM="var(--dim)", FAINT="var(--faint)";
const LIME="var(--accent)", GREEN="var(--ok)", AMBER="var(--warn)", RED="var(--bad)", NEUTRAL="var(--neutral)";
const MONO="var(--mono)";

const ICONS = {
  navHome:"M12 3.2 3.6 9.1v10a1.5 1.5 0 0 0 1.5 1.5h13.8a1.5 1.5 0 0 0 1.5-1.5v-10L12 3.2Z M8.9 13.1h2l1-2.6 1.5 5 1.1-2.4h1.6",
  navAgents:"M12 2.4v2.3 M12 2.4a.9.9 0 1 0 0-.02 M8.2 6.5h7.6A2.2 2.2 0 0 1 18 8.7v5.1a2.2 2.2 0 0 1-2.2 2.2H8.2A2.2 2.2 0 0 1 6 13.8V8.7a2.2 2.2 0 0 1 2.2-2.2Z M9.9 10.6v1.4 M14.1 10.6v1.4 M6 10h-1.9 M18 10h1.9 M9.2 18.6h5.6 M9.2 21.2h5.6",
  navDash:"M4 5.6h7.2v5.1H4V5.6Z M13.6 5.6H20v8.6h-6.4V5.6Z M4 13.1h7.2v5.3H4v-5.3Z M13.6 16.6H20v1.8h-6.4v-1.8Z",
  navWork:"M9.4 4.4h5.2a1.4 1.4 0 0 1 1.4 1.4v1.1h2.4A1.6 1.6 0 0 1 20 8.5v9.1a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 17.6V8.5a1.6 1.6 0 0 1 1.6-1.6H8V5.8a1.4 1.4 0 0 1 1.4-1.4Z M8 6.9h8 M9.6 13.3l1.8 1.8 3.4-3.6",
  navRecords:"M12 3.6c3.9 0 7 1.1 7 2.5S15.9 8.6 12 8.6 5 7.5 5 6.1 8.1 3.6 12 3.6Z M5 6.1v5.7c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6.1 M5 11.8v5.7c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-5.7",
  navActivity:"M4.6 4.6h14.8A1.6 1.6 0 0 1 21 6.2v11.6a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 17.8V6.2a1.6 1.6 0 0 1 1.6-1.6Z M6 12.4h2.2l1.5-4.1 2.3 8 1.9-5.4 1.2 1.5H18",
  navAdmin:"M12 2.9 5 5.6v5.9c0 4 2.8 7.1 7 8.6 4.2-1.5 7-4.6 7-8.6V5.6L12 2.9Z M12 8.6a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z M8.8 16.3a3.6 3.6 0 0 1 6.4 0",
  helios:"M21 11.5a8.4 8.4 0 0 1-9 8.4 9.9 9.9 0 0 1-4-.8L3 21l1.9-4.9A8.3 8.3 0 0 1 4 11.5 8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5Z M8 12h1.6l1.2-2.6 1.6 5 1.4-2.4H16",
  inbox:"M3 13h4l1.5 3h7l1.5-3h4 M3 13l2.4-7A2 2 0 0 1 7.3 4.6h9.4a2 2 0 0 1 1.9 1.4L21 13v4.4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V13Z",
  work:"M6 4.6h12a1.6 1.6 0 0 1 1.6 1.6v12.2A1.6 1.6 0 0 1 18 20H6a1.6 1.6 0 0 1-1.6-1.6V6.2A1.6 1.6 0 0 1 6 4.6Z M8.4 10.4l1.9 1.9 3.9-3.9 M8.4 15.6h7.2",
  approvals:"M12 3.6 19.5 6v6.1c0 4-3.1 6.9-7.5 8.3-4.4-1.4-7.5-4.3-7.5-8.3V6L12 3.6Z M9.2 12.2l2 2 3.6-3.7",
  insights:"M4.5 19.5V13 M9.7 19.5V7.5 M14.9 19.5v-8 M20 19.5V5",
  people:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9",
  orgs:"M4.5 20V6.4A1.4 1.4 0 0 1 5.9 5h6.2a1.4 1.4 0 0 1 1.4 1.4V20 M13.5 10.5h4.6A1.4 1.4 0 0 1 19.5 12v8 M3 20h18 M7.5 8.5h2.5 M7.5 12h2.5 M7.5 15.5h2.5",
  teams:"M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M2.6 19.6c.8-2.8 3.2-4.4 6.4-4.4s5.6 1.6 6.4 4.4 M17 15.4c2.2.4 3.7 1.8 4.3 4.2",
  locations:"M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z M12 12.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z",
  visits:"M8 4v3 M16 4v3 M4.5 9.5h15 M6.4 6h11.2A1.9 1.9 0 0 1 19.5 8v10a1.9 1.9 0 0 1-1.9 1.9H6.4A1.9 1.9 0 0 1 4.5 18V8A1.9 1.9 0 0 1 6.4 6Z M9 13.5l1.6 1.6 3.4-3.4",
  autos:"M18.5 8.5A5 5 0 0 0 8.9 7.3 3.8 3.8 0 0 0 6 14.6 M8 17.5l3.2 3.2 M11.2 20.7l3.2-3.2 M11.2 20.7V9.6",
  health:"M3 12.5h3.4l2-5 3 10 2.2-5H21",
  modules:"M6.6 4.4h10.8a2.2 2.2 0 0 1 2.2 2.2v10.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2Z M4.4 9.6h15.2 M9.6 19.6V9.6",
  agents:"M8.5 3.6h7A2.4 2.4 0 0 1 17.9 6v5.6a2.4 2.4 0 0 1-2.4 2.4h-7A2.4 2.4 0 0 1 6.1 11.6V6a2.4 2.4 0 0 1 2.4-2.4Z M9.6 8.2h.01 M14.4 8.2h.01 M12 14v2.6 M7.6 20.4h8.8 M12 16.6c-2.4 0-4.4 1.7-4.4 3.8h8.8c0-2.1-2-3.8-4.4-3.8Z",
  dash:"M4.4 4.4h6v6h-6v-6Z M13.6 4.4h6v3.6h-6V4.4Z M13.6 11.6h6v8h-6v-8Z M4.4 14h6v5.6h-6V14Z",
  files:"M5 7.2a1.8 1.8 0 0 1 1.8-1.8h3l1.8 2.2h5.6A1.8 1.8 0 0 1 19 9.4v7.4a1.8 1.8 0 0 1-1.8 1.8H6.8A1.8 1.8 0 0 1 5 16.8V7.2Z",
  pulseLine:"M2.5 12.5h3.6l2.1-6.4 3.2 12.2 2.6-8.4 1.8 2.6h5.7",
  records:"M6.4 3.6h7.4l4.2 4.2v12.6H6.4V3.6Z M13.4 3.8v4.2h4.2 M9 12.4h6 M9 16h4",
  tree:"M4.5 6h5 M4.5 12h5 M4.5 18h5 M12.5 6h7 M12.5 12h7 M12.5 18h7",
  graph:"M7 7.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M17.6 10.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M9.4 21.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M8.6 6.4l7.6 2.6 M15.8 11.4l-5.6 5.2",
  bell:"M6 8.5a6 6 0 0 1 12 0c0 6.5 2.6 8.5 2.6 8.5H3.4S6 15 6 8.5Z M10.3 20.5a1.94 1.94 0 0 0 3.4 0",
  navFrontDesk:"M3.5 19.5h17 M5 19.5v-6.6h14v6.6 M7.5 12.9V9.6a4.5 4.5 0 0 1 9 0v3.3 M12 5.1V3.6 M10.4 15.8h3.2",
  navDiary:"M8 3.8v3 M16 3.8v3 M4.5 9.3h15 M6.4 5.8h11.2a1.9 1.9 0 0 1 1.9 1.9v10.4a1.9 1.9 0 0 1-1.9 1.9H6.4a1.9 1.9 0 0 1-1.9-1.9V7.7a1.9 1.9 0 0 1 1.9-1.9Z M8 13h3 M8 16.2h5.5 M14.5 13h1.5",
  navPatients:"M9 11.6a3.3 3.3 0 1 0 0-6.6 3.3 3.3 0 0 0 0 6.6Z M2.9 19.6c.8-3 3.2-4.6 6.1-4.6s5.3 1.6 6.1 4.6 M16.4 5.6a3 3 0 0 1 0 5.8 M18.2 14.9c1.6.6 2.6 2.2 3 4.7",
  navClinical:"M8.2 4.2c-2.3 0-3.7 1.8-3.7 4.3 0 2.6 1.2 4.1 1.7 6.6.5 2.6.9 5 2.3 5 1.3 0 1.4-2.6 2-4.4.3-.9.8-1.4 1.5-1.4s1.2.5 1.5 1.4c.6 1.8.7 4.4 2 4.4 1.4 0 1.8-2.4 2.3-5 .5-2.5 1.7-4 1.7-6.6 0-2.5-1.4-4.3-3.7-4.3-1.6 0-2.4.9-3.8.9s-2.2-.9-3.8-.9Z",
  navGrowth:"M4 19.5h16 M6.5 16.5l4-4.5 3 2.8 5.2-6.3 M15.2 8.5h3.5V12",
  navFinance:"M4.5 6.5h15a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z M3.5 10h17 M7 14.5h3.5 M15.3 14.5h1.7"
};

/* Ontology stays first and is never removed (PulseLogic enforces this too). */
const REC_SECTIONS = [
  {id:"ontology", label:"Ontology", blurb:"How every record connects: entities, predicates and the paths between them."},
  {id:"files", label:"Files", blurb:"Templates, SOP placeholders and exports, indexed where Helios can read them. No real health records."},
  {id:"contacts", label:"Contacts", blurb:"Everyone the practice deals with: staff, external partners and synthetic patient contacts."},
  {id:"entities", label:"Practice data", blurb:"Patients, appointments, visits, SOPs, invoices and payments as linked sample records. Demo data only."}
];

const CONTACTS = [
  ["David O'Malley","Principal dentist / practice owner","david@practice.example","Dental Practice OS","staff","var(--accent)"],
  ["Dr. Emma Byrne","Associate dentist","emma@practice.example","Dental Practice OS","staff","#9fd6f0"],
  ["Sarah Walsh","Dental hygienist","sarah@practice.example","Dental Practice OS","staff","#a8e0c0"],
  ["Sophie Ryan","Practice manager","sophie@practice.example","Dental Practice OS","staff","#e6c78a"],
  ["Chloe Brennan","Reception lead","chloe@practice.example","Dental Practice OS","staff","#c8b4f0"],
  ["Megan O'Connor","Dental nurse","megan@practice.example","Dental Practice OS","staff","#9fd6f0"],
  ["Rachel Nolan","Dental nurse","rachel@practice.example","Dental Practice OS","staff","#e2a08c"],
  ["Accountant (external)","Year-end and VAT","accountant@practice.example","External","external","#dcded6"],
  ["Niamh Murphy","Patient · PAT-1042 · 087 *** **12","niamh.m@patient.example","Patient (synthetic)","patient","#9fd6f0"],
  ["Liam Doyle","Patient · PAT-1086 · 086 *** **47","liam.d@patient.example","Patient (synthetic)","patient","#a8e0c0"],
  ["Aoife Kelly","Patient · PAT-1091 · 085 *** **03","aoife.k@patient.example","Patient (synthetic)","review","#e6c78a"]
];

const FILE_TREE = [
  {type:"folder", id:"f-org", name:"Templates", depth:0},
  {type:"file", id:"fl-1", name:"Consent form template (blank).pdf", depth:1, parent:"f-org", indexed:true,
   path:"Templates / Front desk", title:"Consent form template (blank)",
   facts:[["TYPE","PDF · 2 pages"],["ADDED","3 Nov 2026"],["INDEXED","Both pages"],["OWNER","Sophie Ryan"]],
   body:["A blank administrative template with no patient data in it. It holds the layout the front desk prints or sends before a first visit.",
     "Wording on this template is a placeholder for the demo. Any real consent wording is set and approved by the principal dentist, not by Pulse.",
     "Synthetic demo file. No real health records are stored in this build."],
   links:[["Sophie Ryan","person"],["Patient","entity"]]},
  {type:"file", id:"fl-2", name:"Receipt preview (sample).pdf", depth:1, parent:"f-org", indexed:true,
   path:"Templates / Finance", title:"Receipt preview (sample)",
   facts:[["TYPE","PDF · 1 page"],["ADDED","10 Nov 2026"],["INDEXED","1 page"],["OWNER","Chloe Brennan"]],
   body:["A preview of how a receipt would look when a payment is posted. Amounts and names on it are synthetic.",
     "Nothing in this demo takes a real payment. Checkout and payment links are mock only until a provider is confirmed."],
   links:[["Chloe Brennan","person"],["Payment","entity"]]},
  {type:"folder", id:"f-cert", name:"SOPs", depth:0},
  {type:"file", id:"fl-3", name:"SOP-003 v1.2 Hygiene appointment operational workflow.pdf", depth:1, parent:"f-cert", indexed:true,
   path:"SOPs / Operational", title:"SOP-003 v1.2 Hygiene appointment operational workflow",
   facts:[["TYPE","PDF · placeholder"],["VERSION","v1.2 (v1.3 in draft)"],["INDEXED","Admin steps only"],["OWNER","David O'Malley"]],
   body:["Placeholder document. Clinical protocol content requires owner approval and is not written or edited by Pulse.",
     "What Pulse tracks here is operational only: who has acknowledged v1.2, and the v1.3 operational checklist waiting for David's approval.",
     "Two staff acknowledgements of v1.2 are still outstanding."],
   links:[["David O'Malley","person"],["SOP version","entity"]]},
  {type:"file", id:"fl-4", name:"Booking rules.xlsx", depth:1, parent:"f-cert", indexed:false,
   path:"SOPs / Front desk", title:"Booking rules",
   facts:[["TYPE","XLSX · 3 sheets"],["ADDED","14 Oct 2026"],["INDEXED","Not indexed"],["OWNER","Sophie Ryan"]],
   body:["Appointment lengths, which clinician can take which appointment type, and the buffer rules per surgery. Not indexed, so Helios cannot quote it yet.",
     "The Booking Agent only suggests slots these rules allow. Anything uncertain goes to a person at the front desk."],
   links:[["Surgery 1","location"],["Surgery 2","location"]]},
  {type:"folder", id:"f-fin", name:"Finance", depth:0},
  {type:"file", id:"fl-5", name:"Daily close DC-2026-11-27.csv", depth:1, parent:"f-fin", indexed:true,
   path:"Finance / Daily close", title:"Daily close DC-2026-11-27",
   facts:[["TYPE","CSV · 1 sheet"],["OBSERVED","€1,850"],["LEDGER","€1,800"],["OWNER","Sophie Ryan"]],
   body:["Today's close shows €1,850 observed against €1,800 on the ledger, a €50 difference. Receipts are counted to the 10:30 cutoff.",
     "The likely cause is one unrecorded cash item, CASH-050. The Finance Agent has flagged it for Sophie to review. Nothing has been posted or refunded."],
   links:[["Sophie Ryan","person"],["Payment","entity"]]},
  {type:"file", id:"fl-6", name:"Accountant export November (draft).csv", depth:1, parent:"f-fin", indexed:false,
   path:"Finance / Exports", title:"Accountant export November (draft)",
   facts:[["TYPE","CSV · 4 sheets"],["PERIOD","1–26 Nov 2026"],["INDEXED","Not indexed"],["OWNER","Sophie Ryan"]],
   body:["Draft month-to-date export for the external accountant: €44,250 posted charges and €42,680 cash collected.",
     "No accounting package is confirmed, so this is a CSV export for now. Open treatment plans (€18,400) are listed separately and are not revenue."],
   links:[["Accountant (external)","person"],["Invoice","entity"]]}
];

const ONTO_NODES = [
  ["Patient","entity",500,300,1,"The hub. Enquiries, appointments, visits, invoices and recalls all hang off a patient record. Synthetic demo data only."],
  ["Staff","entity",300,190,1,"Clinicians, nurses, reception and the practice manager, scoped by role rather than split into separate lists."],
  ["Surgery","entity",700,190,1,"One site, two surgeries. Chair time and booking rules are held per surgery."],
  ["Appointment","entity",250,430,1,"A booked slot in a surgery with a clinician. Cancellations and DNAs are recorded against it."],
  ["Task","entity",690,430,1,"Admin work, whatever it is attached to. Queues are one permission-filtered query."],
  ["SOP version","entity",850,320,0,"An operational procedure version and who has acknowledged it. Clinical content needs owner approval."],
  ["Invoice","ledger",390,95,0,"Posted charges. Revenue is what is charged, not what is planned."],
  ["Payment","ledger",620,95,0,"Cash, card and payment-link receipts, reconciled at the daily close."],
  ["Visit","module",860,470,0,"What happened at an appointment. The clinician finalises the record; Pulse only tracks that it is outstanding."],
  ["Recall","entity",140,300,0,"A recall date set by a clinician. Reminders are drafted for review, never sent on their own."],
  ["seen by","predicate",395,240,0,"Patient → Staff."],
  ["booked in","predicate",605,240,0,"Appointment → Surgery."],
  ["has","predicate",360,370,0,"Patient → Appointment."],
  ["relates to","predicate",600,370,0,"Task → anything."],
  ["due for","predicate",140,372,0,"Patient → Recall."]
];

const ONTO_EDGES = [
  [500,300,300,190],[500,300,700,190],[500,300,250,430],[500,300,690,430],
  [500,300,850,320],[500,300,390,95],[500,300,620,95],[500,300,140,300],
  [300,190,250,430],[700,190,860,470],[690,430,850,320],[690,430,860,470],
  [300,190,140,300],[390,95,620,95]
];

const REC_TEMPLATES = [
  ["Field sheet","Records","Labelled fields in a grid, the default for a patient, staff member or surgery.",
   "M5 5.5h14v13H5v-13Z M5 10h14 M12 10v8.5","grid"],
  ["Contact card","Records","A portrait, key fields and every linked record in one compact panel.",
   "M12 11.5a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8Z M5.5 19c.8-3 3.3-4.7 6.5-4.7s5.7 1.7 6.5 4.7","card"],
  ["Directory","Records","A sortable table of many records at once, built for lists.",
   "M4.5 6.5h15 M4.5 12h15 M4.5 17.5h15 M4.5 6.5h.01 M4.5 12h.01 M4.5 17.5h.01","rows"],
  ["Timeline","Case work","Ordered events with who did what and when. Good for a case or a claim.",
   "M12 3.5v17 M12 7.5h6 M12 13h-6 M12 18h6","timeline"],
  ["Kanban board","Case work","Cards in columns by status. For anything that moves through stages.",
   "M5 5h4.5v14H5V5Z M9.75 5h4.5v9h-4.5V5Z M14.5 5H19v6h-4.5V5Z","kanban"],
  ["Checklist","Case work","Ticked steps in order, with an owner and a due date on each.",
   "M5 6.5h2l1.4 1.4L11 5.5 M5 12.5h2l1.4 1.4 2.6-2.4 M5 18.5h2l1.4 1.4 2.6-2.4 M15 6.5h4 M15 12.5h4 M15 18.5h4","checklist"],
  ["Ledger","Finance","Rows and running totals. For anything with amounts and dates.",
   "M4 6h16 M4 12h16 M4 18h16 M9 3.5v17","ledger"],
  ["Invoice","Finance","Line items, totals and a status — built to be sent, not just stored.",
   "M7 3.5h10v17H7v-17Z M9.5 8h5 M9.5 11.5h5 M9.5 15h3","invoice"],
  ["Document","Notes","Long-form text with linked records pulled out down the side.",
   "M7 3.5h7l5 5v12H7v-17Z M14 3.7v5h5 M10 13h6 M10 16.5h4","document"],
  ["Gallery","Notes","A wall of images and files with a caption on each, for a room or a piece of equipment.",
   "M4.5 6h6v6h-6V6Z M13.5 6h6v6h-6V6Z M4.5 14h6v4h-6v-4Z M13.5 14h6v4h-6v-4Z","gallery"],
  ["Map & locations","Ops","A pinboard of places, with the record's fields beside each pin.",
   "M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z M12 12.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z","map"],
  ["Schedule","Ops","A calendar of bookings against this record, with recurring rules.",
   "M8 4v3 M16 4v3 M4.5 9.5h15 M6.4 6h11.2A1.9 1.9 0 0 1 19.5 8v10a1.9 1.9 0 0 1-1.9 1.9H6.4A1.9 1.9 0 0 1 4.5 18V8A1.9 1.9 0 0 1 6.4 6Z","schedule"]
];
const REC_TEMPLATE_CATS = ["All","Records","Case work","Finance","Notes","Ops"];

/* ---- admin hub ---- */
/* ---- admin hub: 13 settings areas in five groups ---- */
const PEOPLE = [
  ["David O'Malley","Principal dentist / practice owner","david@practice.example","Surgery 1","active","Admin","4 min ago"],
  ["Sophie Ryan","Practice manager","sophie@practice.example","Front desk","active","Manager","12 min ago"],
  ["Dr. Emma Byrne","Associate dentist","emma@practice.example","Surgery 2","active","Standard","38 min ago"],
  ["Sarah Walsh","Dental hygienist","sarah@practice.example","Surgery 2","active","Standard","1 h ago"],
  ["Chloe Brennan","Reception lead","chloe@practice.example","Front desk","active","Standard","2 min ago"],
  ["Megan O'Connor","Dental nurse","megan@practice.example","Surgery 1","active","Standard","1 h ago"],
  ["Rachel Nolan","Dental nurse","rachel@practice.example","Surgery 2","active","Standard","3 h ago"],
  ["Accountant (external)","Year-end and VAT","accountant@practice.example","—","external","External","6 days ago"]
];
const ROLE_LEVELS = ["Admin","Manager","Standard","External"];
const PERM_KEYS = [["view","View records"],["edit","Edit records"],["approve","Approve payments"]];
const GRANT_DEFS = [
  ["view","View records","Read anything in scope"],
  ["edit","Edit records","Create and change records"],
  ["approve","Approve decisions","Say yes to parked work"],
  ["pay","Release payments","Send money out"],
  ["export","Export data","Download and share out"],
  ["agents","Manage agents","Create and grant agents"],
  ["settings","Change settings","Modules, roles, integrations"],
  ["audit","Read the audit log","Every action, everyone"]
];
const ROLE_SCOPES = ["All records","Their surgery","Assigned only"];
const DEFAULT_PERMS = {Admin:{view:true,edit:true,approve:true}, Manager:{view:true,edit:true,approve:true},
  Standard:{view:true,edit:true,approve:false}, External:{view:true,edit:false,approve:false}};
const INTEGRATIONS = [
  {name:"Coincidental", blurb:"Reported practice management software: clinical notes, diary, patient data, payments, communications. Discovery / data access to validate. No live connection.", tint:"#38cfd0", status:"discovery", statusKind:"warn",
   glyph:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3",
   lastSync:"Demo snapshot only", usage:"Data access to validate", auth:"To confirm", scopes:[]},
  {name:"Google Sheets", blurb:"Current process — export/import to validate.", tint:"#0e9f6e", status:"to validate", statusKind:"off",
   glyph:"M6 3.5h9l3.5 3.5v13.5H6Z M15 3.5V7h3.5 M9 11h6 M9 14.5h6 M9 18h6 M12 11v7",
   lastSync:"—", usage:"Export/import to validate", auth:"—", scopes:[]},
  {name:"Point of sale", blurb:"Provider to confirm.", tint:"#e6c78a", status:"provider to confirm", statusKind:"off",
   glyph:"M4.5 6.5h15a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z M3.5 10h17 M7 14.5h3.5",
   lastSync:"—", usage:"—", auth:"—", scopes:[]},
  {name:"Payment links / Apple Pay / Google Pay", blurb:"Proposed — mock checkout only.", tint:"#8fa6ff", status:"proposed", statusKind:"off",
   glyph:"M3.5 12 20.5 4 16 20l-3.4-6.6L3.5 12Z",
   lastSync:"—", usage:"Mock checkout only", auth:"—", scopes:[]},
  {name:"Patient financing", blurb:"Provider to confirm.", tint:"#c8b4f0", status:"provider to confirm", statusKind:"off",
   glyph:"M4 19.5h16 M6.5 16.5l4-4.5 3 2.8 5.2-6.3 M15.2 8.5h3.5V12",
   lastSync:"—", usage:"—", auth:"—", scopes:[]},
  {name:"Email/SMS", blurb:"Draft and approval only — provider to validate.", tint:"var(--accent)", status:"drafts only", statusKind:"off",
   glyph:"M4 7.2 12 13 20 7.2 M4 7.2v10.6h16V7.2 M4 7.2 8.5 4h7L20 7.2",
   lastSync:"—", usage:"Drafts wait for approval", auth:"—", scopes:[]},
  {name:"Accounting", blurb:"No package confirmed — CSV export for accountant.", tint:DIM, status:"CSV export", statusKind:"off",
   glyph:"M4 6h16 M4 12h16 M4 18h16 M9 3.5v17",
   lastSync:"—", usage:"CSV export for accountant", auth:"—", scopes:[]}
];

/* Background catalogue. Each entry is pure CSS so a tile is the real thing at
   thumbnail size, not a picture of it. */
const BG_DEFS = [
  {id:"bloom", name:"Bloom", cat:"Signature",
   css:"background:radial-gradient(60% 48% at 50% 34%, var(--accent-faint), transparent 72%), radial-gradient(44% 38% at 16% 84%, rgba(255,255,255,.05), transparent 70%)",
   thumb:"background:radial-gradient(62% 58% at 46% 34%, var(--accent-soft), transparent 74%), radial-gradient(50% 46% at 82% 84%, rgba(255,255,255,.08), transparent 72%), var(--surface-2)"},
  {id:"mist", name:"Mist", cat:"Signature",
   css:"background:radial-gradient(52% 44% at 24% 22%, rgba(255,255,255,.07), transparent 70%), radial-gradient(56% 46% at 80% 76%, rgba(255,255,255,.05), transparent 72%)",
   thumb:"background:radial-gradient(58% 52% at 24% 22%, rgba(255,255,255,.16), transparent 72%), radial-gradient(60% 54% at 82% 78%, rgba(255,255,255,.10), transparent 74%), var(--surface-2)"},
  {id:"grid", name:"Grid", cat:"Signature",
   css:"background-image:linear-gradient(var(--border) 1px, transparent 1px),linear-gradient(90deg, var(--border) 1px, transparent 1px);background-size:56px 56px;mask-image:radial-gradient(62% 56% at 50% 46%, #000, transparent 78%);-webkit-mask-image:radial-gradient(62% 56% at 50% 46%, #000, transparent 78%)",
   thumb:"background-color:var(--surface-2);background-image:linear-gradient(var(--border-strong) 1px, transparent 1px),linear-gradient(90deg, var(--border-strong) 1px, transparent 1px);background-size:14px 14px"},
  {id:"none", name:"None", cat:"Signature", css:"", thumb:"background:var(--surface-2)"},

  {id:"aurora", name:"Aurora", cat:"Gradient",
   css:"background:radial-gradient(70% 52% at 18% 8%, var(--bloom-a), transparent 66%), radial-gradient(64% 48% at 84% 22%, var(--bloom-b), transparent 68%), radial-gradient(70% 60% at 50% 104%, var(--bloom-c), transparent 70%);filter:blur(24px)",
   thumb:"background:radial-gradient(72% 60% at 16% 6%, var(--bloom-a), transparent 68%), radial-gradient(66% 54% at 86% 24%, var(--bloom-b), transparent 70%), radial-gradient(74% 66% at 50% 108%, var(--bloom-c), transparent 72%), var(--surface-2)"},
  {id:"horizon", name:"Horizon", cat:"Gradient",
   css:"background:linear-gradient(180deg, transparent 0%, var(--accent-faint) 58%, transparent 100%), radial-gradient(90% 40% at 50% 72%, var(--accent-soft), transparent 70%)",
   thumb:"background:linear-gradient(180deg, var(--surface-2) 0%, var(--accent-faint) 58%, var(--surface-2) 100%), radial-gradient(90% 44% at 50% 74%, var(--accent-soft), transparent 70%)"},
  {id:"dusk", name:"Dusk", cat:"Gradient",
   css:"background:linear-gradient(200deg, var(--bloom-c) -10%, transparent 46%), linear-gradient(20deg, var(--bloom-b) -10%, transparent 52%);opacity:.5",
   thumb:"background:linear-gradient(200deg, var(--bloom-c) -12%, transparent 48%), linear-gradient(20deg, var(--bloom-b) -12%, transparent 54%), var(--surface-2)"},
  {id:"ember", name:"Ember", cat:"Gradient",
   css:"background:radial-gradient(60% 70% at 84% 96%, var(--bloom-a), transparent 64%), radial-gradient(50% 60% at 10% 96%, var(--bloom-c), transparent 66%)",
   thumb:"background:radial-gradient(64% 76% at 84% 100%, var(--bloom-a), transparent 66%), radial-gradient(54% 66% at 8% 100%, var(--bloom-c), transparent 68%), var(--surface-2)"},

  {id:"mesh", name:"Mesh", cat:"Abstract",
   css:"background-image:radial-gradient(var(--border-strong) 1px, transparent 1px);background-size:22px 22px;mask-image:radial-gradient(70% 62% at 50% 46%, #000, transparent 76%);-webkit-mask-image:radial-gradient(70% 62% at 50% 46%, #000, transparent 76%)",
   thumb:"background-color:var(--surface-2);background-image:radial-gradient(var(--border-strong) 1px, transparent 1px);background-size:8px 8px"},
  {id:"contour", name:"Contour", cat:"Abstract",
   css:"background:repeating-radial-gradient(circle at 30% 110%, transparent 0 22px, var(--border) 22px 23px);mask-image:radial-gradient(80% 70% at 40% 80%, #000, transparent 78%);-webkit-mask-image:radial-gradient(80% 70% at 40% 80%, #000, transparent 78%)",
   thumb:"background:repeating-radial-gradient(circle at 26% 116%, var(--surface-2) 0 9px, var(--border-strong) 9px 10px)"},
  {id:"weave", name:"Weave", cat:"Abstract",
   css:"background:repeating-linear-gradient(48deg, transparent 0 16px, var(--border) 16px 17px), repeating-linear-gradient(-48deg, transparent 0 16px, var(--border) 16px 17px);opacity:.7",
   thumb:"background-color:var(--surface-2);background-image:repeating-linear-gradient(48deg, transparent 0 7px, var(--border-strong) 7px 8px), repeating-linear-gradient(-48deg, transparent 0 7px, var(--border-strong) 7px 8px)"},
  {id:"halo", name:"Halo", cat:"Abstract",
   css:"background:repeating-radial-gradient(circle at 50% 50%, transparent 0 46px, var(--accent-line) 46px 47px);mask-image:radial-gradient(60% 60% at 50% 50%, #000, transparent 72%);-webkit-mask-image:radial-gradient(60% 60% at 50% 50%, #000, transparent 72%)",
   thumb:"background:repeating-radial-gradient(circle at 50% 50%, var(--surface-2) 0 11px, var(--accent-line) 11px 12px)"},
  {id:"drift", name:"Drift", cat:"Abstract",
   css:"background:conic-gradient(from 210deg at 32% 38%, var(--bloom-b), transparent 38%), conic-gradient(from 20deg at 76% 70%, var(--bloom-a), transparent 34%);filter:blur(30px);opacity:.6",
   thumb:"background:conic-gradient(from 210deg at 32% 38%, var(--bloom-b), transparent 38%), conic-gradient(from 20deg at 76% 70%, var(--bloom-a), transparent 34%), var(--surface-2)"},
  {id:"scan", name:"Scanlines", cat:"Abstract",
   css:"background:repeating-linear-gradient(0deg, var(--border) 0 1px, transparent 1px 7px);mask-image:linear-gradient(180deg, #000, transparent 88%);-webkit-mask-image:linear-gradient(180deg, #000, transparent 88%)",
   thumb:"background-color:var(--surface-2);background-image:repeating-linear-gradient(0deg, var(--border-strong) 0 1px, transparent 1px 5px)"}
];

const THEMES = [
  {id:"dark", label:"Dark", group:"Dark", bg:"#0b0c0b", surface:"#1a1c19", ink:"#f2f3ef", accent:"#c8f04b"},
  {id:"indigo", label:"Indigo", group:"Dark", bg:"#0a0b13", surface:"#1a1b26", ink:"#f0f1fa", accent:"#8b93ff"},
  {id:"slate", label:"Slate", group:"Dark", bg:"#100e0c", surface:"#211c17", ink:"#f4f0ea", accent:"#e8a14a"},
  {id:"plum", label:"Plum", group:"Dark", bg:"#100a10", surface:"#20151f", ink:"#f6eef4", accent:"#f077b0"},
  {id:"ember", label:"Ember", group:"Dark", bg:"#0b0b0b", surface:"#1c1714", ink:"#f7f3ef", accent:"#f4561a"},
  {id:"harbour", label:"Practice dark", group:"Dark", bg:"#0b0e10", surface:"#13171a", ink:"#f3f5f4", accent:"#5fbfb4"},
  {id:"cargo", label:"Cargo", group:"Dark", bg:"#0a0a0a", surface:"#1a1c1a", ink:"#f2f5f2", accent:"#4ade80"},
  {id:"ocean", label:"Ocean", group:"Dark", bg:"#080e12", surface:"#141f25", ink:"#eaf4f8", accent:"#4fd4d0"},
  {id:"graphite", label:"Graphite", group:"Dark", bg:"#111112", surface:"#212124", ink:"#f4f4f5", accent:"#f4f4f5"},
  {id:"light", label:"Cream", group:"Light", bg:"#f4f2ed", surface:"#ffffff", ink:"#16181c", accent:"#0071e3"},
  {id:"warm", label:"Warm paper", group:"Light", bg:"#faf5ec", surface:"#fffdf9", ink:"#2a2016", accent:"#c9683f"},
  {id:"mist", label:"Practice light", group:"Light", bg:"#F6F8F7", surface:"#ffffff", ink:"#172B32", accent:"#176B70"},
  {id:"sand", label:"Sand", group:"Light", bg:"#f6f1e6", surface:"#fffdf7", ink:"#221d12", accent:"#7d5fd6"}
];

const ADMIN_ICONS = {
  people:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9",
  teams:"M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M2.6 19.6c.8-2.8 3.2-4.4 6.4-4.4s5.6 1.6 6.4 4.4 M17 15.4c2.2.4 3.7 1.8 4.3 4.2",
  structure:"M4.5 20V6.4A1.4 1.4 0 0 1 5.9 5h6.2a1.4 1.4 0 0 1 1.4 1.4V20 M13.5 10.5h4.6A1.4 1.4 0 0 1 19.5 12v8 M3 20h18 M7.5 8.5h2.5 M7.5 12h2.5",
  shield:"M12 3.6 19.5 6v6.1c0 4-3.1 6.9-7.5 8.3-4.4-1.4-7.5-4.3-7.5-8.3V6L12 3.6Z M9.2 12.2l2 2 3.6-3.7",
  agent:"M2 12h4l2.5-6 3.5 12 3-8 2 2h5",
  flow:"M18.5 8.5A5 5 0 0 0 8.9 7.3 3.8 3.8 0 0 0 6 14.6 M8 17.5l3.2 3.2 M11.2 20.7l3.2-3.2 M11.2 20.7V9.6",
  plug:"M9 3.5v5 M15 3.5v5 M6.5 8.5h11v3a5.5 5.5 0 0 1-11 0v-3Z M12 17v3.5",
  modules:"M6.6 4.4h10.8a2.2 2.2 0 0 1 2.2 2.2v10.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2Z M4.4 9.6h15.2 M9.6 19.6V9.6",
  health:"M3 12.5h3.4l2-5 3 10 2.2-5H21",
  lock:"M6.5 10.5h11a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19v-7a1.5 1.5 0 0 1 1.5-1.5Z M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3",
  audit:"M8 3.5h8l3.5 3.5v13a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5h2Z M9 12h6 M9 16h4",
  brand:"M12 3.5 14.6 9l6.4.6-4.8 4.2 1.4 6.2-5.6-3.3-5.6 3.3 1.4-6.2L3 9.6 9.4 9 12 3.5Z",
  bell:"M6 8.5a6 6 0 0 1 12 0c0 6.5 2.6 8.5 2.6 8.5H3.4S6 15 6 8.5Z M10.3 20.5a1.94 1.94 0 0 0 3.4 0",
  data:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"
};

const ADMIN_CARDS = [
  {id:"people", group:"ORGANISATION", title:"People & access", icon:"people", tint:"#6ad0f0",
   blurb:"Invite, suspend and offboard the people who use Pulse.",
   tags:["7 staff","1 external","1 site"], badge:"Demo", badgeKind:"warn",
   footer:"Staff list is synthetic demo data", action:"Review people",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Add, invite or remove staff","",""],["Assign roles","Owner · Practice manager · Clinician · Reception · Nurse"],["Assign a manager","Sophie Ryan"],
     ["Set surgeries","Surgery 1 · Surgery 2"],["Suspend accounts","0 suspended"],["View last login","7 staff tracked"]]},
  {id:"teams", group:"ORGANISATION", title:"Roles & permissions", icon:"shield", tint:"var(--accent)",
   blurb:"Role templates, and a preview of what each person would reach.",
   tags:["6 roles","Simulated previews","3 scopes"],
   heroLabel:"THE QUESTION THIS ANSWERS", heroAction:"Show me what someone can access",
   heroText:"Pick a person and preview what their role would reach. In this demo these are simulated previews, not security enforcement.",
   footer:"Previews are simulated, not enforced", action:"Open preview",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Roles","Owner · Practice manager · Clinician · Reception · Nurse · Accountant"],["View, edit and export access","per role (simulated)"],
     ["Restrict by surgery or assigned work","3 scopes"],["Set approval owners","David O'Malley"],["Preview Pulse as another user","simulated"]]},
  {id:"structure", group:"ORGANISATION", title:"Practice structure", icon:"structure", tint:"#f0c04b",
   blurb:"Who works where, and when the practice is open.",
   tags:["1 site","2 surgeries","EUR"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Practice details","Dental Practice OS (provisional name)"],["Owner","David O'Malley"],["Staff","7"],["Surgeries","Surgery 1 · Surgery 2"],
     ["Sites","1"],["Opening hours","To confirm"],["Holidays","Irish public holidays (assumption)"],
     ["Default currency and timezone","EUR · Europe/Dublin (assumption)"]]},

  {id:"agents", group:"CONTROL", title:"Agents & AI controls", icon:"agent", tint:"var(--accent)",
   blurb:"What agents may read, what they may draft, and where they must stop.",
   tags:["7 agents","Drafts only","No clinical advice"],
   heroLabel:"GLOBAL CONTROL", heroAction:"Pause every agent",
   heroText:"One switch stops every agent. Agents draft and flag; a person approves anything that leaves Pulse. No agent diagnoses, triages or writes clinical protocols.",
   footer:"Anything with an effect waits for a yes", action:"Review limits",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Approved agent roles","7 in this demo"],["Which data agents can read","by role (simulated)"],
     ["Which actions agents can take","read · draft"],["Approval before any send","all drafts", true],
     ["Clinical content","owner approval only", true],["Agent memory and retention","to define"]]},
  {id:"wf", group:"CONTROL", title:"Workflow controls", icon:"flow", tint:"#9d8cf5",
   blurb:"The guardrails for anything that runs on a schedule.",
   tags:["Managers only","Approval gates","Retry twice"],
   footer:"Recurring runs live in Work, on the Calendar", action:"Open Work",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Who can create workflows","Owner and practice manager"],["Maximum autonomy","proposes, never sends", true],
     ["Approval rules","reminders and SOP publishing"],["Failure handling","retry twice, then notify"],
     ["Usage limits","to define"],["Global pause","all workflows", true],["Default notification settings","inbox only"]]},
  {id:"notif", group:"CONTROL", title:"Notifications", icon:"bell", tint:"#f0994b",
   blurb:"Which events reach people, on which channel, and when not to.",
   tags:["Inbox","Email drafts","Quiet 19:00–07:30"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Which events trigger notifications","to define"],["Email","drafts only", true],["SMS","drafts only", false],
     ["Mobile push","", false],["In-app","", true],["Escalation rules","after 4 hours unread"],
     ["Quiet hours","19:00–07:30"],["Daily summary","07:30 morning briefing"]]},

  {id:"integrations", group:"SYSTEMS", title:"Integrations", icon:"plug", tint:"#6ad0f0",
   blurb:"Practice software, payments and messaging, and what still needs validating.",
   tags:["0 live","1 in discovery","6 to confirm"], badge:"0 live", badgeKind:"warn",
   footer:"No live connections in this demo", action:"Review",
   listLabel:"CONNECTIONS",
   rows:[["Coincidental","discovery · data access to validate"],["Google Sheets","export/import to validate"],["Point of sale","provider to confirm"],
     ["Payment links / Apple Pay / Google Pay","mock checkout only"],["Patient financing","provider to confirm"],["Email/SMS","draft and approval only"],["Accounting","CSV export for accountant"]]},
  {id:"modules", group:"SYSTEMS", title:"Modules & configuration", icon:"modules", tint:"#f0c04b",
   blurb:"Turn modules on, and make Pulse speak the practice's own words.",
   tags:["Demo modules","2 renamed terms"],
   heroLabel:"TERMINOLOGY", heroAction:"Edit terminology",
   heroText:"Organisation reads as Practice, and Person reads as Patient where it applies, everywhere in the interface, including what Helios says back to you.",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Enable or disable modules","demo set"],["Rename terminology","2 overridden"],
     ["Custom fields","to define"],["Statuses","booked · attended · cancelled · DNA"],["Record types","patient, appointment, visit, SOP, invoice, payment"],
     ["Required information","per record type"],["Form layouts","to define"]]},
  {id:"health", group:"SYSTEMS", title:"Data health", icon:"health", tint:"#e2705c",
   blurb:"What looks wrong in the demo data, and the suggested fix.",
   tags:["5 issue types","Synthetic data"], badge:"6 recalls", badgeKind:"warn",
   footer:"Demo snapshot, 27 Nov 2026", action:"Review",
   listLabel:"ISSUES FOUND",
   trend:[22,20,19,18,16,15,14],
   bySeverity:[["High","2",RED],["Medium","7",AMBER],["Low","5",DIM]],
   issues:[["Daily close difference","1","high","€50 between observed and ledger (CASH-050)","Review"],
     ["Record finalisation outstanding","1","high","VIS-207 waiting on the clinician","Review"],
     ["Recalls needing review","6","medium","Recall date set but details need a person to check","Review"],
     ["Missing SOP acknowledgements","2","low","SOP-003 v1.2 not yet acknowledged","Remind"],
     ["Possible duplicate patients","3","low","Same name and phone tail, to check by hand","Review"]],
   rows:[]},

  {id:"security", group:"GOVERNANCE", title:"Security", icon:"lock", tint:"#8fa6ff",
   blurb:"What a production build would need. Nothing here is a certification.",
   tags:["To validate","Not in production"], badge:"To validate", badgeKind:"warn",
   footer:"Production requirements, not current state", action:"Review",
   listLabel:"PRODUCTION REQUIREMENTS",
   rows:[["Access controls","to validate", false],["Encryption at rest and in transit","to validate", false],
     ["Single sign-on","to validate"],["Two-factor authentication","to validate"],["Active sessions","demo only"],
     ["Backup and restore","to validate"],["Security alerts","to define"],["API keys","none issued"]]},
  {id:"audit", group:"GOVERNANCE", title:"Audit log", icon:"audit", tint:"#9d8cf5",
   blurb:"Who changed what. In this demo the log is illustrative.",
   tags:["Illustrative","Retention to define"],
   footer:"Audit requirements to validate for production", action:"Export",
   listLabel:"WHAT WOULD BE RECORDED",
   rows:[["Permission changes","to validate"],["Staff access","to validate"],["Data exports","to validate"],
     ["Integration changes","to validate"],["Agent drafts and approvals","to validate"],["Deleted records","to validate"],["Admin changes","to validate"]]},
  {id:"datamgmt", group:"GOVERNANCE", title:"Data management", icon:"data", tint:"#5fe0a8",
   blurb:"Retention, data rights, migration and the processing agreement, all to validate.",
   tags:["To validate","Synthetic data"],
   footer:"No real patient data in this build", action:"Review",
   listLabel:"PRODUCTION REQUIREMENTS",
   rows:[["Import data","CSV (to validate)"],["Export data","CSV for accountant"],["Backup and restore","to validate"],
     ["Retention policy","to validate"],["Data subject rights","to validate"],
     ["Migration from current software","to validate"],["Data processing agreement","to validate"]]},

  {id:"brand", group:"EXPERIENCE", title:"Branding", icon:"brand", tint:"var(--accent)",
   blurb:"Monogram, accent colour, templates and how agents appear.",
   tags:["Deep teal accent","Monogram DP"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Practice logo","none yet · monogram DP"],["Pulse accent colour","deep teal #176B70"],
     ["Email templates","drafts only"],["Document templates","2"],["Agent appearance","12 faces · 6 shells"],
     ["Patient-facing portal branding","not in this demo", false]]},
  {id:"appearance", group:"EXPERIENCE", title:"Appearance & themes", icon:"brand", tint:"#6ad0f0",
   blurb:"Pick a light or dark theme for how Pulse looks to you.",
   tags:["8 themes","4 dark","4 light"],
   listLabel:"THEMES", rows:[]}
];

const ADMIN_GROUPS = [
  ["ORGANISATION", "repeat(3,1fr)"],
  ["CONTROL", "repeat(3,1fr)"],
  ["SYSTEMS", "repeat(3,1fr)"],
  ["GOVERNANCE", "repeat(3,1fr)"],
  ["EXPERIENCE", "repeat(3,1fr)"]
];

/* ---- activity feeds ---- */
const SRC_TINT = {Pulse:"var(--accent)", Agent:"var(--accent)", "Front desk":"#f0c04b", Diary:"#6ad0f0",
  Finance:"#5fe0a8", "Coincidental (demo snapshot)":"#8fa6ff"};
const SRC_ABBR = {Pulse:"PL", Agent:"AI", "Front desk":"FD", Diary:"DY", Finance:"FN", "Coincidental (demo snapshot)":"CO"};

const DATA_EVENTS = [
  ["Enquiry created","Chloe created enquiry ENQ-064 for Niamh Murphy from a Google Search call.","Chloe Brennan","ENQ-064","Front desk","completed"],
  ["Appointment cancelled","APT-1127 cancelled, Fri 14:15–15:00 in Surgery 2. 45 minutes released.","Front desk","APT-1127","Diary","completed"],
  ["Diary snapshot loaded","Today's 14 booked appointments read from the demo snapshot.","Demo import","Surgery 1 · Surgery 2","Coincidental (demo snapshot)","completed"],
  ["Payment posted","Card payment of €120 posted against a hygiene visit.","Chloe Brennan","PAT-1086","Finance","completed"],
  ["Daily close counted","DC-2026-11-27 counted €1,850 observed against €1,800 on the ledger.","Sophie Ryan","DC-2026-11-27","Finance","completed"],
  ["Enquiry created","Chloe created enquiry ENQ-063 from a referral.","Chloe Brennan","ENQ-063","Front desk","completed"],
  ["Recall date set","Clinician-set recall date recorded for Aoife Kelly. Waiting on review.","Sarah Walsh","PAT-1091","Diary","completed"],
  ["Review request logged","Review request queued after an attended visit. 5 pending this month.","Front desk","PAT-1042","Front desk","completed"],
  ["Snapshot field unmapped","Two diary fields in the demo snapshot have no mapping yet. Data access to validate.","Demo import","Coincidental","Coincidental (demo snapshot)","failed"]
];

const PEOPLE_EVENTS = [
  ["Sophie assigned an acknowledgement","SOP-003 v1.2 acknowledgement assigned to the two staff still outstanding.","Sophie Ryan","SOP-003","Pulse","completed"],
  ["Chloe moved a booking","Liam Doyle's check-up moved to Tuesday 09:30 at his request.","Chloe Brennan","PAT-1086","Diary","completed"],
  ["David reviewed the briefing","Morning briefing opened and two items assigned.","David O'Malley","Briefing","Pulse","completed"],
  ["Sophie uploaded a file","Booking rules sheet refreshed for both surgeries.","Sophie Ryan","Booking rules","Pulse","completed"],
  ["Chloe edited contact details","Email corrected so the recall reminder draft stops bouncing.","Chloe Brennan","PAT-1042","Front desk","completed"],
  ["Sarah completed a hygiene visit","VIS-207 visit attended. Record finalisation still outstanding.","Sarah Walsh","VIS-207","Diary","awaiting"],
  ["SOP v1.3 sent for approval","SOP-003 v1.3 operational checklist sent to David for approval.","Sophie Ryan","SOP-003","Pulse","awaiting"],
  ["Cash item queried","Sophie is checking CASH-050 against the €50 close difference.","Sophie Ryan","DC-2026-11-27","Finance","awaiting"]
];

const AI_EVENTS = [
  ["Booking Agent flagged a released slot","14:15 slot released (APT-1127, 45 min, Surgery 2). Waitlist match suggested for staff.","Booking Agent","APT-1127","Agent","working"],
  ["Finance Agent detected €50 difference","Daily close DC-2026-11-27 is €50 out. Review proposed to Sophie, nothing posted.","Finance Agent","DC-2026-11-27","Agent","awaiting"],
  ["Recall Agent held 6 reminders","6 of 18 recalls need review before any reminder is drafted.","Recall Agent","18 recalls","Agent","awaiting"],
  ["Helios prepared the briefing","Owner's daily overview written and filed.","Helios","Briefing","Agent","working"],
  ["Ops Watchdog flagged a missing sign-off","VIS-207 clinician record finalisation outstanding.","Ops Watchdog","VIS-207","Agent","working"],
  ["SOP & Adoption Agent chased acknowledgements","Two staff have not acknowledged SOP-003 v1.2.","SOP & Adoption Agent","SOP-003","Agent","working"],
  ["Practice Growth Agent summarised sources","64 enquiries, 41 booked (64.1%). Google Search leads on volume.","Practice Growth Agent","Enquiries","Agent","working"],
  ["Briefing Agent posted the morning brief","Four items need attention today.","Briefing Agent","David O'Malley","Pulse","completed"]
];

const STREAM_DEFS = [
  {id:"data", title:"New data", sub:"Information entering Pulse", pool:DATA_EVENTS, every:3200,
   tint:"#6ad0f0", icon:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"},
  {id:"people", title:"Employee activity", sub:"Decisions people made", pool:PEOPLE_EVENTS, every:6400,
   tint:"#f0c04b", icon:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9"},
  {id:"ai", title:"AI activity", sub:"Agents at work", pool:AI_EVENTS, every:4600,
   tint:"var(--accent)", icon:"M2 12h4l2.5-6 3.5 12 3-8 2 2h5"}
];

const NAV = [
  {label:"Home", icon:"helios", page:"Home"},
  {label:"Agents", icon:"navAgents", page:"Agents"},
  {label:"Dashboard", icon:"navDash", page:"Dashboard", dot:true},
  {label:"Front Desk", icon:"navFrontDesk", page:"Front Desk"},
  {label:"Diary", icon:"navDiary", page:"Diary"},
  {label:"Patients", icon:"navPatients", page:"Patients"},
  {label:"Clinical Operations", icon:"navClinical", page:"Clinical Operations"},
  {label:"Growth & Retention", icon:"navGrowth", page:"Growth & Retention"},
  {label:"Finance", icon:"navFinance", page:"Finance"},
  {label:"Work", icon:"navWork", page:"Work"},
  {label:"Records", icon:"navRecords", page:"Records"},
  {label:"Activity", icon:"pulseLine", page:"Activity", dot:true}
];

/* Inbox items follow the real InboxItem shape: what happened, why it matters, what I can do. */
const ITEMS = {
  po:{kind:"Approval", importance:"high", icon:ICONS.approvals, age:"40m",
    title:"Publish SOP-003 v1.3 (operational checklist)",
    why:"Requested by Sophie Ryan. SOP versions need the owner's approval before they are published.",
    detail:"v1.3 changes the operational checklist only: room turnaround and front-desk steps around hygiene appointments. Clinical content is not written or approved by Pulse. Approving publishes v1.3 and asks staff to acknowledge it.",
    actionLabel:"Review and approve", secondaryLabel:"Request changes", group:"Approvals",
    fields:[{k:"Provider",v:"core.approvals"},{k:"Requested by",v:"Sophie Ryan"},{k:"Owner approval",v:"David O'Malley"},{k:"Record",v:"SOP-003 v1.3"}],
    history:[{when:"Today 10:00",text:"Sophie Ryan submitted v1.3 for approval"},{when:"Today 10:00",text:"Routed to David O'Malley as SOP owner"}]},
  sync:{kind:"Alert", importance:"critical", icon:ICONS.health, age:"10m",
    title:"Daily close DC-2026-11-27 is €50 out",
    why:"€1,850 observed against €1,800 on the ledger, receipts to the 10:30 cutoff. One cash item, CASH-050, looks unrecorded.",
    detail:"The Finance Agent flagged the difference and proposed a review. It has not posted, charged or refunded anything. Sophie Ryan owns the close.",
    actionLabel:"Open daily close", secondaryLabel:"Snooze", group:"Alerts",
    fields:[{k:"Provider",v:"core.notifications"},{k:"Close",v:"DC-2026-11-27"},{k:"Difference",v:"€50"},{k:"Owner",v:"Sophie Ryan"}],
    history:[{when:"Today 10:30",text:"Close counted at the 10:30 cutoff"},{when:"Today 10:32",text:"Finance Agent flagged CASH-050 for review"}]},
  visit:{kind:"Task", importance:"high", icon:ICONS.visits, age:"25m",
    title:"14:15 slot released (APT-1127, 45 min, Surgery 2)",
    why:"APT-1127 was cancelled this morning, leaving 45 minutes free in Surgery 2 this afternoon.",
    detail:"The Booking Agent suggested waitlist matches that fit the booking rules. A person at the front desk confirms any booking; the agent does not book, diagnose or triage.",
    actionLabel:"Review waitlist match", secondaryLabel:"Leave free", group:"Work",
    fields:[{k:"Provider",v:"diary.released"},{k:"Appointment",v:"APT-1127"},{k:"Slot",v:"Fri 14:15–15:00"},{k:"Surgery",v:"Surgery 2"}],
    history:[{when:"Today 10:05",text:"APT-1127 cancelled by the patient"},{when:"Today 10:06",text:"Booking Agent suggested waitlist matches"}]},
  auto:{kind:"Alert", importance:"normal", icon:ICONS.autos, age:"3h",
    title:"6 of 18 recalls need review before any reminder",
    why:"Recall dates are set by clinicians. Six have details a person needs to check before a reminder is drafted.",
    detail:"The Recall Agent drafted neutral reminders for the other 12 and is holding them for review. Nothing has been sent.",
    actionLabel:"Review recalls", secondaryLabel:"Later", group:"Automations",
    fields:[{k:"Automation",v:"Recall queue review"},{k:"Due",v:"18 recalls"},{k:"Need review",v:"6"},{k:"Sent",v:"0"}],
    history:[{when:"Today 07:30",text:"Recall queue built from clinician-set dates"},{when:"Today 07:31",text:"6 held for review"}]},
  task:{kind:"Task", importance:"normal", icon:ICONS.work, age:"1d",
    title:"VIS-207 clinician record finalisation outstanding",
    why:"The 26 Nov hygiene appointment (SOP-003 v1.2) has no finalised record yet.",
    detail:"Only the treating clinician can finalise the record. Pulse tracks that it is outstanding; it does not write clinical notes.",
    actionLabel:"Open record", secondaryLabel:"Remind", group:"Work",
    fields:[{k:"Provider",v:"core.tasks"},{k:"Visit",v:"VIS-207"},{k:"Assignee",v:"Sarah Walsh"},{k:"Priority",v:"normal"}],
    history:[{when:"26 Nov 17:00",text:"Visit attended, record left open"},{when:"Today 07:30",text:"Flagged by Ops Watchdog"}]}
};
const ORDER = ["sync","po","visit","auto","task"];

const ANSWERS = {
  credit:{tool:"core_search", effect:"read",
    text:"Today's diary has 14 booked appointments using 570 of 720 chair minutes (79.2%), so 150 minutes are free. The biggest gap is the 45-minute slot at 14:15 in Surgery 2 released by APT-1127.",
    cols:["Surgery","Booked","Free","Gap"],
    rows:[["Surgery 1","290 min","70 min","—"],["Surgery 2","280 min","80 min","14:15, 45 min"],["Total","570 min","150 min","79.2% used"]],
    actions:[["Review waitlist match",1],["Open Diary",0]]},
  jobs:{tool:"core_tasks_find", effect:"read",
    text:"Four things need attention today: the €50 daily close difference, the released 14:15 slot, 6 of 18 recalls waiting on review, and VIS-207's record finalisation with Sarah Walsh.",
    cols:["Item","Record","Owner","Status"],
    rows:[["Close difference","DC-2026-11-27","Sophie Ryan","€50 out"],["Released slot","APT-1127","Front desk","45 min free"],["Record finalisation","VIS-207","Sarah Walsh","outstanding"]],
    actions:[["Open the attention list",1],["Open Work",0]]},
  chase:{tool:"core_email_draft", effect:"write", confirm:true,
    confirmSummary:"Draft one neutral reminder to the two staff who have not acknowledged SOP-003 v1.2. Draft only; nothing is sent without approval.",
    text:"Drafted. Sending is a write tool, so I have not sent it. The draft is stored with a hash of the exact arguments, and confirming replays those stored arguments rather than anything from your yes.",
    actions:[["Confirm and send (simulated)",1],["Edit draft",0]]},
  sync:{tool:"core_operations_health", effect:"read",
    text:"Daily close DC-2026-11-27 shows €1,850 observed against €1,800 on the ledger, receipts to the 10:30 cutoff. The €50 difference looks like one unrecorded cash item, CASH-050. Sophie Ryan owns the close; nothing has been posted or refunded.",
    actions:[["Open daily close",1],["Assign to Sophie",0]]},
  visits:{tool:"core_search", effect:"read",
    text:"From 1 to 26 November there were 64 enquiries and 41 converted to bookings (64.1%). Of 312 appointments due, 271 were attended, 20 cancelled and 21 were DNAs, a 7.2% DNA rate (21 of 292).",
    cols:["Source","Enquiries","Booked","Conversion"],
    rows:[["Google Search","26","18","69.2%"],["Referral","16","12","75.0%"],["Direct phone","18","9","50.0%"],["Other","4","2","50.0%"]],
    actions:[["Open Growth",1],["Open Bookings",0]]},
  fallback:{tool:"core_search", effect:"read",
    text:"I can answer that from the records you have access to in this demo. Everything is synthetic, everything I reach goes through a registered tool, and I do not give clinical advice.",
    actions:[["Show me what you can do",0]]}
};

// Turns a plain-English filter name into a full dashboard area — the "primitive
// vibe-coding" bit: no real backend, just a seeded generator so the same phrase
// always produces the same numbers, with direction and vocabulary nudged by
// keywords in the text (expansion/growth trends up, risk/issue trends down, a
// region/cost/people/ops/customer word picks which metrics show).
function synthesizeCustomArea(name){
  const trimmed = (name || "").trim();
  if (!trimmed) return null;
  let seed = 0;
  for (let i = 0; i < trimmed.length; i++) seed = (seed * 31 + trimmed.charCodeAt(i)) >>> 0;
  const rnd = (n) => (((seed >>> (n % 24)) ^ (seed << ((n * 7) % 13))) >>> 0) % 997 / 997;
  const low = trimmed.toLowerCase();
  const has = (...words) => words.some(w => low.indexOf(w) > -1);
  const growth = has("expansion","growth","launch","scale","pilot","new site","open","opening","grow");
  const risk = has("risk","issue","delay","problem","complaint","fault","incident","churn","decline");
  const dir = risk ? -1 : (growth ? 1 : (rnd(2) > 0.45 ? 1 : -1));

  let vocab = "generic";
  if (has("scotland","ireland","wales","england","region","dublin","belfast","cork","galway","london","glasgow","edinburgh"))
    vocab = "region";
  else if (has("cost","spend","budget","saving","margin")) vocab = "cost";
  else if (has("staff","hiring","team","recruit","headcount")) vocab = "people";
  else if (has("supplier","stock","inventory","warehouse","fleet")) vocab = "ops";
  else if (has("customer","client","retention","account")) vocab = "customer";

  const V = {
    region:   {labels:["New enquiries","Orders won","Revenue","Site coverage"], unit:"EUR — 30 DAYS"},
    cost:     {labels:["Spend","Cost per job","Savings found","Budget used"], unit:"EUR — 30 DAYS"},
    people:   {labels:["Headcount","Open roles","Time to hire","Retention"], unit:"PEOPLE"},
    ops:      {labels:["Stock cover","Lead time","Stockouts","Reorders raised"], unit:"DAYS"},
    customer: {labels:["Active accounts","Repeat rate","Churn","NPS"], unit:"ACCOUNTS"},
    generic:  {labels:["Volume","Rate","Cost","Coverage"], unit:"ACTIVITY — 30 DAYS"}
  }[vocab];

  const months = ["Sep","Oct","Nov","Dec","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug"];
  let v0 = 40 + Math.floor(rnd(1) * 220);
  const chart = months.map((m, i) => {
    v0 = Math.max(8, Math.round(v0 * (1 + dir * (0.03 + rnd(i + 3) * 0.07))));
    return [m, v0, String(v0)];
  });
  const metrics = V.labels.map((label, i) => {
    const val = 20 + Math.floor(rnd(i + 5) * 400);
    const pct = 2 + Math.round(rnd(i + 9) * 18);
    const up = dir > 0 ? rnd(i + 12) > 0.25 : rnd(i + 12) > 0.7;
    const bars = [0,1,2,3,4,5,6,7,8].map(k => 0.3 + rnd(i * 3 + k) * 0.7);
    return [label, i === 1 ? pct + "%" : String(val), (up ? "+" : "\u2212") + pct + (i === 1 ? "pt" : "%"), up ? "up" : "down", "vs last month", bars];
  });
  const capName = trimmed.replace(/\b\w/g, c => c.toUpperCase());
  const split = [
    [capName + " \u2014 direct", String(Math.round(v0 * 0.5)), "48%", 1],
    ["Existing pipeline", String(Math.round(v0 * 0.3)), "31%", 0],
    ["Everything else", String(Math.round(v0 * 0.2)), "21%", 0]
  ];
  const table = [1,2,3].map(w => [capName + " \u2014 week " + w, String(20 + Math.floor(rnd(20 + w) * 200)),
    (dir > 0 ? "+" : "\u2212") + (3 + Math.floor(rnd(23 + w) * 14)) + "%", "Auto-tagged from records mentioning \u201c" + low + "\u201d"]);
  table.push(["Everything else", String(20 + Math.floor(rnd(30) * 200)), "\u2014", "Baseline"]);
  return {
    id: trimmed, label: capName, color: "var(--accent)", owner: "CUSTOM FILTER",
    description: "Generated from \u201c" + trimmed + "\u201d \u2014 a plain-English filter, not a registered metric set. Refine it and Pulse will tighten this up.",
    kind: "columns", chartTitle: capName + " over time", chartUnit: V.unit,
    chart, splitTitle: "Where \u201c" + low + "\u201d shows up", split,
    tableCols: ["Item","Value","Change","Note"], table,
    metrics, legend: [capName, "Pipeline", "Other"]
  };
}

function pickAnswer(q){
  const s = q.toLowerCase();
  if (/chair|capacity|diary|slot|gap|free|today's appointments/.test(s)) return ANSWERS.credit;
  if (/sop|acknowledg|sign.?off|remind|draft|send/.test(s)) return ANSWERS.chase;
  if (/close|cash|till|mismatch|difference|reconcil|€50/.test(s)) return ANSWERS.sync;
  if (/booking|enquir|convert|conversion|dna|month|source/.test(s)) return ANSWERS.visits;
  if (/attention|today|task|late|overdue|work|change|decision/.test(s)) return ANSWERS.jobs;
  return ANSWERS.fallback;
}

const ORGS = [
  ["Dental Practice OS","Practice","€44,250","1–26 Nov","active"],
  ["Surgery 1","Surgery","290 min","booked today","active"],
  ["Surgery 2","Surgery","280 min","booked today","review"],
  ["Accountant (external)","External","—","—","external"],
  ["Coincidental","Software (discovery)","—","—","review"],
  ["Payment provider","To confirm","—","—","inactive"]
];
const TEAMS = [
  ["Clinicians","3 members","David O'Malley","core:visit:finalise"],
  ["Nurses","2 members","Megan O'Connor","core:task:update"],
  ["Front desk","2 members","Chloe Brennan","core:appointment:edit"],
  ["Management","2 members","Sophie Ryan","all core permissions"]
];
const LOCATIONS = [
  ["Surgery 1","Main site","3 staff","active"],
  ["Surgery 2","Main site","3 staff","active"],
  ["Front desk","Main site","2 staff","active"]
];

const AGENT_DEFS = [
  {id:"briefing", name:"Briefing", shape:"crown-pebble", tint:"#191c1f", state:"complete", role:"Reads the practice every morning and tells David the few things that matter",
   when:"07:32", preview:"four things today. two need you.",
   thread:[
     {kind:"stamp", text:"Today 07:30"},
     {kind:"routine", text:"Ran routine", routine:"Morning briefing"},
     {kind:"agent", text:"morning briefing:", lines:[
       {k:"Diary", v:"14 booked · 570 of 720 min · 45-min gap at 14:15"},
       {k:"Month", v:"DNA rate 7.2% (21 of 292)"},
       {k:"Close", v:"DC-2026-11-27 is €50 out"},
       {k:"Recalls", v:"6 of 18 need review"}]},
     {kind:"agent", text:"two need you today: the SOP-003 v1.3 approval, and a look at the €50 close with sophie. the rest is covered."},
     {kind:"user", text:"put the close on sophie's list"},
     {kind:"agent", text:"done. task created against DC-2026-11-27, assigned to sophie ryan. i'll note the outcome in tomorrow's briefing."}
   ]},
  {id:"ops", name:"Ops Watchdog", shape:"shield", tint:"#241b2e", state:"attention", role:"Watches booking-rule conflicts and missing sign-offs. Never certifies clinical safety",
   when:"07:30", preview:"vis-207 record still not finalised.",
   thread:[
     {kind:"stamp", text:"Today 07:30"},
     {kind:"agent", text:"vis-207, yesterday's hygiene appointment, still has no finalised record. only sarah can finalise it, so i've flagged it to her. i track that it's outstanding, nothing more."},
     {kind:"user", text:"any booking conflicts"},
     {kind:"agent", text:"none against the booking rules today. one thing to check: the released 14:15 slot in surgery 2 needs a person to confirm any rebooking."}
   ]},
  {id:"booking", name:"Booking Agent", shape:"low-dome", tint:"#2b1b1e", state:"working", role:"Suggests rule-eligible slots. Uncertain requests go to staff; no diagnosis or triage",
   when:"10:06", preview:"14:15 slot released. waitlist match suggested.",
   thread:[
     {kind:"stamp", text:"Today 10:06"},
     {kind:"agent", text:"apt-1127 cancelled. that frees 14:15 to 15:00 in surgery 2, 45 minutes. two waitlist entries fit the booking rules for that length."},
     {kind:"user", text:"book the first one"},
     {kind:"agent", text:"i can't book it myself. i've put the match in front of chloe to confirm with the patient. if the request isn't clear-cut it stays with the front desk."}
   ]},
  {id:"recall", name:"Recall Agent", shape:"offset-pebble", tint:"#10282a", state:"waiting", role:"Drafts neutral reminders from clinician-set recall dates, then waits for review",
   when:"07:31", preview:"6 of 18 recalls held for review.",
   thread:[
     {kind:"stamp", text:"Today 07:31"},
     {kind:"agent", text:"18 recalls due. i drafted neutral reminders for 12 and held 6 because a person needs to check the details first, aoife kelly's among them. nothing is sent until someone approves."}
   ]},
  {id:"finance", name:"Finance Agent", shape:"executive-capsule", tint:"#2a2118", state:"attention", role:"Flags close differences and proposes a review. Never charges or refunds on its own",
   when:"10:32", preview:"close is €50 out. review proposed.",
   thread:[
     {kind:"stamp", text:"Today 10:32"},
     {kind:"agent", text:"dc-2026-11-27: €1,850 observed, €1,800 on the ledger, receipts to the 10:30 cutoff. €50 difference. one cash item, cash-050, looks unrecorded."},
     {kind:"user", text:"fix it"},
     {kind:"agent", text:"i won't post or refund anything myself. i've proposed a review to sophie with cash-050 attached. once she records it, the close should balance."}
   ]},
  {id:"growth", name:"Practice Growth Agent", shape:"control-cube", tint:"#16241f", state:"thinking", role:"Reads enquiry sources and conversion. Admin process suggestions only",
   when:"Thu", preview:"64 enquiries, 41 booked. 64.1%.",
   thread:[
     {kind:"stamp", text:"Thursday 17:00"},
     {kind:"agent", text:"1 to 26 nov: 64 enquiries, 41 booked, 64.1%. google search 26 to 18, referral 16 to 12, direct phone 18 to 9, other 4 to 2. phone converts lowest; a same-day callback step might be worth testing. that's a process idea, not a forecast."}
   ]},
  {id:"sop", name:"SOP & Adoption Agent", shape:"glass-visor", tint:"#1b2430", state:"working", role:"Tracks SOP acknowledgements. Never writes or approves clinical protocols",
   when:"Yesterday", preview:"two staff still to acknowledge sop-003 v1.2.",
   thread:[
     {kind:"stamp", text:"Yesterday 16:40"},
     {kind:"agent", text:"sop-003 v1.2 has two acknowledgements outstanding. v1.3, the operational checklist, is with david for approval. i don't touch clinical content, only who has read what."}
   ]}
];

const KPI_DEFS = {
  enquiries:{label:"Enquiries", value:"64", delta:"—", dir:"up", hint:"1–26 Nov"},
  conversion:{label:"Enquiry conversion", value:"64.1%", delta:"—", dir:"up", hint:"41 of 64 booked"},
  dna:{label:"DNA rate", value:"7.2%", delta:"—", dir:"down", hint:"21 of 292"},
  revenue:{label:"Treatment revenue", value:"€44,250", delta:"—", dir:"up", hint:"posted charges, 1–26 Nov"},
  cash:{label:"Cash collections", value:"€42,680", delta:"—", dir:"up", hint:"1–26 Nov"},
  capacity:{label:"Today's chair capacity", value:"79.2%", delta:"—", dir:"up", hint:"570 of 720 min"},
  recall:{label:"Recalls due", value:"18", delta:"—", dir:"up", hint:"6 need review"},
  plans:{label:"Open treatment plans", value:"€18,400", delta:"—", dir:"up", hint:"12 awaiting decision, not revenue"}
};

const ASPECT_DEFS = [
  {id:"sales", label:"Bookings", color:"var(--accent)", owner:"CHLOE BRENNAN", description:"Enquiries turned into bookings, and where they came from. Synthetic demo data.",
   kind:"columns", chartTitle:"Appointments attended by month", chartUnit:"APPOINTMENTS",
   chart:[["Dec",248,"248"],["Jan",262,"262"],["Feb",270,"270"],["Mar",255,"255"],["Apr",281,"281"],["May",276,"276"],["Jun",268,"268"],["Jul",259,"259"],["Aug",284,"284"],["Sep",290,"290"],["Oct",296,"296"],["Nov",271,"271"]],
   splitTitle:"Where bookings came from",
   split:[["Google Search","18","44%",1],["Referral","12","29%",0],["Direct phone","9","22%",0],["Other","2","5%",0]],
   tableCols:["Source","Enquiries","Booked","Conversion"],
   table:[["Google Search","26","18","69.2%"],["Referral","16","12","75.0%"],["Direct phone","18","9","50.0%"],["Other","4","2","50.0%"]],
   metrics:[["Enquiries","64","—","up","1–26 Nov",[.4,.55,.44,.62,.5,.7,.6,.78,1]],
     ["Booked","41","—","up","from enquiries",[.5,.6,.44,.7,.55,.75,.62,.8,.9]],
     ["Conversion","64.1%","—","up","41 of 64",[.6,.58,.62,.6,.66,.64,.7,.68,.74]],
     ["Attended","271","—","up","of 312 due",[.7,.66,.7,.6,.62,.55,.58,.5,.48]]]},
  {id:"development", label:"Front desk", color:"#9fd6f0", owner:"CHLOE BRENNAN", description:"Calls, callbacks, reschedules and the drafts waiting on a person.",
   kind:"rows", rows:[["enquiries logged","64",64],["reminder drafts","12 held",12],["reschedules","20",20],["recalls to review","6",6],["review requests","5 pending",5]], chartTitle:"Front-desk actions by month", chartUnit:"ACTIONS",
   chart:[["Dec",310,"310"],["Jan",334,"334"],["Feb",342,"342"],["Mar",328,"328"],["Apr",356,"356"],["May",349,"349"],["Jun",337,"337"],["Jul",322,"322"],["Aug",351,"351"],["Sep",364,"364"],["Oct",372,"372"],["Nov",318,"318"]],
   splitTitle:"Where the work sits",
   split:[["Enquiries","64","60%",1],["Reschedules","20","19%",0],["Recall review","6","6%",0],["Other","16","15%",0]],
   tableCols:["Queue","Open","Oldest","Owner"],
   table:[["Released slot APT-1127","1","Today","Chloe Brennan"],["Recalls to review","6","3 days","Sophie Ryan"],["Review requests","5","5 days","Chloe Brennan"],["Callbacks","2","Today","Chloe Brennan"]],
   metrics:[["Enquiries","64","—","up","1–26 Nov",[.2,.2,.4,.4,.4,.6,.6,.6,1]],
     ["Reschedules","20","—","up","cancelled",[.4,.44,.5,.5,.6,.6,.7,.8,.9]],
     ["Drafts held","12","—","up","waiting on review",[.5,.55,.6,.58,.66,.7,.72,.8,.86]],
     ["Review requests","5","—","up","pending",[.8,.74,.7,.62,.6,.5,.44,.4,.32]]]},
  {id:"marketing", label:"Growth", color:"#e6c78a", owner:"DAVID O'MALLEY", description:"Enquiry sources and conversion. Admin process suggestions only, no forecasts.",
   kind:"funnel", funnel:[["Enquiries","64","—",64],["Contacted","58","91% of enquiries",58],["Booked","41","64.1% of enquiries",41],["Review requested","5","after attended visits",5]], chartTitle:"Enquiries by month", chartUnit:"ENQUIRIES",
   chart:[["Dec",48,"48"],["Jan",61,"61"],["Feb",58,"58"],["Mar",63,"63"],["Apr",66,"66"],["May",59,"59"],["Jun",55,"55"],["Jul",52,"52"],["Aug",57,"57"],["Sep",68,"68"],["Oct",71,"71"],["Nov",64,"64"]],
   splitTitle:"Where they came from",
   split:[["Google Search","26","41%",1],["Direct phone","18","28%",0],["Referral","16","25%",0],["Other","4","6%",0]],
   tableCols:["Channel","Enquiries","Booked","Conversion"],
   table:[["Google Search","26","18","69.2%"],["Referral","16","12","75.0%"],["Direct phone","18","9","50.0%"],["Other","4","2","50.0%"]],
   metrics:[["Enquiries","64","—","up","1–26 Nov",[.3,.4,.36,.5,.46,.6,.58,.7,.86]],
     ["Booked","41","—","up","from enquiries",[.2,.3,.24,.4,.36,.5,.44,.6,.7]],
     ["Conversion","64.1%","—","up","41 of 64",[.5,.54,.58,.56,.62,.64,.66,.7,.74]],
     ["Review requests","5","—","up","pending",[.8,.76,.7,.66,.6,.56,.5,.46,.4]]]},
  {id:"operations", label:"Clinical ops", color:"#dcded6", owner:"SOPHIE RYAN", description:"Attendance, DNAs, SOP acknowledgements and outstanding sign-offs. Operational only.",
   kind:"stacked", legend:["Attended","Cancelled","DNA"], stacked:[["Dec",[248,18,19]],["Jan",[262,22,24]],["Feb",[270,19,22]],["Mar",[255,21,20]],["Apr",[281,17,23]],["May",[276,20,21]],["Jun",[268,23,19]],["Jul",[259,25,22]],["Aug",[284,18,20]],["Sep",[290,19,23]],["Oct",[296,21,22]],["Nov",[271,20,21]]], chartTitle:"Appointments due by month", chartUnit:"APPOINTMENTS",
   chart:[["Dec",285,"285"],["Jan",308,"308"],["Feb",311,"311"],["Mar",296,"296"],["Apr",321,"321"],["May",317,"317"],["Jun",310,"310"],["Jul",306,"306"],["Aug",322,"322"],["Sep",332,"332"],["Oct",339,"339"],["Nov",312,"312"]],
   splitTitle:"By outcome, 1–26 Nov",
   split:[["Attended","271","87%",1],["Cancelled","20","6%",0],["DNA","21","7%",0]],
   tableCols:["Item","Open","Status","Owner"],
   table:[["SOP-003 v1.2 acknowledgements","2","outstanding","Sophie Ryan"],["SOP-003 v1.3 approval","1","with owner","David O'Malley"],["VIS-207 record finalisation","1","outstanding","Sarah Walsh"],["Booking-rule conflicts","0","clear","Ops Watchdog"]],
   metrics:[["Appointments due","312","—","up","1–26 Nov",[.5,.6,.5,.66,.6,.7,.66,.76,.84]],
     ["DNA rate","7.2%","—","down","21 of 292",[.3,.36,.3,.44,.4,.5,.56,.7,.85]],
     ["Cancelled","20","—","down","1–26 Nov",[.4,.5,.6,.5,.66,.6,.72,.8,.9]],
     ["Sign-offs outstanding","1","—","down","VIS-207",[.8,.78,.8,.76,.78,.74,.76,.72,.7]]]},
  {id:"finance", label:"Finance", color:"#7fd8a4", owner:"SOPHIE RYAN", description:"Posted charges, cash collected and the daily close. Treatment plans are not revenue.",
   kind:"area", chartTitle:"Cash collections by month", chartUnit:"EUR",
   chart:[["Dec",38,"€38k"],["Jan",44,"€44k"],["Feb",46,"€46k"],["Mar",43,"€43k"],["Apr",48,"€48k"],["May",47,"€47k"],["Jun",45,"€45k"],["Jul",44,"€44k"],["Aug",48,"€48k"],["Sep",49,"€49k"],["Oct",51,"€51k"],["Nov",43,"€43k"]],
   splitTitle:"Month to date",
   split:[["Posted charges","€44,250","100%",1],["Cash collected","€42,680","96%",0],["Open treatment plans","€18,400","not revenue",0]],
   tableCols:["Item","Amount","Status","Owner"],
   table:[["Daily close DC-2026-11-27","€50","difference","Sophie Ryan"],["CASH-050","€50","unrecorded","Sophie Ryan"],["Open treatment plans (12)","€18,400","awaiting decision","David O'Malley"],["Accountant export","—","draft CSV","Sophie Ryan"]],
   metrics:[["Treatment revenue","€44,250","—","up","posted charges",[.5,.56,.5,.62,.58,.68,.66,.74,.8]],
     ["Cash collections","€42,680","—","up","1–26 Nov",[.3,.34,.4,.38,.46,.5,.6,.7,.84]],
     ["Open treatment plans","€18,400","—","up","not revenue",[.7,.72,.7,.68,.68,.66,.64,.62,.6]],
     ["Close difference","€50","—","down","DC-2026-11-27",[.4,.44,.42,.5,.52,.6,.62,.7,.76]]]},
  {id:"support", label:"Capacity", color:"#e2705c", owner:"CHLOE BRENNAN", description:"Chair time booked and free, by surgery.",
   kind:"dots", target:40, targetLabel:"Illustrative target: 40 unfilled chair hours a month or fewer", chartTitle:"Unfilled chair hours by month", chartUnit:"HOURS",
   chart:[["Dec",52,"52"],["Jan",44,"44"],["Feb",41,"41"],["Mar",47,"47"],["Apr",38,"38"],["May",40,"40"],["Jun",43,"43"],["Jul",46,"46"],["Aug",39,"39"],["Sep",36,"36"],["Oct",34,"34"],["Nov",37,"37"]],
   splitTitle:"Today by surgery",
   split:[["Surgery 1","290 min","51%",1],["Surgery 2","280 min","49%",0]],
   tableCols:["Slot","Surgery","Length","Status"],
   table:[["Fri 14:15","Surgery 2","45 min","released (APT-1127)"],["Fri 11:30","Surgery 1","60 min","free"],["Fri 16:15","Surgery 1","10 min","free"],["Fri 16:00","Surgery 2","35 min","free"]],
   metrics:[["Chair capacity","79.2%","—","up","today",[.6,.58,.54,.5,.48,.44,.4,.38,.34]],
     ["Booked minutes","570","—","up","of 720",[.5,.54,.56,.6,.6,.66,.7,.74,.8]],
     ["Free minutes","150","—","down","today",[.7,.66,.62,.6,.54,.5,.46,.44,.4]],
     ["Booked appointments","14","—","up","today",[.5,.5,.46,.4,.4,.36,.3,.3,.26]]]}
];

const FILTER_GROUPS = [
  {title:"AREA", items:["Bookings","Front desk","Growth","Clinical ops","Finance","Capacity"]},
  {title:"SPINE", items:["Surgery","Staff","Patient","Appointment","Module"]},
  {title:"TIME", items:["Today","This week","1–26 Nov","Year to date"]}
];

const OPS_DEFS = [
  {id:"o1", name:"Weekly practice summary", kind:"report", owner:"Briefing Agent", ownerKind:"agent", initials:"BR",
   trigger:"Mon, 08:00", triggerKind:"schedule", next:"3 days", last:"Sent to 2 people", status:"healthy", rate:98, on:true,
   what:"Pulls last week's bookings, DNAs, close results and open items into one page for David and Sophie.",
   why:"The Monday huddle started with people reading numbers off different screens.",
   saved:"4 hours a month",
   steps:[["Trigger","Every Monday at 08:00"],["Find","Last week's bookings, DNAs and closes"],["Check","Flag anything that moved noticeably"],["Draft","Write the one-page summary"],["Send","Post to Home for David and Sophie"]],
   runs:[["Mon 08:00","1m 02s","ok","2 recipients","€0.03"],["Mon 16 Nov 08:00","58s","ok","2 recipients","€0.03"],["Mon 9 Nov 08:00","1m 05s","ok","2 recipients","€0.03"]]},
  {id:"o2", name:"Appointment reminders draft", kind:"automation", owner:"Booking Agent", ownerKind:"agent", initials:"BA",
   trigger:"Daily, 16:00", triggerKind:"schedule", next:"Today 16:00", last:"14 drafts waiting", status:"approval", rate:96, on:true,
   what:"Drafts neutral reminders for tomorrow's appointments and parks them for the front desk to approve.",
   why:"Reminders were written by hand at the end of a busy day.",
   saved:"8 hours a month",
   steps:[["Trigger","Every weekday at 16:00"],["Find","Tomorrow's booked appointments"],["Draft","Neutral reminder per appointment"],["Approval","Front desk reviews the drafts","gate"],["Send","Send through the provider (to validate)","external"],["Update","Log the reminder against the appointment"]],
   runs:[["Thu 16:00","38s","ok","14 drafted","€0.02"],["Wed 16:00","41s","ok","12 drafted","€0.02"],["Tue 16:00","36s","ok","15 drafted","€0.02"]]},
  {id:"o3", name:"Waitlist matcher on cancellation", kind:"automation", owner:"Booking Agent", ownerKind:"agent", initials:"BA",
   trigger:"Appointment cancelled", triggerKind:"event", next:"Event-based", last:"APT-1127 matched", status:"healthy", rate:99, on:true,
   what:"When a slot frees up, suggests waitlist entries that fit the booking rules for that length and surgery.",
   why:"Released slots were going unfilled because nobody saw them in time.",
   saved:"5 hours a month",
   steps:[["Trigger","An appointment is cancelled"],["Find","Waitlist entries that fit the slot"],["Check","Booking rules for that surgery"],["Approval","Front desk confirms with the patient","gate"],["Update","Note the suggestion on the slot"]],
   runs:[["Today 10:06","5s","ok","2 matches","€0.01"],["Wed 11:40","6s","ok","1 match","€0.01"],["Tue 09:12","5s","ok","0 matches","€0.01"]]},
  {id:"o4", name:"Recall queue review", kind:"routine", owner:"Recall Agent", ownerKind:"agent", initials:"RA",
   trigger:"Weekdays, 07:30", triggerKind:"schedule", next:"Mon 07:30", last:"6 held for review", status:"approval", rate:92, on:true,
   what:"Builds the recall queue from clinician-set dates, drafts neutral reminders and holds anything unclear for review.",
   why:"Recalls slipped when the list lived in someone's head.",
   saved:"6 hours a month",
   steps:[["Trigger","Every weekday at 07:30"],["Find","Recalls due from clinician-set dates"],["Check","Hold anything that needs a person"],["Draft","Neutral reminder for the rest"],["Approval","Practice manager reviews","gate"]],
   runs:[["Today 07:30","22s","partial","12 drafted, 6 held","€0.02","6 recalls need review before drafting"],["Thu 07:30","19s","ok","9 drafted","€0.02"],["Wed 07:30","21s","ok","11 drafted","€0.02"]]},
  {id:"o5", name:"Morning briefing", kind:"routine", owner:"Briefing Agent", ownerKind:"agent", initials:"BR",
   trigger:"Weekdays, 07:30", triggerKind:"schedule", next:"Mon 07:30", last:"Delivered 07:32", status:"healthy", rate:100, on:true,
   what:"Reads the practice overnight and tells David the few things that actually need him.",
   why:"David was opening several screens before the first patient.",
   saved:"6 hours a month",
   steps:[["Trigger","Every weekday at 07:30"],["Find","Diary, close, recalls and sign-offs"],["Check","Drop anything already handled"],["Draft","Write the briefing"],["Send","Post to Home"]],
   runs:[["Today 07:30","20s","ok","1 briefing","€0.02"],["Thu 07:30","18s","ok","1 briefing","€0.02"],["Wed 07:30","21s","ok","1 briefing","€0.02"]]},
  {id:"o6", name:"Daily close check", kind:"task", owner:"Finance Agent", ownerKind:"agent", initials:"FA",
   trigger:"Daily, 18:00", triggerKind:"schedule", next:"Today 18:00", last:"€50 difference flagged", status:"failed", rate:90, on:true,
   what:"Compares the observed takings against the ledger and flags any difference for the practice manager.",
   why:"Small differences were found days later, when nobody remembered the cause.",
   saved:"4 hours a month",
   steps:[["Trigger","Every day at 18:00, plus the 10:30 cutoff"],["Find","Receipts posted since the last close"],["Check","Observed against ledger"],["Approval","Practice manager reviews any difference","gate"],["Update","Record the outcome on the close"]],
   runs:[["Today 10:30","9s","failed","€50 out","€0.01","Observed €1,850 vs ledger €1,800, CASH-050 unrecorded"],["Thu 18:00","8s","ok","balanced","€0.01"],["Wed 18:00","8s","ok","balanced","€0.01"]]},
  {id:"o7", name:"Accountant export", kind:"automation", owner:"Finance Agent", ownerKind:"agent", initials:"FA",
   trigger:"Fridays, 17:00", triggerKind:"schedule", next:"Fri 17:00", last:"Draft CSV ready", status:"healthy", rate:97, on:true,
   what:"Prepares the weekly CSV export for the external accountant. No accounting package is connected.",
   why:"The accountant was rebuilding the month from receipts.",
   saved:"5 hours a month",
   steps:[["Trigger","Every Friday at 17:00"],["Find","Posted charges and payments"],["Check","Daily closes balanced"],["Approval","Practice manager signs off","gate"],["Send","Share the CSV with the accountant","external"]],
   runs:[["Fri 20 Nov 17:00","14s","ok","1 CSV","€0.01"],["Fri 13 Nov 17:00","13s","ok","1 CSV","€0.01"]]},
  {id:"o8", name:"SOP acknowledgement chaser", kind:"routine", owner:"SOP & Adoption Agent", ownerKind:"agent", initials:"SO",
   trigger:"Wed, 12:00", triggerKind:"schedule", next:"Wed 12:00", last:"2 still outstanding", status:"healthy", rate:95, on:true,
   what:"Reminds staff who have not acknowledged the current SOP version, and tells Sophie who is left.",
   why:"Acknowledgements were chased one person at a time.",
   saved:"2 hours a month",
   steps:[["Trigger","Every Wednesday at 12:00"],["Find","Staff without an acknowledgement"],["Draft","Reminder to each person"],["Send","Post in Pulse"]],
   runs:[["Wed 12:00","6s","ok","2 reminded","€0.01"],["Wed 18 Nov 12:00","6s","ok","4 reminded","€0.01"]]},
  {id:"o9", name:"Review request queue", kind:"task", owner:"Front desk", ownerKind:"person", initials:"CB",
   trigger:"Fri, 15:00", triggerKind:"schedule", next:"Fri 15:00", last:"5 pending", status:"approval", rate:88, on:true,
   what:"Lists attended visits where a review request is due, for the front desk to send or skip.",
   why:"Review requests went out unevenly.",
   saved:"2 hours a month",
   steps:[["Trigger","Every Friday at 15:00"],["Find","Attended visits this week"],["Draft","Neutral review request"],["Approval","Front desk decides per patient","gate"]],
   runs:[["Fri 20 Nov 15:00","10s","partial","3 of 5","€0.01"],["Fri 13 Nov 15:00","9s","ok","4 of 4","€0.01"]]},
  {id:"o10", name:"Booking-rule conflict check", kind:"automation", owner:"Ops Watchdog", ownerKind:"agent", initials:"OW",
   trigger:"Daily, 07:00", triggerKind:"schedule", next:"Mon 07:00", last:"No conflicts", status:"healthy", rate:100, on:true,
   what:"Checks the day's diary against the booking rules and flags any conflicts or missing sign-offs. Does not certify clinical safety.",
   why:"Conflicts were found at the chair, not before.",
   saved:"3 hours a month",
   steps:[["Trigger","Every day at 07:00"],["Check","Diary against booking rules"],["Check","Visits with no finalised record"],["Send","Alert only if something is off"]],
   runs:[["Today 07:00","7s","ok","1 sign-off flagged","€0.00"],["Thu 07:00","7s","ok","clear","€0.00"]]},
  {id:"o11", name:"Month-end pack", kind:"report", owner:"Finance Agent", ownerKind:"agent", initials:"FA",
   trigger:"1st, 07:00", triggerKind:"schedule", next:"1 Dec 07:00", last:"Delivered 1 Nov", status:"healthy", rate:95, on:true,
   what:"Assembles the month: posted charges, cash collected, closes, and open treatment plans listed separately.",
   why:"Month-end meant copying between spreadsheets.",
   saved:"6 hours a month",
   steps:[["Trigger","First of the month at 07:00"],["Find","Last month's charges and payments"],["Check","Every daily close balanced"],["Draft","Write the summary"],["Send","Share with David and the accountant"]],
   runs:[["1 Nov 07:00","2m 12s","ok","1 pack","€0.06"],["1 Oct 07:00","2m 08s","ok","1 pack","€0.06"]]}
];

const OPS_FILTERS = [
  ["all","All"], ["routine","Agent routines"], ["automation","Automations"],
  ["report","Scheduled reports"], ["task","Recurring tasks"], ["approval","Needs approval"], ["failed","Failed"]
];

const WORK_SECTIONS = [
  {id:"tasks", label:"Tasks", blurb:"Everything assigned to you or your team, in one permission-filtered list.",
   views:["All tasks","Due tasks","Review","Done"], filters:["Due date","Any status","Anyone","Any due date"]},
  {id:"canvas", label:"Canvas", blurb:"Pages, sheets, trackers and files in one place, filed by client and team.",
   views:[], filters:[]},
  {id:"signatures", label:"Signatures", blurb:"Send a PDF, place the fields, and watch it come back signed.",
   views:[], filters:[]},
  {id:"schedules", label:"Calendar", blurb:"Meetings, agent routines and time blocked for tasks, beside the list of what is next.",
   views:[], filters:[]}
];

const WORK_TASKS = [
  {id:"w1", title:"Review cash exception CASH-050 (€50 close difference)", status:"In progress", priority:"High", who:"SR",
   due:"Due today", late:false, client:"DC-2026-11-27", day:"Today", mins:"25 mins", view:"Due tasks"},
  {id:"w2", title:"Review recall for Aoife Kelly (PAT-1091)", status:"In progress", priority:"High", who:"SR",
   due:"1d overdue", late:true, client:"PAT-1091", day:"Today", mins:"15 mins", view:"Due tasks"},
  {id:"w3", title:"Approve SOP-003 v1.3 operational checklist", status:"Review", priority:"Medium", who:"DO",
   due:"Due 12:00", late:false, client:"SOP-003", day:"Today", mins:"20 mins", view:"Review"},
  {id:"w4", title:"Chase missing SOP-003 v1.2 acknowledgements", status:"Not started", priority:"Medium", who:"SR",
   due:"No due date", late:false, client:"SOP-003", day:"Any day", mins:"Mins", view:"All tasks"},
  {id:"w5", title:"Booking callback: Niamh Murphy (ENQ-064)", status:"Not started", priority:"High", who:"CB",
   due:"Due today", late:false, client:"ENQ-064", day:"Today", mins:"10 mins", view:"Due tasks"},
  {id:"w6", title:"Finalise VIS-207 clinician record", status:"Not started", priority:"High", who:"SW",
   due:"1d overdue", late:true, client:"VIS-207", day:"Today", mins:"15 mins", view:"Due tasks"},
  {id:"w7", title:"Accountant export, October", status:"Done", priority:"Medium", who:"SR",
   due:"Filed 2 Nov", late:false, client:"Finance", day:"Mon", mins:"1 hour", view:"Done", done:true}
];

const WORKFLOWS = [
  {name:"Appointment reminders draft", state:"live", trigger:"schedule · daily 16:00",
   actions:[["reminders.draft","write"],["approvals.route","read"]], lastRun:"Thu 16:00",
   result:"14 drafted · waiting on approval", resultKind:"warn", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]},
  {name:"SOP approval routing", state:"live", trigger:"event · sop.version.submitted",
   actions:[["approvals.route","read"],["notify.inbox","write"]], lastRun:"Today 10:00",
   result:"ok", resultKind:"ok", runSummary:"6 ok",
   runs:["idle","idle","ok","idle","ok","idle","ok","idle","ok","idle","ok","idle","idle","ok"]},
  {name:"Waitlist matcher on cancellation", state:"live", trigger:"event · appointment.cancelled",
   actions:[["notify.inbox","write"]], lastRun:"Today 10:06",
   result:"ok", resultKind:"ok", runSummary:"12 ok",
   runs:["idle","ok","ok","idle","ok","ok","ok","idle","ok","ok","ok","ok","ok","ok"]},
  {name:"Daily close check", state:"failing", trigger:"schedule · daily 18:00 + 10:30 cutoff",
   actions:[["finance.close.check","read"]], lastRun:"Today 10:30",
   result:"€50 difference · review proposed", resultKind:"bad", runSummary:"13 ok · 1 flagged",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","failed"]}
];

const SCHEDULES = [
  {id:"s1", name:"Morning briefing", cadence:"Every weekday · 07:30", next:"Mon 07:30", owner:"Briefing", on:true, day:1},
  {id:"s2", name:"Appointment reminders draft", cadence:"Daily · 16:00", next:"Today 16:00", owner:"Booking Agent", on:true, day:1},
  {id:"s3", name:"Daily close check", cadence:"Daily · 18:00", next:"Today 18:00", owner:"Finance Agent", on:true, day:4},
  {id:"s4", name:"Recall queue review", cadence:"Weekdays · 07:30", next:"Mon 07:30", owner:"Recall Agent", on:true, day:0},
  {id:"s5", name:"Accountant export", cadence:"Fridays · 17:00", next:"Fri 17:00", owner:"Finance Agent", on:true, day:4}
];

const WIDGET_DEFS = [["inbox","Action inbox"],["work","My work"],["activity","Activity"],["kpi","Today's numbers"],["visits","Today's diary"]];
const WORK_WIDGETS = [
  {id:"queue", label:"My queue", value:"5", hint:"assigned to you", icon:"work", queue:"mine"},
  {id:"late", label:"Running late", value:"2", hint:"past their due date", icon:"health", queue:"overdue"},
  {id:"unassigned", label:"Unassigned", value:"1", hint:"nobody owns it yet", icon:"teams", queue:"unassigned"},
  {id:"week", label:"Next 7 days", value:"4", hint:"due this week", icon:"visits", queue:"upcoming"}
];
const PERSONALITIES = ["Straight-talking","Warm","Formal","Dry"];
const ANSWER_STYLES = ["Short answers","Show the working","Ask before acting"];
/* Every context source and every registered tool the agent could be granted —
   the builder shows the whole catalogue, grouped, rather than a sample. */
const CONTEXT_DEFS = [
  ["Organisations","records","The practice, surgeries and external parties"],
  ["People","records","Staff and synthetic patient contacts"],
  ["Files","records","Templates, SOP placeholders and exports"],
  ["Tasks","work","Queues, owners, due dates"],
  ["Appointments","work","Diary, cancellations and DNAs"],
  ["Approvals","work","What is waiting on a decision"],
  ["Invoices","money","Posted charges"],
  ["Treatment plans","money","Open plans, not revenue"],
  ["Payments","money","Receipts and daily closes"],
  ["Activity log","system","Every event, agent and human"],
  ["Modules","system","What this demo has installed"],
  ["Insights","system","Saved metrics and trends"]
];
const CONTEXT_SOURCES = CONTEXT_DEFS.map(c => c[0]);
const SKILL_DEFS = [
  ["Search records","read"],["Summarise activity","read"],["Read invoices","read"],
  ["Read the diary","read"],["Check permissions","read"],
  ["Draft email","write"],["Create task","write"],["Update record","write"],
  ["Suggest a slot","write"],["Raise approval","write"],
  ["Send reminder (simulated)","external"],["Send SMS (simulated)","external"],["Export CSV for accountant","external"]
];
/* The two questions the agent asks back once it knows the job. */
const TRAIN_PHASES = [
  ["Reading the whole ontology", "synthetic demo records"],
  ["Learning how this practice words things", "organisation → practice"],
  ["Reading the practice's operational SOPs", "admin steps only"],
  ["Writing its own system prompt", "1,240 tokens"]
];
const BRIEF_QUESTIONS = [
  {title:"What should it cover?", sub:"Pick as many as you like. We can refine later.",
   options:[["Diary","Today's bookings and gaps"],["Front desk","Enquiries and callbacks waiting"],
            ["Records","Recalls and sign-offs that moved since yesterday"],["Money","Posted charges, cash and the daily close"],
            ["Something else","Tell me in the next message"]]},
  {title:"When should it land?", sub:"One is enough to start.",
   options:[["Every morning 07:30","Before the first patient"],["Weekdays 08:00","Monday to Friday only"],
            ["Only when something changes","Event-driven, no noise"],["On demand","When you ask for it"]]}
];

/* The words under a name, keyed to the same state the face lights with. */
const STATE_LABELS = {working:"working", thinking:"thinking", waiting:"waiting on you",
  complete:"up to date", attention:"needs you", idle:"idle"};

const FACE_SHAPES = [
  ["crown-pebble","Pebble"],["executive-capsule","Executive"],["shield","Shield"],
  ["glass-visor","Visor"],["control-cube","Control cube"],["low-dome","Low dome"],
  ["offset-pebble","Offset pebble"],["rim-capsule","Capsule"],["wide-eyed","Wide-eyed"],
  ["precision-brow","Precision brow"],["tall-unit","Tall unit"],["soft-asymmetric","Soft asymmetric"]
];
/* Agent colours. Each pair is [deep, name, shell]: the shell is the bright body
   every theme shows, the deep tone draws the eyes. The first value is the id an
   agent stores. The status light keeps the state, cut out from the shell. */
const FACE_TINTS = [
  ["#191c1f","Lemon","#ffd35c"],["#1b2430","Sky","#5eaefc"],["#241b2e","Violet","#a98bff"],
  ["#2a2118","Tangerine","#ff9f5a"],["#16241f","Mint","#4fdaa0"],["#2b1b1e","Coral","#ff7b8f"],
  ["#10282a","Teal","#38cfd0"],["#1f2a10","Lime","#b5e655"]
];

/* ---- ontology graph: generation, Dijkstra traversal, canvas render ---- */
const CLUSTERS = [
  ["Patients",      "#c8f04b", 0.00, 0.62, 46],
  ["Staff",         "#6ad0f0", 0.90, 0.70, 52],
  ["Files",         "#b06cf0", 1.75, 0.66, 58],
  ["Appointments",  "#f0c04b", 2.55, 0.72, 44],
  ["Invoices",      "#f0567f", 3.35, 0.60, 38],
  ["Visits",        "#5fe0a8", 4.15, 0.70, 40],
  ["Recalls",       "#f0803a", 4.95, 0.64, 30],
  ["SOPs",          "#5f7cf0", 5.65, 0.72, 34]
];

function mulberry(seed){
  return function(){
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* Hub-and-spoke clusters around a dense phyllotaxis core, in unit space
   (-1..1 on both axes) so the layout is resolution independent. */
const _hexCache = {};
function hexRGB(hex){
  if (_hexCache[hex]) return _hexCache[hex];
  const h = hex.replace("#", "");
  const v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  _hexCache[hex] = v;
  return v;
}


function buildGraph(){
  const rnd = mulberry(20260902);
  const nodes = [], edges = [], adj = [];
  const add = (x, y, z, r, cluster, kind) => {
    nodes.push({x, y, z, r, cluster, kind}); adj.push([]); return nodes.length - 1;
  };
  const link = (a, b) => {
    const dx = nodes[a].x - nodes[b].x, dy = nodes[a].y - nodes[b].y, dz = nodes[a].z - nodes[b].z;
    const w = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.004;
    const id = edges.length;
    edges.push({a, b, w});
    adj[a].push([b, w, id]); adj[b].push([a, w, id]);
  };

  // the core is a filled sphere on a Fibonacci lattice, not a disc
  const CORE = 880, coreIds = [];
  for (let i = 0; i < CORE; i++){
    const t = (i + 0.5) / CORE;
    const phi = Math.acos(1 - 2 * t);
    const theta = i * 2.39996;
    const shell = 0.16 + 0.28 * Math.pow(rnd(), 0.5);
    const grade = rnd();
    coreIds.push(add(
      Math.sin(phi) * Math.cos(theta) * shell * 1.04,
      Math.cos(phi) * shell * 0.96,
      Math.sin(phi) * Math.sin(theta) * shell,
      grade < 0.06 ? 3.4 + rnd() * 1.4 : grade < 0.3 ? 2.1 + rnd() * 0.7 : 1.0 + rnd() * 0.8, 0, "core"));
  }
  // lattice neighbours plus a mesh of chords, so the sphere reads as a volume
  for (let i = 1; i < coreIds.length; i++){
    link(coreIds[i], coreIds[i - 1]);
    if (i >= 13) link(coreIds[i], coreIds[i - 13]);
    if (i >= 21 && i % 2 === 0) link(coreIds[i], coreIds[i - 21]);
    if (i >= 34 && i % 3 === 0) link(coreIds[i], coreIds[i - 34]);
    if (i >= 55 && i % 4 === 0) link(coreIds[i], coreIds[i - 55]);
    if (i >= 89 && i % 5 === 0) link(coreIds[i], coreIds[i - 89]);
    if (i % 6 === 0) link(coreIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
  }

  // a mid shell between the nucleus and the lobes: the layer that makes it
  // read as a network rather than a ball with satellites
  const MID = 560, midIds = [];
  for (let i = 0; i < MID; i++){
    const t = (i + 0.5) / MID;
    const phi = Math.acos(1 - 2 * t), theta = i * 2.39996 + 0.7;
    const d = 0.52 + 0.16 * Math.pow(rnd(), 0.6);
    const g2 = rnd();
    midIds.push(add(
      Math.sin(phi) * Math.cos(theta) * d * 1.02,
      Math.cos(phi) * d * 0.96,
      Math.sin(phi) * Math.sin(theta) * d,
      g2 < 0.05 ? 2.6 + rnd() * 1.0 : g2 < 0.3 ? 1.6 + rnd() * 0.6 : 0.8 + rnd() * 0.7, 0, "core"));
  }
  for (let i = 0; i < midIds.length; i++){
    if (i >= 1) link(midIds[i], midIds[i - 1]);
    if (i >= 17) link(midIds[i], midIds[i - 17]);
    if (i >= 29 && i % 2 === 0) link(midIds[i], midIds[i - 29]);
    // radial spokes tying the shell to the nucleus
    if (i % 2 === 0) link(midIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
    if (i % 9 === 0) link(midIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
  }

  // clusters ride a sphere: each hub gets its own latitude as well as longitude
  const hubs = [], clusterLeaves = [];
  const onSphere = (lon, lat, d0) => { const d = d0 * 1.22;
    return [Math.cos(lat) * Math.cos(lon) * d * 1.02, Math.sin(lat) * d * 0.96, Math.cos(lat) * Math.sin(lon) * d]; };
  CLUSTERS.forEach((c, ci) => {
    const [, , ang, dist, leaves] = c;
    const lat = (ci % 2 ? 1 : -1) * (0.26 + rnd() * 0.5);
    const wob = 1.06 + rnd() * 0.16;
    const hp = onSphere(ang, lat, dist * wob);
    const hub = add(hp[0], hp[1], hp[2], 5.4, ci, "hub");
    hubs.push(hub);
    const mine = [];
    clusterLeaves.push(mine);
    for (let k = 0; k < 3; k++) link(hub, coreIds[Math.floor(rnd() * coreIds.length)]);
    for (let k = 0; k < 5; k++) link(hub, midIds[Math.floor(rnd() * midIds.length)]);

    const subs = 5 + Math.floor(rnd() * 4);
    const subIds = [];
    for (let s = 0; s < subs; s++){
      const sa = ang + (rnd() - 0.5) * 0.52, sl = lat + (rnd() - 0.5) * 0.3;
      const sd = dist + 0.08 + rnd() * 0.18;
      const sp = onSphere(sa, sl, sd);
      const sub = add(sp[0], sp[1], sp[2], 3.2, ci, "sub");
      subIds.push(sub);
      link(sub, hub);
      if (s > 0 && rnd() < 0.7) link(sub, subIds[s - 1]);
      const fan = Math.floor((leaves * 7.4) / subs);
      const spread = 0.17 + rnd() * 0.2;
      let prev = -1;
      for (let l = 0; l < fan; l++){
        const la = sa + (rnd() - 0.5) * spread * 2 + (rnd() - 0.5) * 0.06;
        const ll = sl + (rnd() - 0.5) * spread * 1.1;
        const ld = sd + 0.03 + Math.pow(rnd(), 0.8) * 0.17;
        const lp = onSphere(la, ll, ld);
        const lg = rnd();
        const leaf = add(lp[0], lp[1], lp[2],
          lg < 0.08 ? 2.8 + rnd() * 1.2 : lg < 0.34 ? 1.8 + rnd() * 0.6 : 1.0 + rnd() * 0.7, ci, "leaf");
        link(leaf, sub);
        mine.push(leaf);
        if (rnd() < 0.14) link(leaf, hub);
        if (prev >= 0 && rnd() < 0.34) link(leaf, prev);
        if (rnd() < 0.16) link(leaf, midIds[Math.floor(rnd() * midIds.length)]);
        prev = leaf;
      }
    }
  });
  // far satellites hanging off the outer leaves
  CLUSTERS.forEach((c, ci) => {
    const [, , ang, dist] = c;
    for (let s = 0; s < 7; s++){
      const sa = ang + (rnd() - 0.5) * 1.5, sl = (rnd() - 0.5) * 1.3;
      const sd = dist + 0.42 + rnd() * 0.22;
      const ap = onSphere(sa, sl, sd);
      const anchor = add(ap[0], ap[1], ap[2], 2.4, ci, "sub");
      link(anchor, hubs[ci]);
      const n = 14 + Math.floor(rnd() * 18);
      for (let l = 0; l < n; l++){
        const la = sa + (rnd() - 0.5) * 0.9, ll = sl + (rnd() - 0.5) * 0.7;
        const ld = sd + 0.02 + Math.pow(rnd(), 0.8) * 0.18;
        const p = onSphere(la, ll, ld);
        const leaf = add(p[0], p[1], p[2], 0.8 + rnd() * 0.9, ci, "leaf");
        link(leaf, anchor);
        clusterLeaves[ci].push(leaf);
      }
    }
  });

  // two hub rings and long chords across the sphere
  hubs.forEach((h, i) => {
    link(h, hubs[(i + 1) % hubs.length]);
    link(h, hubs[(i + 2) % hubs.length]);
    if (i % 3 === 0) link(h, hubs[(i + 4) % hubs.length]);
  });
  // neighbouring clusters share records, so their leaves cross-link
  for (let ci = 0; ci < clusterLeaves.length; ci++){
    const a = clusterLeaves[ci], b = clusterLeaves[(ci + 1) % clusterLeaves.length];
    const n = 26 + Math.floor(rnd() * 16);
    for (let k = 0; k < n; k++){
      link(a[Math.floor(rnd() * a.length)], b[Math.floor(rnd() * b.length)]);
    }
    // and a good number reach right across to the far side
    for (let k = 0; k < 12; k++){
      const far = clusterLeaves[(ci + 3) % clusterLeaves.length];
      link(a[Math.floor(rnd() * a.length)], far[Math.floor(rnd() * far.length)]);
    }
    for (let k = 0; k < 8; k++){
      const far = clusterLeaves[(ci + 4) % clusterLeaves.length];
      link(a[Math.floor(rnd() * a.length)], far[Math.floor(rnd() * far.length)]);
    }
  }

  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, minZ = 1e9, maxZ = -1e9;
  for (const n of nodes){
    if (n.x < minX) minX = n.x; if (n.x > maxX) maxX = n.x;
    if (n.y < minY) minY = n.y; if (n.y > maxY) maxY = n.y;
    if (n.z < minZ) minZ = n.z; if (n.z > maxZ) maxZ = n.z;
  }
  const bounds = {minX, maxX, minY, maxY, cx:(minX + maxX) / 2, cy:(minY + maxY) / 2,
    cz:(minZ + maxZ) / 2, w:maxX - minX, h:maxY - minY, d:maxZ - minZ,
    radius: Math.max(maxX - minX, maxY - minY, maxZ - minZ) / 2,
    reach: nodes.reduce((m, n) => Math.max(m, Math.sqrt(n.x * n.x + n.y * n.y + n.z * n.z)), 0)};
  return {nodes, edges, adj, hubs, coreIds, bounds};
}

export {
  INK,
  BODY,
  DIM,
  FAINT,
  LIME,
  GREEN,
  AMBER,
  RED,
  NEUTRAL,
  MONO,
  ICONS,
  REC_SECTIONS,
  CONTACTS,
  FILE_TREE,
  ONTO_NODES,
  ONTO_EDGES,
  REC_TEMPLATES,
  REC_TEMPLATE_CATS,
  PEOPLE,
  ROLE_LEVELS,
  PERM_KEYS,
  GRANT_DEFS,
  ROLE_SCOPES,
  DEFAULT_PERMS,
  INTEGRATIONS,
  BG_DEFS,
  THEMES,
  ADMIN_ICONS,
  ADMIN_CARDS,
  ADMIN_GROUPS,
  SRC_TINT,
  SRC_ABBR,
  DATA_EVENTS,
  PEOPLE_EVENTS,
  AI_EVENTS,
  STREAM_DEFS,
  NAV,
  ITEMS,
  ORDER,
  ANSWERS,
  synthesizeCustomArea,
  pickAnswer,
  ORGS,
  TEAMS,
  LOCATIONS,
  AGENT_DEFS,
  KPI_DEFS,
  ASPECT_DEFS,
  FILTER_GROUPS,
  OPS_DEFS,
  OPS_FILTERS,
  WORK_SECTIONS,
  WORK_TASKS,
  WORKFLOWS,
  SCHEDULES,
  WIDGET_DEFS,
  WORK_WIDGETS,
  PERSONALITIES,
  ANSWER_STYLES,
  CONTEXT_DEFS,
  CONTEXT_SOURCES,
  SKILL_DEFS,
  TRAIN_PHASES,
  BRIEF_QUESTIONS,
  STATE_LABELS,
  FACE_SHAPES,
  FACE_TINTS,
  CLUSTERS,
  mulberry,
  _hexCache,
  hexRGB,
  buildGraph
};
