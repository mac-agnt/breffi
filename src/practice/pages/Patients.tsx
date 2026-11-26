import { useState } from "react";
import { usePx, fmt, eur, staffName, typeName, patientName, setPlanStatus, can, go, reviewRecall, ROLE_LABEL } from "../store";
import { dateLabel, period } from "../selectors";
import { Page, Card, Stats, Pill, Btn, Tabs, Banner, Empty, openDrawer, patientTimeline, useResult } from "../ui";
import type { DemoState, PlanStatus, RecallStatus } from "../types";

export default function Patients({ section }: { section: string }) {
  const s = usePx();
  if (section === "journey") return <Journey s={s} />;
  if (section === "plans") return <Plans s={s} />;
  if (section === "followups") return <FollowUps s={s} />;
  if (section === "documents") return <Documents s={s} />;
  return <Directory s={s} />;
}

function Directory({ s }: { s: DemoState }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "next" | "balance" | "recall">("all");
  const p = period(s);
  const rows = s.patients.map(pt => {
    const next = s.appointments.filter(a => a.patientId === pt.id && a.status === "Confirmed" && (a.date > s.nowDate || (a.date === s.nowDate && a.start >= s.nowMin))).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)[0];
    const last = s.appointments.filter(a => a.patientId === pt.id && a.status === "Completed").sort((a, b) => b.date.localeCompare(a.date))[0];
    const bal = s.invoices.filter(i => i.patientId === pt.id).reduce((n, i) => n + i.totalCents - s.payments.filter(x => x.invoiceId === i.id).reduce((m, x) => m + x.allocatedCents, 0), 0);
    const rc = s.recalls.find(r => r.patientId === pt.id);
    return { pt, next, last, bal, rc };
  }).filter(r => (!q || (r.pt.name + r.pt.id).toLowerCase().includes(q.toLowerCase())) &&
    (filter === "all" || (filter === "next" && r.next) || (filter === "balance" && r.bal > 0) || (filter === "recall" && r.rc && r.rc.status !== "Booked")));
  return (
    <Page title="Patients" sub={"Sample records: " + s.patients.length + " of " + p.activePatients.toLocaleString("en-IE") + " active patients (aggregate). Synthetic names, masked contact details, no clinical histories."}
      right={<div className="px-row"><input className="px-input" value={q} onChange={e => setQ(e.target.value)} placeholder="Search name or PAT-ID" aria-label="Search patients" style={{ width: 220 }} />
        <Tabs value={filter} options={[["all", "All"], ["next", "Booked"], ["balance", "Balance"], ["recall", "Recall"]]} onChange={setFilter} /></div>}>
      <Stats items={[
        { l: "Active patients", v: p.activePatients.toLocaleString("en-IE"), h: "aggregate, illustrative" },
        { l: "Sample records here", v: s.patients.length, h: "deterministic seed" },
        { l: "Booked ahead", v: s.patients.filter(x => s.appointments.some(a => a.patientId === x.id && a.status === "Confirmed" && a.date >= s.nowDate)).length },
        { l: "With a balance", v: s.invoices.filter(i => i.totalCents > s.payments.filter(x => x.invoiceId === i.id).reduce((m, x) => m + x.allocatedCents, 0)).length, go: () => go("Finance", "balances") },
        { l: "Opted out of contact", v: s.patients.filter(x => x.optedOut).length },
      ]} />
      <Card title="Directory" meta={rows.length + " sample records"} tight>
        <div className="px-scroll y" style={{ maxHeight: 640 }}><table className="px-table">
          <thead><tr><th>Patient</th><th>ID</th><th>Contact preference</th><th>Next appointment</th><th>Last visit</th><th className="num">Balance</th><th>Recall</th></tr></thead>
          <tbody>{rows.slice(0, 200).map(r => (
            <tr key={r.pt.id} className="click" onClick={() => openDrawer(r.pt.id)}>
              <td className="strong">{r.pt.name}</td><td className="px-faint">{r.pt.id}</td>
              <td>{r.pt.optedOut ? <Pill s="Opted out" /> : [r.pt.consentSms && "SMS", r.pt.consentEmail && "Email"].filter(Boolean).join(", ") || "Phone only"}</td>
              <td>{r.next ? dateLabel(r.next.date) + " " + fmt(r.next.start) : <span className="px-faint">—</span>}</td>
              <td>{r.last ? dateLabel(r.last.date) : <span className="px-faint">—</span>}</td>
              <td className="num">{can("finance.view") ? (r.bal ? eur(r.bal) : "—") : "hidden"}</td>
              <td>{r.rc ? <Pill s={r.rc.status} /> : <span className="px-faint">—</span>}</td>
            </tr>))}</tbody>
        </table></div>
      </Card>
    </Page>
  );
}

