import { useState } from "react";
import { usePx, go, eur, fmt, staffName, decideApproval, resetDemo, setRole, ROLE_LABEL, can, patientName, typeName } from "../store";
import { period, capacity, closeState, dateLabel } from "../selectors";
import { PX_AGENTS, runAgent } from "../agents";
import { Page, Card, Pill, Btn, Banner, Empty, openDrawer, useResult, Stats } from "../ui";
import AgentFace from "../../components/AgentFace";
import FrontDesk from "./FrontDesk";
import Diary from "./Diary";
import Patients from "./Patients";
import Clinical from "./Clinical";
import Growth from "./Growth";
import Finance from "./Finance";
import PracticeDashboard from "./Dashboard";
import type { DemoState, RoleKey } from "../types";
export { DemoBadge } from "../ui";
export { PracticeDashboard };

export function PracticeRouter({ page, section }: { page: string; section: string }) {
  switch (page) {
    case "Front Desk": return <FrontDesk section={section} />;
    case "Diary": return <Diary section={section} />;
    case "Patients": return <Patients section={section} />;
    case "Clinical Operations": return <Clinical section={section} />;
    case "Growth & Retention": return <Growth section={section} />;
    case "Finance": return <Finance section={section} />;
  }
  return null;
}

/* ---------- Agents → Runs & evidence ---------- */
export function AgentConsole() {
  const s = usePx();
  const [sel, setSel] = useState("briefing");
  const a = PX_AGENTS.find(x => x.id === sel)!;
  const runs = s.runs.filter(r => r.agentId === sel).slice().reverse();
  const last = runs[0];
  return (
    <Page title="Runs and evidence" sub="Seven practice agents. “Run now” executes deterministic local logic over the shared demo state: no model call, no external API, no clinical advice. Anything sensitive becomes a draft task or an approval.">
      <div className="px-grid px-side-main">
        <Card title="Agents" tight>
          <div className="px-list">{PX_AGENTS.map(x => { const r = s.runs.filter(y => y.agentId === x.id).pop();
            return <div key={x.id} className="click" style={sel === x.id ? { background: "var(--accent-faint)" } : undefined} onClick={() => setSel(x.id)}>
              <AgentFace shape={x.shape} state={r?.status === "Awaiting approval" ? "waiting" : r?.status === "Draft task created" ? "attention" : "complete"} tint={x.tint} size={"30"} />
              <span style={{ flex: 1, minWidth: 0 }}><span className="px-ink">{x.name}</span><br /><span className="px-faint px-trunc" style={{ display: "block" }}>{x.job}</span></span>
              {r && <span className="px-faint" style={{ fontSize: 11 }}>{r.at.slice(11)}</span>}
            </div>; })}</div>
        </Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Card title={a.name} meta={a.job} right={<Btn kind="primary" onClick={() => runAgent(a.id)}>Run now</Btn>}>
            <dl className="px-kv">
              <dt>Input records</dt><dd>{a.inputs.join(" · ")}</dd>
              <dt>Guardrail</dt><dd>{a.guardrail}</dd>
              <dt>Data access</dt><dd>Scoped to the records listed; no unrestricted patient data</dd>
            </dl>
          </Card>
          {last && <Card title="Most recent run" meta={last.id + " · " + last.at.replace("T", " ")} right={<Pill s={last.status} tone={last.status === "Completed" ? "ok" : "warn"} />}>
            <div className="px-ink" style={{ fontSize: 13.5, lineHeight: 1.55 }}>{last.summary}</div>
            <div className="px-eyebrow" style={{ margin: "12px 0 6px" }}>Evidence</div>
            <div className="px-row">{last.evidence.map((e, i) => <Btn key={i} sm onClick={() => go(e.page, e.section)}>{e.label}</Btn>)}{!last.evidence.length && <span className="px-faint">No open items found.</span>}</div>
            <div className="px-eyebrow" style={{ margin: "12px 0 6px" }}>Proposed next action</div>
            <div className="px-note">{last.proposed.replace(/\.$/, "")}. Approval: {last.status === "Awaiting approval" ? "waiting on the responsible person" : last.status === "Draft task created" ? "draft task created, owner assigned" : "not needed"}.</div>
          </Card>}
          <Card title="History" meta={runs.length + " runs"} tight>
            <div className="px-list">{runs.map(r => <div key={r.id}><span className="px-faint" style={{ width: 90 }}>{r.at.slice(5).replace("T", " ")}</span><span className="px-trunc" style={{ flex: 1 }}>{r.summary}</span><Pill s={r.status} tone={r.status === "Completed" ? "ok" : "warn"} /></div>)}</div>
          </Card>
        </div>
      </div>
    </Page>
  );
}

