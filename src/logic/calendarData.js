/* Seed data for Work › Calendar. Re-skin per client like data.js.
   Practice meetings, agent routines and admin tasks only. Patient
   appointments live in the Diary module, not here.
   Days are relative, so the demo always opens on a full week:
   - series: repeat on ISO weekdays (1 = Monday ... 7 = Sunday)
   - events: day = days from this week's Monday (negative = earlier weeks)
   - tasks: due = days from today */

export const CAL_PEOPLE = {
  me:     {name:"David O'Malley", initials:"DO", tint:"var(--accent)"},
  sophie: {name:"Sophie Ryan", initials:"SR", tint:"#9fd6f0"},
  emma:   {name:"Dr. Emma Byrne", initials:"EB", tint:"#e6c78a"},
  sarah:  {name:"Sarah Walsh", initials:"SW", tint:"#c8b4f0"},
  chloe:  {name:"Chloe Brennan", initials:"CB", tint:"#e2a08c"},
  megan:  {name:"Megan O'Connor", initials:"MO", tint:"#a8e0c0"},
  rachel: {name:"Rachel Nolan", initials:"RN", tint:"#f0c48a"},
  acct:   {name:"External accountant", initials:"EA", tint:"#b8c4d0"}
};

/* kind: meeting | call | routine (an agent runs it) | focus (time blocked for work) */
export const CAL_SERIES = [
  {id:"s-brief", title:"Morning briefing", kind:"routine", days:[1,2,3,4,5], start:"07:30", end:"07:45",
   agent:"Briefing", note:"Reads the practice overnight and posts the things that need David to Home: chair minutes, gaps, open closes and approvals."},
  {id:"s-huddle", title:"Morning huddle", kind:"meeting", days:[1,2,3,4,5], start:"08:30", end:"08:45",
   who:["me","emma","sarah","sophie","chloe"], place:"Staff room"},
  {id:"s-recall", title:"Recall queue review", kind:"routine", days:[1,3,5], start:"09:00", end:"09:20",
   agent:"Recall Agent", note:"Lists recalls due and flags any that need a person to look. 18 due this month, 6 flagged for review."},
  {id:"s-callbacks", title:"Enquiry callbacks", kind:"routine", days:[1,2,3,4,5], start:"10:00", end:"10:20",
   agent:"Booking Agent", note:"Drafts callbacks for new enquiries and cancelled slots, and parks them for Chloe to approve."},
  {id:"s-watch", title:"Diary sweep", kind:"routine", days:[1,2,3,4,5], start:"12:30", end:"12:45",
   agent:"Ops Watchdog", note:"Checks both surgeries for gaps, cancellations and DNAs since the morning and posts what changed."},
  {id:"s-sop", title:"SOP review with Sophie", kind:"meeting", days:[2], start:"13:15", end:"13:45",
   who:["me","sophie"], place:"Practice office"},
  {id:"s-weekly", title:"Weekly practice meeting", kind:"meeting", days:[3], start:"13:00", end:"13:45",
   who:["me","emma","sarah","sophie","chloe","megan","rachel"], place:"Staff room"},
  {id:"s-reviews", title:"Review requests", kind:"routine", days:[2,4], start:"16:00", end:"16:15",
   agent:"Practice Growth Agent", note:"Drafts review requests for patients seen this week. Nothing goes out until David approves. 5 waiting now."},
  {id:"s-export", title:"Accountant export", kind:"routine", days:[5], start:"16:30", end:"17:00",
   agent:"Finance Agent", note:"Prepares the week's export for the external accountant. Sophie approves before it is sent."},
  {id:"s-close", title:"Daily close check", kind:"routine", days:[1,2,3,4,5], start:"18:00", end:"18:15",
   agent:"Finance Agent", note:"Compares the day's POS, cash and payment links against the ledger and flags any difference to Sophie."}
];