function Journey({ s }: { s: DemoState }) {
  const [pid, setPid] = useState("PAT-1042");
  const pt = s.patients.find(x => x.id === pid)!;
  const STAGES = ["Enquiry", "Booked", "Arrived", "Completed", "Checkout", "Recall"];
  const enq = s.enquiries.find(e => e.patientId === pid);
  const apts = s.appointments.filter(a => a.patientId === pid);
  const reached = [!!enq || apts.length > 0, apts.some(a => a.status !== "Cancelled"), apts.some(a => ["Arrived", "In surgery", "Ready for checkout", "Completed"].includes(a.status)), apts.some(a => ["Ready for checkout", "Completed"].includes(a.status)), apts.some(a => a.invoiceId), s.recalls.some(r => r.patientId === pid)];
  const openTasks = s.tasks.filter(t => t.status === "Open" && (t.relatedId === pid || t.title.includes(pid) || (enq && t.relatedId === enq.id) || s.recalls.some(r => r.patientId === pid && r.id === t.relatedId)));
  return (
    <Page title="Patient journey" sub="Enquiry → booked → arrived → completed → checkout → recall, for one patient, from the same records the Diary and Finance use."
      right={<Tabs value={pid} options={[["PAT-1042", "Niamh Murphy"], ["PAT-1091", "Aoife Kelly"], ["PAT-1086", "Liam Doyle"]]} onChange={setPid} />}>
      <Card title={pt.name + " · " + pt.id} right={<Btn sm onClick={() => openDrawer(pid)}>Open record</Btn>}>
        <div className="px-steps">{STAGES.map((l, i) => <span key={l} className={"px-step" + (reached[i] ? " done" : "") + (reached[i] && !reached[i + 1] ? " on" : "")}>{reached[i] ? "✓ " : ""}{l}</span>)}</div>
      </Card>
      <div className="px-grid px-wide-narrow">
        <Card title="Timeline" meta="newest first">
          <div className="px-tl">{patientTimeline(s, pid).map((e, i) => <div key={i}><span className="px-faint">{e.at.replace("T", " ").slice(5, 16)}</span> · {e.text}</div>)}</div>
          {!patientTimeline(s, pid).length && <Empty>No events yet.</Empty>}
        </Card>
        <Card title="Unresolved admin" meta={openTasks.length + " open"} tight>
          <div className="px-list">{openTasks.map(t => <div key={t.id} className="click" onClick={() => go(t.page, t.section)}><span style={{ flex: 1 }}><span className="px-ink">{t.title}</span><br /><span className="px-faint">{t.next} · {staffName(s, t.ownerId)}</span></span><Pill s={t.priority} tone={t.priority === "High" ? "warn" : ""} /></div>)}
            {!openTasks.length && <Empty>Nothing outstanding for this patient.</Empty>}</div>
        </Card>
      </div>
    </Page>
  );
}

const PLAN_COLS: PlanStatus[] = ["Presented", "Awaiting decision", "Accepted", "Scheduled", "Completed", "Declined"];
function Plans({ s }: { s: DemoState }) {
  const [sel, setSel] = useState<string | null>(s.plans.find(p => p.feeCents === 280000)?.id || null);
  const p = period(s);
  const plan = sel ? s.plans.find(x => x.id === sel) : undefined;
  const clin = can("plan.edit");
  return (
    <Page title="Treatment plans" sub="Clinician-created plans only. Open plan value is a proposal awaiting a patient decision, not revenue or a receivable. Decisions are recorded neutrally.">
      <Stats items={[{ l: "Open plans", v: p.openPlans, h: "presented or awaiting decision" }, { l: "Open plan value", v: eur(p.openPlanCents), h: "not revenue" }, { l: "Accepted", v: s.plans.filter(x => x.status === "Accepted").length }, { l: "Declined", v: s.plans.filter(x => x.status === "Declined").length }]} />
      <div className="px-grid px-main-side">
        <Card title="By status" tight>
          <div className="px-kanban">{PLAN_COLS.map(c => { const items = s.plans.filter(x => x.status === c); return <div key={c} className="px-col"><div className="px-col-h">{c}<span className="px-faint" style={{ marginLeft: "auto", fontWeight: 400 }}>{eur(items.reduce((n, x) => n + x.feeCents, 0))}</span></div>
            <div className="px-col-b">{items.map(x => <div key={x.id} className={"px-mini" + (sel === x.id ? " sel" : "")} onClick={() => setSel(x.id)}><b className="px-ink">{patientName(s, x.patientId)}</b><div className="px-faint" style={{ fontSize: 11 }}>{x.title} · {eur(x.feeCents)}</div></div>)}</div></div>; })}</div>
        </Card>
        {plan ? <Card title={plan.id + " · " + plan.title} right={<Pill s={plan.status} />}>
          <dl className="px-kv">
            <dt>Patient</dt><dd><button className="px-link" onClick={() => openDrawer(plan.patientId)}>{patientName(s, plan.patientId)}</button></dd>
            <dt>Clinician</dt><dd>{staffName(s, plan.clinicianId)}</dd>
            <dt>Proposed fee</dt><dd>{eur(plan.feeCents)} (approved, illustrative)</dd>
            <dt>Presented</dt><dd>{plan.presentedAt}</dd>
            <dt>Follow-up owner</dt><dd>{staffName(s, plan.ownerId)}</dd>
            <dt>Plan content</dt><dd>{clin ? "Editable by the clinician in the practice management system (placeholder)" : "Clinician-controlled. Not editable in the " + ROLE_LABEL[s.role] + " preview"}</dd>
          </dl>
          <div className="px-eyebrow" style={{ margin: "12px 0 6px" }}>Record the patient's decision</div>
          <div className="px-row">{(["Awaiting decision", "Accepted", "Declined"] as PlanStatus[]).filter(x => x !== plan.status).map(x => <Btn key={x} sm onClick={() => setPlanStatus(plan.id, x)}>{x}</Btn>)}
            {plan.status === "Accepted" && <Btn sm kind="primary" onClick={() => { setPlanStatus(plan.id, "Scheduled"); go("Diary", "calendar"); }}>Schedule in Diary</Btn>}</div>
          <div className="px-help" style={{ marginTop: 6 }}>No auto-generated diagnoses or recommendations, and no pressure tactics. Follow-up is an administrative reminder only.</div>
        </Card> : <Card title="Select a plan"><Empty>Pick a card.</Empty></Card>}
      </div>
    </Page>
  );
}

