/* Seed data for Work › Canvas (pages, sheets, trackers, pipelines and files).
   Re-skin per client like data.js: names, folders, people and contents.
   All names, IDs and figures are synthetic demo data. */

/* People who own or edit things. "me" is whoever is signed in. */
export const CANVAS_PEOPLE = {
  me:       {name:"David O'Malley", short:"Me", initials:"DO", tint:"var(--accent)"},
  sophie:   {name:"Sophie Ryan", short:"Sophie Ryan", initials:"SR", tint:"#9fd6f0"},
  emma:     {name:"Dr. Emma Byrne", short:"Emma Byrne", initials:"EB", tint:"#e6c78a"},
  sarah:    {name:"Sarah Walsh", short:"Sarah Walsh", initials:"SW", tint:"#c8b4f0"},
  chloe:    {name:"Chloe Brennan", short:"Chloe Brennan", initials:"CB", tint:"#e2a08c"},
  megan:    {name:"Megan O'Connor", short:"Megan O'Connor", initials:"MO", tint:"#a8e0c0"},
  rachel:   {name:"Rachel Nolan", short:"Rachel Nolan", initials:"RN", tint:"#f0c48a"},
  uploaded: {name:"Uploaded", short:"Uploaded", initials:"", tint:""},
  signed:   {name:"Signatures", short:"Signatures", initials:"", tint:""}
};

export const CANVAS_FOLDERS = [
  {id:"practice", name:"Practice OS", parent:null},
  {id:"frontdesk", name:"Front desk", parent:"practice"},
  {id:"recalls", name:"Recalls", parent:"frontdesk"},
  {id:"finance", name:"Finance", parent:"practice"},
  {id:"hr", name:"People and HR", parent:"practice"},
  {id:"sops", name:"SOPs", parent:null},
  {id:"hygiene", name:"Hygiene", parent:"sops"},
  {id:"growth", name:"Growth", parent:null},
  {id:"surgeries", name:"Surgeries", parent:null},
  {id:"surgery1", name:"Surgery 1", parent:"surgeries"},
  {id:"surgery2", name:"Surgery 2", parent:"surgeries"},
  {id:"policies", name:"Policies", parent:null},
  {id:"plans", name:"Planning", parent:null},
  {id:"signed", name:"Signed documents", parent:null},
  {id:"templates", name:"Templates", parent:null}
];

/* kind: page | sheet | tracker | pipeline | pdf | image | file
   access: me (only me) | people (n people) | company | public (link) | records
   ago: minutes since the last activity. live: who has it open right now. */