export const CAL_EVENTS = [
  {day:-5, title:"Dental lab collection times", kind:"call", start:"11:00", end:"11:30", who:["me","sophie"], meet:true},
  {day:-3, title:"SOP-003 v1.2 sign-off", kind:"meeting", start:"14:00", end:"14:45", who:["me","sarah","sophie"], place:"Practice office"},
  {day:-2, title:"Month-end planning", kind:"focus", start:"10:00", end:"11:00", who:["me","sophie"]},
  {day:0, title:"Associate agreement chat, Emma", kind:"meeting", start:"12:45", end:"13:15", who:["me","emma"], place:"Practice office"},
  {day:0, title:"Treatment plan follow-up review", kind:"meeting", start:"17:30", end:"18:00", who:["me","emma","sophie"], place:"Practice office"},
  {day:1, title:"Recall list check", kind:"call", start:"17:15", end:"17:45", who:["me","chloe"], meet:true},
  {day:1, title:"Card terminal check", kind:"focus", start:"08:00", end:"08:25", who:["sophie"], place:"Reception"},
  {day:2, title:"Accountant call, November numbers", kind:"call", start:"15:00", end:"15:45", who:["me","sophie","acct"], meet:true},
  {day:3, title:"VIS-207 review", kind:"meeting", start:"12:45", end:"13:15", who:["me","sophie"], place:"Practice office"},
  {day:4, title:"SOP-003 v1.3 draft review", kind:"meeting", start:"13:00", end:"13:45", who:["me","sarah","sophie"], place:"Practice office"},
  {day:4, title:"Fill APT-1127 gap, Surgery 2", kind:"focus", start:"14:15", end:"15:00", who:["chloe"], place:"Reception"},
  {day:4, title:"Daily close, CASH-050 check", kind:"call", start:"17:30", end:"17:50", who:["me","sophie"], meet:true},
  {day:7, title:"December rota sign-off", kind:"meeting", start:"12:45", end:"13:15", who:["me","sophie"], place:"Practice office"},
  {day:8, title:"Phone script review", kind:"meeting", start:"13:00", end:"13:30", who:["sophie","chloe"], place:"Reception"},
  {day:9, title:"Surgery 2 equipment service", kind:"focus", start:"07:30", end:"08:30", who:["me","sophie"], place:"Surgery 2"},
  {day:10, title:"Q1 recall planning", kind:"meeting", start:"13:00", end:"13:45", who:["me","sophie","chloe"], place:"Practice office"},
  {day:11, title:"Christmas opening hours sign-off", kind:"call", start:"11:00", end:"11:30", who:["me","chloe"], meet:true}
];

/* All-day checklists on the given weekdays. The first one is already ticked on past days. */
export const CAL_CHECKLISTS = [
  {title:"Surgery opening checklist", days:[1,3,5]},
  {title:"Reception opening checklist", days:[1,3,5]},
  {title:"Daily close checklist", days:[1,3,5]}
];

/* Up next. leverage: 1 to 5, how much finishing it moves the practice. mins: how long it takes. */
export const CAL_TASKS = [
  {title:"Chase comments on the DPA draft", due:-2, leverage:4, priority:"High", mins:15},
  {title:"Sign off VIS-207", due:0, leverage:5, priority:"High", mins:20},
  {title:"Review CASH-050, €50 not in ledger", due:0, leverage:5, priority:"High", mins:15},
  {title:"Recall review, Aoife Kelly (PAT-1091)", due:0, leverage:4, priority:"High", mins:15},
  {title:"Booking callback, ENQ-064", due:0, leverage:4, priority:"High", mins:10},
  {title:"Offer the APT-1127 slot to the callback list", due:0, leverage:4, priority:"High", mins:15},
  {title:"Approve SOP-003 v1.3 draft", due:1, leverage:4, priority:"Medium", mins:30},
  {title:"Check the 6 recalls flagged for review", due:2, leverage:4, priority:"Medium", mins:30},
  {title:"Approve 5 review requests", due:1, leverage:3, priority:"Medium", mins:10},
  {title:"Approve accountant export, November", due:3, leverage:4, priority:"Medium", mins:20},
  {title:"Update booking rules v1", due:5, leverage:3, priority:"Medium", mins:45},
  {title:"Sign off the December rota", due:6, leverage:2, priority:"Low", mins:30},
  {title:"Update the staff onboarding page", due:9, leverage:2, priority:"Low", mins:45}
];