/* ---------- Agents → Approvals: practice approval queue above the shell's list ---------- */
export function PracticeApprovals() {
  const s = usePx();
  const [res, setRes] = useResult();
  const list = s.approvals.slice().sort((a, b) => (a.status === "Pending" ? -1 : 1) - (b.status === "Pending" ? -1 : 1));
  return (
    <div className="px-page" style={{ paddingBottom: 0 }}>
      {res && <Banner tone={res.ok ? "ok" : "bad"}>{res.message}</Banner>}
      <Card title="Practice approvals" meta={s.approvals.filter(a => a.status === "Pending").length + " pending · role preview: " + ROLE_LABEL[s.role]} tight>
        <div className="px-list">{list.map(a => <div key={a.id} style={{ alignItems: "flex-start" }}>
          <Pill s={a.kind} tone="accent" />
          <span style={{ flex: 1, minWidth: 0 }}><span className="px-ink">{a.title}</span><br /><span className="px-faint">{a.detail} Requested by {staffName(s, a.requestedBy)} · approver: {a.approverRoles.join(" or ")}</span></span>
          {a.status === "Pending" ? <div className="px-row"><Btn sm kind="primary" onClick={() => setRes(decideApproval(a.id, true))}>Approve</Btn><Btn sm kind="ghost" onClick={() => setRes(decideApproval(a.id, false))}>Reject</Btn></div> : <Pill s={a.status} />}
        </div>)}</div>
      </Card>
    </div>
  );
}

/* ---------- Home rail briefing ---------- */
export function HomeBriefing() {
  const s = usePx();
  const p = period(s), c = capacity(s), cs = closeState(s);
  const rel = s.appointments.find(a => a.id === "APT-1127")!;
  const filled = s.appointments.some(a => a.date === s.nowDate && a.status !== "Cancelled" && a.surgeryId === rel.surgeryId && a.start === rel.start);
  const items: [string, string, string, string][] = [
    [p.dna + " of " + (p.attended + p.dna) + " appointments missed this month (" + (p.dnaRate * 100).toFixed(1) + "%)", "Target ≤" + s.targets.dna + "%", "Dashboard", "capacity"],
    [filled ? "14:15 slot refilled from the waitlist" : "45-minute slot open at 14:15 (Surgery 2)", "APT-1127 cancelled 08:12", "Diary", "waitlist"],
    [cs.diff ? "Today's close is " + eur(cs.diff) + " out" : "Today's close reconciled", cs.c.id + " · Sophie Ryan", "Finance", "close"],
    [p.recallReview + " of " + p.recallDue + " due recalls need review", "No contact until reviewed", "Growth & Retention", "recalls"],
    ["Chair time today " + c.booked + "/" + c.sched + " min (" + (c.pct * 100).toFixed(1) + "%)", c.count + " booked, " + c.free + " min free", "Diary", "calendar"],
  ];
  return (
    <div className="px-card" style={{ flex: "none" }}>
      <div className="px-card-h"><h3>Practice briefing</h3><span className="px-meta">Demo data · {dateLabel(s.nowDate)} {fmt(s.nowMin)}</span></div>
      <div className="px-list">{items.map(([t, h, pg, sec], i) => <div key={i} className="click" onClick={() => go(pg, sec)}><span style={{ flex: 1, minWidth: 0 }}><span className="px-ink">{t}</span><br /><span className="px-faint">{h}</span></span></div>)}</div>
    </div>
  );
}