export const CANVAS_DOCS = [
  {id:"d-90day", title:"Practice operating plan: first 90 days", kind:"page", folder:"plans", owner:"me", access:"people", people:3, ago:52, shared:true, live:["sophie"]},
  {id:"d-sops", title:"SOP adoption tracker", kind:"tracker", folder:"sops", owner:"sophie", access:"people", people:4, ago:130, shared:true, live:["sophie","sarah"]},
  {id:"d-booking", title:"Booking rules v1 (administrative)", kind:"page", folder:"frontdesk", owner:"chloe", access:"company", ago:240, shared:true},
  {id:"d-enquiries", title:"Enquiry pipeline", kind:"pipeline", folder:"growth", owner:"chloe", access:"company", ago:60 * 2, shared:true, starred:true},
  {id:"d-monthend", title:"Month-end close checklist", kind:"tracker", folder:"finance", owner:"sophie", access:"company", ago:60 * 5, shared:true, starred:true},
  {id:"d-plans", title:"Treatment plan follow-up", kind:"pipeline", folder:"growth", owner:"me", access:"people", people:3, ago:60 * 7},
  {id:"d-close", title:"Daily close, November", kind:"sheet", folder:"finance", owner:"sophie", access:"people", people:2, ago:60 * 3, shared:true, starred:true, live:["sophie"]},
  {id:"d-recalls", title:"Recall queue, November", kind:"sheet", folder:"recalls", owner:"chloe", access:"company", ago:60 * 20, shared:true},
  {id:"d-dna", title:"Missed appointment follow-up", kind:"page", folder:"frontdesk", owner:"chloe", access:"company", ago:60 * 24 * 2, shared:true},
  {id:"d-export", title:"Accountant export preview", kind:"sheet", folder:"finance", owner:"sophie", access:"people", people:2, ago:60 * 24, shared:true},
  {id:"f-floor", title:"Practice floor plan.pdf", kind:"pdf", folder:"surgeries", owner:"uploaded", access:"records", ago:60 * 24 * 7, size:"640 KB", pages:2,
   body:["Placeholder file for the demo. The practice floor plan would be uploaded here.",
     "Surgery 1 and Surgery 2 are shown on the plan. No real drawings are included."]},
  {id:"d-chair", title:"Chair minutes, 27 Nov", kind:"sheet", folder:"surgeries", owner:"sophie", access:"company", ago:60 * 4, shared:true},
  {id:"d-script", title:"Front desk phone script (enquiries)", kind:"page", folder:"frontdesk", owner:"chloe", access:"company", ago:60 * 24 * 4, shared:true},
  {id:"d-onboarding", title:"Staff onboarding: first week", kind:"page", folder:"hr", owner:"sophie", access:"company", ago:60 * 24 * 13, shared:true},
  {id:"f-service", title:"Equipment service schedule 2026.pdf", kind:"pdf", folder:"surgery2", owner:"uploaded", access:"records", ago:60 * 24 * 21, size:"412 KB", pages:3,
   body:["Placeholder file for the demo. The equipment service schedule would be uploaded here.",
     "Service dates for Surgery 1 and Surgery 2 are tracked in the Calendar, not in this file."]},
  {id:"f-rota", title:"Staff rota, December.pdf", kind:"pdf", folder:"hr", owner:"uploaded", access:"records", ago:60 * 24 * 3, size:"180 KB", pages:2,
   body:["Placeholder file for the demo. The December rota would be uploaded here once Sophie Ryan signs it off."]},
  {id:"f-insurance", title:"Practice insurance schedule 2026.pdf", kind:"pdf", folder:"policies", owner:"uploaded", access:"records", ago:60 * 24 * 40, size:"220 KB", pages:3,
   body:["Placeholder file for the demo. No real policy details are included."]},
  {id:"f-privacy", title:"Privacy notice, draft.pdf", kind:"pdf", folder:"policies", owner:"uploaded", access:"records", ago:60 * 24 * 55, size:"310 KB", pages:4,
   body:["Placeholder file for the demo. A draft privacy notice would sit here for review.",
     "This is not a finished policy and makes no compliance claim."]},
  {id:"f-signed-accountant", title:"Accountant engagement letter (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 13, size:"318 KB", pages:3,
   body:["Sample engagement letter between Dental Practice OS and the external accountant for monthly bookkeeping exports. Signed by David O'Malley.",
     "Synthetic demo document. Not a real agreement."]},
  {id:"f-signed-sarah", title:"Hygienist contract variation, Sarah Walsh (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 16, size:"204 KB", pages:2,
   body:["Sample variation moving Sarah Walsh's Friday sessions to Surgery 2. Signed by Sarah Walsh and David O'Malley.",
     "Synthetic demo document. Not a real contract."]},
  {id:"f-signed-cleaning", title:"Cleaning services agreement (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 22, size:"96 KB", pages:2,
   body:["Sample agreement for evening cleaning of the practice, Monday to Friday. Signed by Sophie Ryan for the practice.",
     "Synthetic demo document. Not a real agreement."]},
  {id:"f-signed-it", title:"IT support agreement (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 29, size:"151 KB", pages:2,
   body:["Sample IT support agreement covering front desk and surgery workstations. Signed by David O'Malley.",
     "Synthetic demo document. Not a real agreement."]},
  {id:"d-tpl-sop", title:"SOP template", kind:"page", folder:"templates", owner:"sophie", access:"company", ago:60 * 24 * 34, shared:true},
  {id:"d-tpl-huddle", title:"Morning huddle notes", kind:"page", folder:"templates", owner:"me", access:"company", ago:60 * 24 * 41},
  {id:"d-tpl-close", title:"Daily close sheet", kind:"sheet", folder:"templates", owner:"sophie", access:"company", ago:60 * 24 * 48, shared:true},
  {id:"b-fees-25", title:"Fee schedule 2025", kind:"sheet", folder:"finance", owner:"me", access:"company", ago:60 * 24 * 9, binned:true},
  {id:"b-xmas", title:"Christmas opening hours, draft", kind:"page", folder:"", owner:"chloe", access:"company", ago:60 * 24 * 3, binned:true, shared:true}
];