const FU: RecallStatus[] = ["Due", "Needs review", "Contact approved", "Contacted", "Booked", "Deferred", "Opted out"];
function FollowUps({ s }: { s: DemoState }) {
  const [res, setRes] = useResult();
  const [st, setSt] = useState<RecallStatus | "all">("all");
  const rows = s.recalls.filter(r => st === "all" || r.status === st).sort((a, b) => a.due.localeCompare(b.due));
  return (
    <Page title="Follow-ups and recalls" sub="Clinician-set review and recall dates. Contact only after review where required, and only with consent. Same records as Growth → Recalls."
      right={<select className="px-input" value={st} onChange={e => setSt(e.target.value as RecallStatus | "all")} aria-label="Filter by status"><option value="all">All statuses</option>{FU.map(x => <option key={x}>{x}</option>)}</select>}>
      {res && <Banner tone={res.ok ? "ok" : "bad"}>{res.message}</Banner>}
      <Stats items={FU.map(x => ({ l: x, v: s.recalls.filter(r => r.status === x).length, go: () => setSt(x) }))} />
      <Card title="Queue" tight>
        <div className="px-scroll"><table className="px-table"><thead><tr><th>Patient</th><th>Due</th><th>Set by</th><th>Type</th><th>Status</th><th>Note</th><th /></tr></thead>
          <tbody>{rows.map(r => <tr key={r.id}><td className="strong"><button className="px-link" onClick={() => openDrawer(r.patientId)}>{patientName(s, r.patientId)}</button> <span className="px-faint">{r.id}</span></td><td>{r.due}</td><td>{staffName(s, r.setBy)}</td><td>{typeName(s, r.typeId)}</td><td><Pill s={r.status} /></td><td className="px-faint">{r.reviewNote || ""}</td>
            <td>{r.status === "Needs review" ? <Btn sm onClick={() => setRes(reviewRecall(r.id))}>Review</Btn> : <Btn sm kind="ghost" onClick={() => go("Growth & Retention", "recalls")}>Open</Btn>}</td></tr>)}</tbody></table></div>
      </Card>
    </Page>
  );
}

function Documents({ s }: { s: DemoState }) {
  const docs = [
    ["DOC-101", "New patient consent form (admin) v2", "Template", "PAT-1042", "Reception, clinicians", "v2", "2026-11-02"],
    ["DOC-102", "Receipt preview " + (s.invoices[s.invoices.length - 1]?.id || ""), "Receipt", s.invoices[s.invoices.length - 1]?.patientId || "", "Reception, accountant", "v1", s.nowDate],
    ["DOC-103", "Approved information sheet: hygiene visit (admin)", "Information sheet", "—", "All staff", "v1.2", "2026-11-09"],
    ["DOC-104", "Referral letter placeholder", "Referral", "PAT-1086", "Clinicians only", "v1", "2026-11-19"],
    ["DOC-105", "SOP-003 v1.2 PDF: Clinical protocol, owner approval required", "SOP attachment", "SOP-003", "Clinicians, nurses", "v1.2", "2026-11-09"],
    ["DOC-106", "Data processing agreement (draft for review)", "Governance", "—", "Owner, manager", "draft", "2026-11-20"],
  ];
  const clin = can("clinical.view");
  return (
    <Page title="Documents" sub="Synthetic administrative documents only. No real patient images or health records; no AI inference from documents.">
      <Card title="Files" tight>
        <table className="px-table"><thead><tr><th>ID</th><th>Document</th><th>Kind</th><th>Linked record</th><th>Who can see</th><th>Version</th><th>Date</th></tr></thead>
          <tbody>{docs.map(d => { const hidden = d[4] === "Clinicians only" && !clin; return <tr key={d[0]} className={d[3].startsWith("PAT") ? "click" : ""} onClick={() => d[3].startsWith("PAT") && openDrawer(d[3])}><td className="px-faint">{d[0]}</td><td className="strong">{hidden ? "Restricted in this role preview" : d[1]}</td><td>{d[2]}</td><td>{d[3]}</td><td>{d[4]}</td><td>{d[5]}</td><td>{d[6]}</td></tr>; })}</tbody></table>
      </Card>
    </Page>
  );
}