/* ---------- Settings: practice profile, roles, systems, experience ---------- */
const SYSTEMS: [string, string, string, string][] = [
  ["Coincidental", "Discovery required", "Reported existing practice management software: clinical notes, diary, patient data, payments, communications. Online booking is offered by the vendor as an add-on; David's current setup reportedly does not use it. Data access, API and write permissions to validate. Treated as potential clinical system of record until migration, data integrity, audit, records governance and clinical safety are assessed.", "Mock CSV import preview and field mapping only. No live sync."],
  ["Google Sheets", "Current (reported)", "Basic finance tracking today. Sample schema: date, receipt reference, payment channel, amount, reconciliation status.", "Export/import to validate."],
  ["Point of sale", "Discovery required", "Provider to confirm. Card terminal batches are represented as mocked payment events.", "No integration claimed."],
  ["Payment links / Apple Pay / Google Pay", "Proposed", "Discussed for deposits and balances. No processor chosen.", "Mock checkout only."],
  ["Third-party patient financing", "Discovery required", "Mentioned for larger cases; provider to confirm.", "Settlements shown as simulated receipts."],
  ["Email / SMS", "Simulated", "Communications currently run through the practice software. Demo shows draft, approval and simulated delivery.", "Provider and messaging permissions to validate."],
  ["Accounting", "Proposed", "No accounting package confirmed. CSV export for the accountant now; integration later if wanted.", "No Xero or Sage adoption assumed."],
];
export function PracticeSettings() {
  const s = usePx();
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <div className="px-page" style={{ paddingBottom: 0 }}>
      <div className="px-grid px-g3">
        <Card title="Organisation" meta="provisional">
          <dl className="px-kv">
            <dt>Name</dt><dd>Dental Practice OS <span className="px-faint">(working name)</span></dd>
            <dt>Owner</dt><dd>David O'Malley, principal dentist</dd>
            <dt>Country</dt><dd>Ireland (assumption, confirm)</dd>
            <dt>Currency · timezone</dt><dd>EUR · Europe/Dublin (assumption)</dd>
            <dt>Sites</dt><dd>1 site · Surgery 1, Surgery 2</dd>
            <dt>Team</dt><dd>{s.staff.length} staff · emails @practice.example</dd>
          </dl>
        </Card>
        <Card title="Role preview" meta="simulated, not security enforcement">
          <div className="px-list" style={{ margin: "-6px -16px" }}>{(Object.keys(ROLE_LABEL) as RoleKey[]).map(r => <div key={r} className="click" onClick={() => setRole(r)} style={s.role === r ? { background: "var(--accent-faint)" } : undefined}><span style={{ flex: 1 }}>{ROLE_LABEL[r]}</span>{s.role === r && <Pill s="Viewing" tone="accent" />}</div>)}</div>
          <div className="px-help" style={{ marginTop: 10 }}>Owner: business metrics and authorised records. Reception: booking and admin only. Clinicians: assigned clinical context. Nurses: permitted operational tasks. Accountant: financial exports, no clinical notes.</div>
        </Card>
        <Card title="Experience" meta="demo controls">
          <div className="px-note">Reset restores the exact seeded state: capacity 570/720, €50 close difference, 6 of 18 recalls in review, every story back to its start.</div>
          {done && <Banner tone="ok">Demo data reset.</Banner>}
          <div className="px-row" style={{ marginTop: 10 }}>
            {!confirm ? <Btn kind="danger" onClick={() => { setConfirm(true); setDone(false); }}>Reset demo data</Btn> : <><Btn kind="danger" onClick={() => { resetDemo(); setConfirm(false); setDone(true); }}>Confirm reset</Btn><Btn kind="ghost" onClick={() => setConfirm(false)}>Keep current state</Btn></>}
          </div>
          <div className="px-help" style={{ marginTop: 8 }}>Booking deposits and contact rules: <button className="px-link" onClick={() => go("Diary", "rules")}>Diary → Booking rules</button></div>
        </Card>
      </div>
      <Card title="Systems" meta="Current (reported) · Proposed · Discovery required · Simulated. Nothing is live-connected." tight>
        <table className="px-table"><thead><tr><th>System</th><th>Status</th><th>What we know</th><th>In this demo</th></tr></thead>
          <tbody>{SYSTEMS.map(r => <tr key={r[0]}><td className="strong">{r[0]}</td><td><Pill s={r[1]} /></td><td className="px-dim" style={{ maxWidth: 560 }}>{r[2]}</td><td className="px-faint">{r[3]}</td></tr>)}</tbody></table>
      </Card>
      <Card title="Governance and production requirements" meta="design and validation requirements, not existing certifications">
        <div className="px-grid px-g4" style={{ fontSize: 12.5 }}>
          {[["Data ownership", "Practice owns its data; platform licensing, IP and data rights subject to contract"], ["Export", "Full CSV export of practice data; accountant view redacts clinical fields"], ["Access audit", "Every action written to Activity with actor, time and object"], ["Integration and migration", "Coincidental data access, mapping and records governance to assess first"],
            ["Access controls", "Role-based access to validate before production"], ["Encryption, backup, restore", "To specify and test"], ["Retention and data rights", "Retention schedule and subject-rights process to agree"], ["DPA", "Data processing agreement draft for review"]].map(([k, v]) => <div key={k}><div className="px-ink">{k}</div><div className="px-faint">{v}</div></div>)}
        </div>
        <div className="px-note" style={{ marginTop: 12 }}>This demo is not a signed scope, proposal, commercial offer or claim of regulatory compliance. Agents: owner-approved actions only; write and outbound steps always need a person.</div>
      </Card>
    </div>
  );
}