/* Page contents. Each block: [type, text, checked]. Types: h1 h2 h3 p bullet number todo quote callout divider */
export const CANVAS_PAGES = {
  "d-90day": [
    ["callout","Month to date (1-26 Nov): 64 enquiries, 41 booked (64.1%). DNA rate 7.2%, 21 of 292 appointments that were due to go ahead."],
    ["h2","Where the practice stands"],
    ["p","312 appointments so far this month: 271 attended, 20 cancelled and 21 DNA. Collections are €42,680 against €44,250 of posted treatment charges. 12 treatment plans are open at €18,400, which is not revenue until the work is done."],
    ["h2","The first 90 days"],
    ["todo","Daily close reconciled every evening, with any difference owned by Sophie", false],
    ["todo","Booking rules v1 written down and used at the front desk", true],
    ["todo","SOP adoption tracker covering all 20 procedure categories", true],
    ["todo","Recall queue reviewed three times a week, not once a month", false],
    ["todo","DNA rate under 6% by the end of February", false],
    ["h2","Who owns what"],
    ["bullet","Sophie Ryan: daily close, month-end, accountant export, SOPs."],
    ["bullet","Chloe Brennan: enquiries, callbacks, recalls, booking rules."],
    ["bullet","Dr. Emma Byrne and Sarah Walsh: review SOP drafts for their sessions."],
    ["quote","I want to open one screen in the morning and know what needs me. Everything else should run without a phone call. David, 12 Nov."]
  ],
  "d-booking": [
    ["callout","Administrative rules only. Anything clinical is the treating dentist's call, not the front desk's."],
    ["h2","Offering slots"],
    ["bullet","New patient examinations are offered the first free slot in either surgery."],
    ["bullet","Hygiene appointments book with Sarah Walsh in Surgery 2 unless the patient asks otherwise."],
    ["bullet","Emergency appointment intake: hold one slot each morning and each afternoon until 11:00 and 15:00."],
    ["h2","Confirmations"],
    ["number","Booking confirmed by text and email straight away."],
    ["number","Reminder two working days before."],
    ["number","Second reminder the morning before, with a link to cancel or move."],
    ["h2","Cancellations"],
    ["p","A cancelled slot goes straight onto the callback list. Chloe offers it to anyone waiting before it is released."]
  ],
  "d-dna": [
    ["p","How we follow up a missed appointment. The Booking Agent drafts the first two steps and Chloe approves before anything is sent."],
    ["h2","The steps"],
    ["number","Same day: a short text asking the patient to rebook."],
    ["number","Day 2: a phone call from reception, logged on the patient record."],
    ["number","Day 7: a letter or email with the next available slots."],
    ["number","Second DNA in twelve months: flagged to Sophie for review."],
    ["h2","This month"],
    ["p","21 DNAs from 1 to 26 November, a rate of 7.2%. 14 have rebooked, 7 are still with reception."],
    ["divider"],
    ["p","Last reviewed by Chloe Brennan, November 2026."]
  ],
  "d-script": [
    ["p","For new enquiries by phone. Keep it short and friendly, and never give clinical advice on the call."],
    ["h2","Opening"],
    ["number","Answer with the practice name and your first name."],
    ["number","Ask how they heard about us and log the channel on the enquiry."],
    ["h2","Booking"],
    ["number","Offer the first two available slots, one in each surgery if possible."],
    ["number","Take name, phone and email, and read them back."],
    ["number","If they are not ready to book, log the enquiry as Awaiting response and set a callback."],
    ["h2","If they ask a clinical question"],
    ["p","Say a dentist will go through that at the appointment, and offer the earliest slot."]
  ],
  "d-onboarding": [
    ["p","What a new team member needs in their first week, in the order they need it."],
    ["h2","Day one"],
    ["todo","Login for the practice system and the shared inbox", false],
    ["todo","Walk through the booking rules with Chloe", false],
    ["todo","Read the SOPs for their role in the SOP adoption tracker", false],
    ["h2","By Friday"],
    ["todo","Sit in on a morning huddle and a daily close", false],
    ["todo","Rota and payroll details set up with Sophie", false]
  ],
  "d-tpl-sop": [
    ["callout","Operational steps only. Clinical content is owned by the treating dentist and is not written here."],
    ["h2","Purpose"],
    ["p","What this procedure category covers, in one or two sentences."],
    ["h2","Owner and version"],
    ["p","Owner, version number, date of last review and who approved it."],
    ["h2","Before the appointment"],
    ["p","Booking, reminders and anything the front desk prepares."],
    ["h2","After the appointment"],
    ["p","Charges posted, next appointment or recall set, and any follow-up."]
  ],
  "d-tpl-huddle": [
    ["p","Ten minutes at 08:30. Standing up."],
    ["h2","Today"],
    ["bullet","Chair minutes booked in each surgery"],
    ["bullet","Gaps and cancellations to fill"],
    ["h2","Yesterday"],
    ["bullet","Daily close: reconciled or not"],
    ["h2","Anything else"],
    ["p","Who needs help, and with what."]
  ],
  "b-xmas": [
    ["p","The practice closes at 13:00 on 24 Dec and reopens on 29 Dec. Emergency intake runs by phone on 29 and 30 Dec."]
  ],
  "t-meeting": [
    ["p","Date, time and who was there."],
    ["h2","Decisions"],
    ["bullet",""],
    ["h2","Actions"],
    ["todo","", false]
  ]
};

/* Sheets. rows: first row first; strings starting with = are formulas.
   fmt: per-column number format (eur | pct). bold: 1-based rows drawn bold. */
export const CANVAS_SHEETS = {
  "d-close": [
    {name:"November", widths:{A:130, B:150, I:260}, fmt:{C:"eur", D:"eur", E:"eur", F:"eur", G:"eur", H:"eur"}, bold:[1, 9],
     rows:[
       ["Date","Close ref","POS","Cash","Payment link","Observed","Ledger","Difference","Status"],
       ["1-19 Nov","15 closes","25480","3940","2780","=SUM(C2:E2)","32200","=F2-G2","Reconciled"],
       ["20 Nov","DC-2026-11-20","1710","280","150","=SUM(C3:E3)","2140","=F3-G3","Reconciled"],
       ["23 Nov","DC-2026-11-23","1540","260","160","=SUM(C4:E4)","1960","=F4-G4","Reconciled"],
       ["24 Nov","DC-2026-11-24","1880","310","120","=SUM(C5:E5)","2310","=F5-G5","Reconciled"],
       ["25 Nov","DC-2026-11-25","1655","240","180","=SUM(C6:E6)","2075","=F6-G6","Reconciled"],
       ["26 Nov","DC-2026-11-26","1600","225","170","=SUM(C7:E7)","1995","=F7-G7","Reconciled"],
       [],
       ["1-26 Nov","Collections","=SUM(C2:C7)","=SUM(D2:D7)","=SUM(E2:E7)","=SUM(F2:F7)","=SUM(G2:G7)","=SUM(H2:H7)",""],
       [],
       ["27 Nov","DC-2026-11-27","1420","380","50","=SUM(C11:E11)","1800","=F11-G11","Open: CASH-050 not in ledger. Owner Sophie Ryan"]
     ]}
  ],
  "d-export": [
    {name:"Summary", widths:{A:260, C:150, D:260}, fmt:{B:"eur"}, bold:[1],
     rows:[
       ["Line","Amount","Source","Notes"],
       ["Treatment charges posted, 1-26 Nov","44250","Practice ledger","Posted charges, not cash"],
       ["Collections, 1-26 Nov","42680","Daily close","POS, cash and payment link"],
       ["Open treatment plans (12)","18400","Treatment plans","Not revenue. Left out of the export"],
       ["Unreconciled, 27 Nov","50","DC-2026-11-27","CASH-050, with Sophie Ryan"]
     ]},
    {name:"By channel", widths:{A:180}, fmt:{B:"eur", C:"pct"}, bold:[1, 6],
     rows:[
       ["Channel","Collected","Share"],
       ["POS","33865","=B2/B6"],
       ["Cash","5255","=B3/B6"],
       ["Payment link","3560","=B4/B6"],
       [],
       ["Total, 1-26 Nov","=SUM(B2:B4)","=SUM(C2:C4)"]
     ]}
  ],
  "d-chair": [
    {name:"27 Nov", widths:{A:150, E:280}, fmt:{D:"pct"}, bold:[1, 5],
     rows:[
       ["Surgery","Booked","Available","Utilisation","Notes"],
       ["Surgery 1","300","360","=B2/C2",""],
       ["Surgery 2","270","360","=B3/C3","APT-1127 cancelled, 14:15-15:00"],
       [],
       ["Both surgeries","=B2+B3","=C2+C3","=B5/C5","Minutes"]
     ]}
  ],
  "d-recalls": [
    {name:"November", widths:{A:180, B:110, E:260}, bold:[1], fmt:{},
     rows:[
       ["Patient","ID","Recall type","Due","Status"],
       ["Aoife Kelly","PAT-1091","Routine examination","27 Nov","Needs review"],
       ["Niamh Murphy","PAT-1042","Hygiene appointment","30 Nov","Reminder sent"],
       ["Liam Doyle","PAT-1086","Routine examination","2 Dec","Needs review"],
       ["Ciara Quinn","PAT-1103","Hygiene appointment","3 Dec","Booked"],
       ["Eoin Gallagher","PAT-1117","Follow-up review","4 Dec","Needs review"],
       ["Orla Hayes","PAT-1072","Routine examination","7 Dec","Reminder sent"]
     ]}
  ],
  "d-tpl-close": [
    {name:"Close", widths:{A:130}, fmt:{B:"eur", C:"eur", D:"eur", E:"eur", F:"eur", G:"eur"}, bold:[1, 3],
     rows:[
       ["Date","POS","Cash","Payment link","Observed","Ledger","Difference"],
       ["","0","0","0","=SUM(B2:D2)","0","=E2-F2"],
       ["Owner","","","","","",""]
     ]}
  ],
  "b-fees-25": [
    {name:"2025", widths:{A:220}, fmt:{B:"eur"}, bold:[1],
     rows:[["Item","Fee"],["New patient examination","75"],["Hygiene appointment","80"]]}
  ]
};