/* ---------- Records → Practice data ---------- */
export function PracticeRecords() {
  const s = usePx();
  const [kind, setKind] = useState("Appointments");
  const [q, setQ] = useState("");
  const sets: Record<string, { cols: string[]; rows: { id: string; cells: string[]; open?: () => void }[] }> = {
    Patients: { cols: ["ID", "Name", "Source", "Consent"], rows: s.patients.map(p => ({ id: p.id, cells: [p.id, p.name, p.source, p.optedOut ? "Opted out" : "Yes"], open: () => openDrawer(p.id) })) },
    Appointments: { cols: ["ID", "Date", "Time", "Type", "Patient", "Status"], rows: s.appointments.slice().sort((a, b) => b.date.localeCompare(a.date) || a.start - b.start).map(a => ({ id: a.id, cells: [a.id, a.date, fmt(a.start), typeName(s, a.typeId), patientName(s, a.patientId), a.status], open: () => openDrawer(a.id) })) },
    Enquiries: { cols: ["ID", "Name", "Source", "Status"], rows: s.enquiries.map(e => ({ id: e.id, cells: [e.id, e.name, e.source, e.status], open: () => go("Front Desk", "enquiries") })) },
    Visits: { cols: ["ID", "Date", "Patient", "SOP version", "Steps done"], rows: s.visits.map(v => ({ id: v.id, cells: [v.id, v.date, patientName(s, v.patientId), v.sopVersionId, v.checklist.filter(c => c.doneBy).length + "/5"], open: () => go("Clinical Operations", "visits") })) },
    "SOP versions": { cols: ["ID", "SOP", "Version", "Status"], rows: s.sopVersions.map(v => ({ id: v.id, cells: [v.id, v.sopId, v.version, v.status], open: () => go("Clinical Operations", "library") })) },
    Invoices: { cols: ["ID", "Date", "Patient", "Total"], rows: s.invoices.map(i => ({ id: i.id, cells: [i.id, i.date, patientName(s, i.patientId), eur(i.totalCents)], open: () => go("Finance", "balances") })) },
    Payments: { cols: ["ID", "Date", "Method", "Kind", "Amount", "Batch"], rows: s.payments.map(p => ({ id: p.id, cells: [p.id, p.date, p.method, p.kind, eur(p.amountCents), p.batch], open: () => go("Finance", "payments") })) },
    Recalls: { cols: ["ID", "Patient", "Due", "Status"], rows: s.recalls.map(r => ({ id: r.id, cells: [r.id, patientName(s, r.patientId), r.due, r.status], open: () => go("Growth & Retention", "recalls") })) },
    Tasks: { cols: ["ID", "Title", "Owner", "Status"], rows: s.tasks.map(t => ({ id: t.id, cells: [t.id, t.title, staffName(s, t.ownerId), t.status], open: () => go(t.page, t.section) })) },
    "Agent runs": { cols: ["ID", "Agent", "At", "Status"], rows: s.runs.map(r => ({ id: r.id, cells: [r.id, r.agentId, r.at, r.status], open: () => go("Agents", "runs") })) },
  };
  const set = sets[kind];
  const rows = set.rows.filter(r => !q || r.cells.join(" ").toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="px-page" style={{ paddingTop: 0 }}>
      <Stats items={Object.entries(sets).slice(0, 6).map(([k, v]) => ({ l: k, v: v.rows.length, go: () => setKind(k), tone: k === kind ? "accent" : undefined }))} />
      <div className="px-grid px-side-main">
        <Card title="Entities" tight>
          <div className="px-list">{Object.entries(sets).map(([k, v]) => <div key={k} className="click" style={k === kind ? { background: "var(--accent-faint)" } : undefined} onClick={() => setKind(k)}><span style={{ flex: 1 }}>{k}</span><span className="px-faint">{v.rows.length}</span></div>)}</div>
          <div className="px-note" style={{ padding: "10px 16px" }}>Relationships: Patient → Appointment → Visit → SOP version → Tasks; Appointment → Deposit → Invoice → Payment allocation; Recall → Patient → Appointment. Sample records.</div>
        </Card>
        <Card title={kind} meta={rows.length + " sample records"} right={<input className="px-input" value={q} onChange={e => setQ(e.target.value)} placeholder={"Search " + kind.toLowerCase()} aria-label="Search records" style={{ height: 28 }} />} tight>
          <div className="px-scroll y" style={{ maxHeight: 620 }}><table className="px-table"><thead><tr>{set.cols.map(c => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>{rows.slice(0, 250).map(r => <tr key={r.id} className="click" onClick={r.open}>{r.cells.map((c, i) => <td key={i} className={i === 0 ? "strong" : ""}>{c}</td>)}</tr>)}</tbody></table>
            {!rows.length && <Empty>No matches.</Empty>}</div>
        </Card>
      </div>
    </div>
  );
}
export { can, Stats as _Stats };
export type { DemoState };