/* Trackers and pipelines. who: a key of CANVAS_PEOPLE. value: euro, pipelines only. */
export const CANVAS_BOARDS = {
  "d-sops": {view:"table",
    columns:[{id:"todo", name:"Not drafted"},{id:"doing", name:"In review"},{id:"done", name:"Adopted"}],
    cards:[
      {id:"s01", title:"SOP-001 New patient examination", col:"done", who:"sophie", due:"Adopted", tag:"High"},
      {id:"s02", title:"SOP-002 Routine examination", col:"done", who:"emma", due:"Adopted", tag:"High"},
      {id:"s03", title:"SOP-003 Hygiene appointment operational workflow, v1.2 live, v1.3 draft", col:"doing", who:"sarah", due:"Fri", tag:"High"},
      {id:"s04", title:"SOP-004 Restorative appointment", col:"doing", who:"emma", due:"4 Dec", tag:"Medium"},
      {id:"s05", title:"SOP-005 Crown consultation", col:"doing", who:"me", due:"4 Dec", tag:"Medium"},
      {id:"s06", title:"SOP-006 Crown appointment", col:"todo", who:"me", due:"11 Dec", tag:"Medium"},
      {id:"s07", title:"SOP-007 Bridge consultation", col:"todo", who:"me", due:"11 Dec", tag:"Low"},
      {id:"s08", title:"SOP-008 Denture consultation", col:"todo", who:"emma", due:"18 Dec", tag:"Low"},
      {id:"s09", title:"SOP-009 Denture review", col:"todo", who:"emma", due:"18 Dec", tag:"Low"},
      {id:"s10", title:"SOP-010 Endodontic consultation", col:"todo", who:"me", due:"8 Jan", tag:"Medium"},
      {id:"s11", title:"SOP-011 Endodontic appointment", col:"todo", who:"me", due:"8 Jan", tag:"Medium"},
      {id:"s12", title:"SOP-012 Extraction consultation", col:"todo", who:"emma", due:"15 Jan", tag:"Medium"},
      {id:"s13", title:"SOP-013 Extraction appointment", col:"todo", who:"emma", due:"15 Jan", tag:"Medium"},
      {id:"s14", title:"SOP-014 Aligner consultation", col:"doing", who:"emma", due:"2 Dec", tag:"Medium"},
      {id:"s15", title:"SOP-015 Aligner review", col:"todo", who:"emma", due:"22 Jan", tag:"Low"},
      {id:"s16", title:"SOP-016 Implant consultation", col:"todo", who:"me", due:"22 Jan", tag:"Medium"},
      {id:"s17", title:"SOP-017 Implant review", col:"todo", who:"me", due:"29 Jan", tag:"Low"},
      {id:"s18", title:"SOP-018 Emergency appointment intake", col:"done", who:"chloe", due:"Adopted", tag:"High"},
      {id:"s19", title:"SOP-019 Follow-up review", col:"doing", who:"sophie", due:"Mon", tag:"Medium"},
      {id:"s20", title:"SOP-020 Patient discharge and recall", col:"done", who:"chloe", due:"Adopted", tag:"High"}
    ]},
  "d-monthend": {view:"table",
    columns:[{id:"todo", name:"Not started"},{id:"doing", name:"In progress"},{id:"done", name:"Done"}],
    cards:[
      {id:"m1", title:"Daily closes reconciled, 1-26 Nov", col:"done", who:"sophie", due:"26 Nov", tag:"High"},
      {id:"m2", title:"Clear DC-2026-11-27: CASH-050, €50 not in ledger", col:"doing", who:"sophie", due:"Today", tag:"High"},
      {id:"m3", title:"Recall queue: 6 flagged for review", col:"doing", who:"chloe", due:"Today", tag:"Medium"},
      {id:"m4", title:"Accountant export, November", col:"todo", who:"sophie", due:"30 Nov", tag:"High"},
      {id:"m5", title:"Month-end summary to David", col:"todo", who:"sophie", due:"2 Dec", tag:"Medium"}
    ]},
  "d-enquiries": {view:"board",
    columns:[{id:"new", name:"New"},{id:"contacted", name:"Contacted"},{id:"waiting", name:"Awaiting response"},{id:"requested", name:"Booking requested"},{id:"booked", name:"Booked"},{id:"closed", name:"Closed"}],
    cards:[
      {id:"e1", title:"ENQ-064, new patient examination (Google Search)", col:"new", who:"chloe", due:"In today 09:12", value:75},
      {id:"e2", title:"ENQ-063, hygiene appointment (Referral)", col:"contacted", who:"chloe", due:"Called 26 Nov", value:80},
      {id:"e3", title:"ENQ-062, aligner consultation (Google Search)", col:"waiting", who:"chloe", due:"Callback Mon", value:75},
      {id:"e4", title:"ENQ-061, emergency appointment (Direct phone)", col:"booked", who:"chloe", due:"Booked 25 Nov", value:90},
      {id:"e5", title:"ENQ-060, new patient examination (Referral)", col:"requested", who:"chloe", due:"Slot offered 25 Nov", value:75},
      {id:"e6", title:"ENQ-059, implant consultation (Google Search)", col:"waiting", who:"me", due:"Info sent 24 Nov", value:75},
      {id:"e7", title:"ENQ-058, routine examination (Other)", col:"booked", who:"chloe", due:"Booked 24 Nov", value:60},
      {id:"e8", title:"ENQ-057, hygiene appointment (Direct phone)", col:"closed", who:"chloe", due:"No reply after 3 tries", value:0}
    ]},
  "d-plans": {view:"board",
    columns:[{id:"presented", name:"Presented"},{id:"awaiting", name:"Awaiting decision"},{id:"accepted", name:"Accepted"},{id:"scheduled", name:"Scheduled"}],
    cards:[
      {id:"t1", title:"Niamh Murphy (PAT-1042), crown plan", col:"presented", who:"emma", due:"Presented 24 Nov", value:1150},
      {id:"t2", title:"Liam Doyle (PAT-1086), restorative plan", col:"presented", who:"me", due:"Presented 25 Nov", value:640},
      {id:"t3", title:"Ciara Quinn (PAT-1103), aligner plan", col:"presented", who:"emma", due:"Presented 26 Nov", value:3200},
      {id:"t4", title:"Eoin Gallagher (PAT-1117), denture plan", col:"presented", who:"me", due:"Presented 26 Nov", value:1480},
      {id:"t5", title:"Aoife Kelly (PAT-1091), implant plan", col:"awaiting", who:"me", due:"Courtesy call Mon", value:3900},
      {id:"t6", title:"Patrick Lynch (PAT-1064), bridge plan", col:"awaiting", who:"me", due:"Courtesy call Tue", value:2150},
      {id:"t7", title:"Orla Hayes (PAT-1072), endodontic plan", col:"awaiting", who:"emma", due:"Patient to call back", value:890},
      {id:"t8", title:"Seán Kavanagh (PAT-1110), restorative plan", col:"awaiting", who:"emma", due:"Courtesy call Wed", value:520},
      {id:"t9", title:"Gráinne Moran (PAT-1058), crown plan", col:"accepted", who:"me", due:"To schedule", value:1150},
      {id:"t10", title:"Declan Foley (PAT-1099), aligner plan", col:"accepted", who:"emma", due:"To schedule", value:2400},
      {id:"t11", title:"Maeve Doherty (PAT-1081), restorative plan", col:"accepted", who:"emma", due:"To schedule", value:380},
      {id:"t12", title:"Ronan Burke (PAT-1095), extraction plan", col:"accepted", who:"me", due:"To schedule", value:540},
      {id:"t13", title:"Tara Whelan (PAT-1049), crown plan", col:"scheduled", who:"me", due:"Booked 3 Dec", value:1150},
      {id:"t14", title:"Conor Reilly (PAT-1077), restorative plan", col:"scheduled", who:"emma", due:"Booked 8 Dec", value:460}
    ]}
};

/* The template gallery. from: a seeded doc whose contents the template copies. */
export const CANVAS_TEMPLATES = [
  {id:"t-page", kind:"page", title:"Blank page", sub:"Write anything. Type / for blocks", blank:true},
  {id:"t-sheet", kind:"sheet", title:"Blank sheet", sub:"Formulas, totals, tabs", blank:true},
  {id:"t-tracker", kind:"tracker", title:"Blank tracker", sub:"Table and board views", blank:true},
  {id:"t-pipeline", kind:"pipeline", title:"Blank pipeline", sub:"Stages you drag cards through", blank:true},
  {id:"t-meeting", kind:"page", title:"Meeting notes", sub:"Who was there, decisions, actions", from:"t-meeting"},
  {id:"t-sop", kind:"page", title:"SOP", sub:"Purpose, owner, version, operational steps", from:"d-tpl-sop"},
  {id:"t-huddle", kind:"page", title:"Morning huddle", sub:"Today, yesterday, anything else", from:"d-tpl-huddle"},
  {id:"t-close", kind:"sheet", title:"Daily close", sub:"POS, cash and payment link against the ledger", from:"d-tpl-close"},
  {id:"t-chair", kind:"sheet", title:"Chair minutes", sub:"Booked against available, per surgery", from:"d-chair"},
  {id:"t-checklist", kind:"tracker", title:"Month-end checklist", sub:"Owners, due dates, status", from:"d-monthend"},
  {id:"t-enquiry", kind:"pipeline", title:"Enquiry pipeline", sub:"New to booked, by channel", from:"d-enquiries"},
  {id:"t-onboard", kind:"page", title:"Staff onboarding", sub:"The first week, step by step", from:"d-onboarding"}
];
