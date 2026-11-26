import { useState } from "react";
import { usePx, eur, staffName, typeName, go, setTarget, can } from "../store";
import { period, capacity, funnel, sources, byDay, dateLabel, pct, clinicalOps, closeState, balances, channelSplit, inPeriod, todayReceipts } from "../selectors";
import { Page, Card, Pill, Btn, HBar, Banner } from "../ui";
import type { DemoState } from "../types";
import { PERIOD } from "../seed";

export default function PracticeDashboard({ section }: { section: string }) {
  const s = usePx();
  if (!can("business.view") && s.role !== "accountant") return <Page title="Dashboard"><Banner tone="warn">Business metrics are visible to the owner and practice manager in this role preview.</Banner></Page>;
  if (section === "journey") return <Journey s={s} />;
  if (section === "capacity") return <Capacity s={s} />;
  if (section === "clinical") return <ClinicalDash s={s} />;
  if (section === "finance") return <FinanceDash s={s} />;
  return <Executive s={s} />;
}

const weeks = [["2026-11-02", "2026-11-06"], ["2026-11-09", "2026-11-13"], ["2026-11-16", "2026-11-20"], ["2026-11-23", "2026-11-26"]];
function Spark({ vals, color = "var(--accent)" }: { vals: number[]; color?: string }) {
  const max = Math.max(1, ...vals);
  return <span style={{ display: "inline-flex", alignItems: "flex-end", gap: 3, height: 24 }}>{vals.map((v, i) => <span key={i} title={"Week " + (i + 1) + ": " + v} style={{ width: 7, height: Math.max(2, (v / max) * 24), borderRadius: 2, background: i === vals.length - 1 ? color : "var(--border-strong)" }} />)}</span>;
}

type Metric = { label: string; value: string; def: string; trend?: number[]; target?: { key: string; val: number; actual: number; better: "up" | "down"; unit: string }; go: () => void };
function MetricRow({ m, s }: { m: Metric; s: DemoState }) {
  const [edit, setEdit] = useState(false);
  const t = m.target;
  const gap = t ? (t.better === "down" ? t.actual - t.val : t.val - t.actual) : 0;
  return (
    <div className="click" onClick={m.go} style={{ alignItems: "center" }}>
      <span style={{ flex: 1, minWidth: 0 }}><span className="px-ink">{m.label}</span><br /><span className="px-faint" style={{ fontSize: 11 }}>{m.def}</span></span>
      {m.trend && <Spark vals={m.trend} />}
      {t && <span style={{ width: 128, textAlign: "right", fontSize: 11 }} onClick={e => e.stopPropagation()}>
        {edit ? <input className="px-input" autoFocus type="number" style={{ width: 64, height: 24 }} defaultValue={t.val} onBlur={e => { setTarget(t.key, Number(e.target.value) || t.val); setEdit(false); }} aria-label={"Target for " + m.label} />
          : <button className="px-link" onClick={() => setEdit(true)} title="Edit illustrative target">target {t.better === "down" ? "≤" : "≥"}{t.val}{t.unit}</button>}
        <br /><span style={{ color: gap > 0 ? "var(--bad)" : "var(--ok)" }}>{gap > 0 ? (t.better === "down" ? "+" : "−") + gap.toFixed(1) + t.unit + " to target" : "on target"}</span></span>}
      <span style={{ width: 92, textAlign: "right", fontSize: 18, fontWeight: 500, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>{m.value}</span>
      {void s}
    </div>
  );
}

function Executive({ s }: { s: DemoState }) {
  const p = period(s), c = capacity(s), f = funnel(s);
  const wk = (fn: (a: string, b: string) => number) => weeks.map(([a, b]) => fn(a, b));
  const enqW = wk((a, b) => s.enquiries.filter(e => e.receivedAt.slice(0, 10) >= a && e.receivedAt.slice(0, 10) <= b).length);
  const dnaW = wk((a, b) => { const x = s.appointments.filter(y => y.date >= a && y.date <= b); const d = x.filter(y => y.status === "DNA").length; return +(d / Math.max(1, d + x.filter(y => y.status === "Completed").length) * 100).toFixed(1); });
  const attW = wk((a, b) => s.appointments.filter(y => y.date >= a && y.date <= b && y.status === "Completed").length);
  const revW = wk((a, b) => s.invoices.filter(i => i.date >= a && i.date <= b).reduce((n, i) => n + i.totalCents, 0) / 100);
  const cashW = wk((a, b) => s.payments.filter(i => i.date >= a && i.date <= b).reduce((n, i) => n + i.amountCents, 0) / 100);
  const conv = p.converted / p.enquiries * 100, dna = p.dnaRate * 100;
  const future = s.appointments.filter(a => a.date > s.nowDate && a.status === "Confirmed").reduce((n, a) => n + a.minutes, 0);
  const deps = s.appointments.filter(a => a.createdAt && a.source === "online" && s.types.find(t => t.id === a.typeId)!.depositCents > 0);
  const leading: Metric[] = [
    { label: "Enquiries", value: String(p.enquiries), def: "Unique enquiry records created, " + PERIOD.label, trend: enqW, go: () => go("Front Desk", "enquiries") },
    { label: "Enquiry conversion", value: pct(p.converted, p.enquiries), def: p.converted + " of " + p.enquiries + " in the cohort have a confirmed booking", target: { key: "conversion", val: s.targets.conversion, actual: conv, better: "up", unit: "%" }, go: () => go("Dashboard", "journey") },
    { label: "Today's chair capacity", value: (c.pct * 100).toFixed(1) + "%", def: c.booked + " of " + c.sched + " schedulable minutes reserved", target: { key: "capacity", val: s.targets.capacity, actual: c.pct * 100, better: "up", unit: "%" }, go: () => go("Dashboard", "capacity") },
    { label: "Future booked minutes", value: String(future), def: "Confirmed chair minutes after today (sample records)", go: () => go("Diary", "calendar") },
    { label: "Deposit completion (online)", value: deps.length ? pct(deps.filter(a => a.depositPaymentId).length, deps.length, 0) : "—", def: deps.length ? deps.length + " online booking(s) needing a deposit today" : "No online bookings yet; the current setup reportedly has none", go: () => go("Diary", "online") },
    { label: "Recall queue", value: String(p.recallDue), def: p.recallReview + " need review before any contact", go: () => go("Growth & Retention", "recalls") },
    { label: "Plan follow-up", value: String(p.openPlans), def: eur(p.openPlanCents) + " awaiting patient decision (not revenue)", go: () => go("Patients", "plans") },
  ];
  const lagging: Metric[] = [
    { label: "Attended appointments", value: String(p.attended), def: p.due + " due = " + p.attended + " attended + " + p.cancelled + " cancelled + " + p.dna + " DNA", trend: attW, go: () => go("Dashboard", "capacity") },
    { label: "DNA rate", value: pct(p.dna, p.attended + p.dna), def: p.dna + " / (" + p.attended + " + " + p.dna + "), excludes advance cancellations", trend: dnaW, target: { key: "dna", val: s.targets.dna, actual: dna, better: "down", unit: "%" }, go: () => go("Dashboard", "capacity") },
    { label: "Treatment revenue", value: eur(p.revenue), def: "Completed, posted charges net of adjustments. Not cash", trend: revW, go: () => go("Dashboard", "finance") },
    { label: "Cash collections", value: eur(p.cash), def: "Recorded receipts across channels, net of refunds", trend: cashW, target: { key: "collections", val: s.targets.collections, actual: p.cash / p.revenue * 100, better: "up", unit: "%" }, go: () => go("Finance", "payments") },
    { label: "Completed new-patient visits", value: String(f.steps[2].n), def: "Enquiry cohort bookings attended inside the period", go: () => go("Dashboard", "journey") },
    { label: "Retention measures", value: "—", def: "Not shown yet: needs more than one month of history after acquisition", go: () => go("Growth & Retention", "overview") },
  ];
  return (
    <Page title="Executive" sub={"Leading indicators you can still change, beside lagging results. Period " + PERIOD.label + ", snapshot end of 26 Nov. No prior period is seeded, so trends are week by week inside November. Targets are illustrative and editable."}>
      <div className="px-grid px-g2">
        <Card title="Leading" meta="what moves next month" tight><div className="px-list">{leading.map(m => <MetricRow key={m.label} m={m} s={s} />)}</div></Card>
        <Card title="Lagging" meta="what already happened" tight><div className="px-list">{lagging.map(m => <MetricRow key={m.label} m={m} s={s} />)}</div></Card>
      </div>
      <div className="px-note">Every row opens its source queue or table. All values are synthetic demo data derived from seeded records.</div>
    </Page>
  );
}

function Journey({ s }: { s: DemoState }) {
  const f = funnel(s), src = sources(s);
  const reasons: Record<string, number> = {}; f.unconverted.forEach(e => { const k = e.closedReason || e.status; reasons[k] = (reasons[k] || 0) + 1; });
  return (
    <Page title="Patient journey" sub="One enquiry cohort followed through: enquiry → booked → attended → completed → follow-up. Kept separate from all 312 appointments, so the stages compare like with like.">
      <Card title="Cohort funnel" meta={PERIOD.label}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(" + f.steps.length + ", minmax(0,1fr))", gap: 10 }}>
          {f.steps.map((x, i) => <div key={x.label} className="px-card" style={{ padding: 12, cursor: "pointer" }} onClick={() => go(i === 0 ? "Front Desk" : i < 3 ? "Diary" : "Growth & Retention", i === 0 ? "enquiries" : i < 3 ? "calendar" : "recalls")}>
            <div className="px-faint" style={{ fontSize: 11 }}>{x.label}</div>
            <div style={{ fontSize: 26, color: "var(--ink)", fontWeight: 500 }}>{x.n}</div>
            <div className="px-faint" style={{ fontSize: 11 }}>{i ? pct(x.n, f.steps[i - 1].n, 0) + " of previous" : "100%"}</div>
            <div className="px-note" style={{ fontSize: 11, marginTop: 6 }}>{x.note}</div>
          </div>)}
        </div>
      </Card>
      <div className="px-grid px-g2">
        <Card title="Channel attribution">
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>{src.map(x => <HBar key={x.source} label={x.source} value={x.booked} max={x.enq} text={x.booked + "/" + x.enq + " · " + x.attended + " attended"} onClick={() => go("Growth & Retention", "acquisition")} />)}</div>
        </Card>
        <Card title="Unconverted enquiries" meta={f.unconverted.length}>
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>{Object.entries(reasons).sort((a, b) => b[1] - a[1]).map(([k, n]) => <HBar key={k} label={k} value={n} max={f.unconverted.length} text={String(n)} color="var(--warn)" />)}</div>
          <div className="px-row" style={{ marginTop: 10 }}><Btn sm onClick={() => go("Front Desk", "enquiries")}>Work the open ones</Btn><Btn sm onClick={() => go("Diary", "online")}>Online booking preview</Btn></div>
        </Card>
      </div>
    </Page>
  );
}

function Capacity({ s }: { s: DemoState }) {
  const days = byDay(s);
  const p = period(s);
  const mix: Record<string, number> = {};
  s.appointments.filter(a => inPeriod(a.date)).forEach(a => { mix[a.typeId] = (mix[a.typeId] || 0) + a.minutes; });
  const room = ["SUR-1", "SUR-2"].map(r => ({ r, att: s.appointments.filter(a => inPeriod(a.date) && a.surgeryId === r && a.status === "Completed").reduce((n, a) => n + a.minutes, 0), lost: s.appointments.filter(a => inPeriod(a.date) && a.surgeryId === r && a.status !== "Completed").reduce((n, a) => n + a.minutes, 0) }));
  const prac = s.staff.filter(x => ["owner", "associate", "hygienist"].includes(x.roleKey)).map(st => ({ st, att: s.appointments.filter(a => inPeriod(a.date) && a.staffId === st.id && a.status === "Completed").reduce((n, a) => n + a.minutes, 0), dna: s.appointments.filter(a => inPeriod(a.date) && a.staffId === st.id && a.status === "DNA").length }));
  const max = 720;
  return (
    <Page title="Capacity" sub="Chair minutes by day, room and practitioner: attended vs lost to DNA and cancellations. Occupied minutes come from valid slots only, so there is no overbooking. Click a day to open it in the Diary.">
      <Card title={"Chair minutes per day · " + PERIOD.label} meta="attended · DNA · cancelled · of 720 schedulable">
        <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 190, padding: "6px 2px 0" }}>
          {days.map(d => <div key={d.date} title={dateLabel(d.date) + ": " + d.attended + " attended, " + d.dna + " DNA, " + d.cancelled + " cancelled minutes"} onClick={() => go("Diary", "calendar")} style={{ flex: 1, display: "flex", flexDirection: "column-reverse", height: "100%", cursor: "pointer", gap: 1 }}>
            <span style={{ height: (d.attended / max) * 100 + "%", background: "var(--accent)", borderRadius: "3px 3px 0 0" }} />
            <span style={{ height: (d.dna / max) * 100 + "%", background: "var(--bad)" }} />
            <span style={{ height: (d.cancelled / max) * 100 + "%", background: "var(--neutral)" }} />
          </div>)}
        </div>
        <div style={{ display: "flex", gap: 6, padding: "4px 2px 0" }}>{days.map(d => <span key={d.date} style={{ flex: 1, textAlign: "center", fontSize: 9.5, color: "var(--faint)" }}>{Number(d.date.slice(8))}</span>)}</div>
        <div className="px-row" style={{ marginTop: 10, fontSize: 11.5 }}><span className="px-dot" style={{ background: "var(--accent)" }} />Attended<span className="px-dot" style={{ background: "var(--bad)", marginLeft: 10 }} />Did not attend ({p.dna})<span className="px-dot" style={{ background: "var(--neutral)", marginLeft: 10 }} />Cancelled ({p.cancelled})</div>
      </Card>
      <div className="px-grid px-g3">
        <Card title="By room">{room.map(r => <div key={r.r} style={{ marginBottom: 10 }}><HBar label={r.r.replace("SUR-", "Surgery ")} value={r.att} max={r.att + r.lost} text={r.att + " min"} /><div className="px-faint" style={{ fontSize: 11, marginLeft: 160 }}>{r.lost} min lost or released</div></div>)}</Card>
        <Card title="By practitioner">{prac.map(x => <div key={x.st.id} style={{ marginBottom: 10 }}><HBar label={x.st.name} value={x.att} max={Math.max(...prac.map(y => y.att))} text={x.att + " min"} /><div className="px-faint" style={{ fontSize: 11, marginLeft: 160 }}>{x.dna} DNA (no ranking by speed or revenue)</div></div>)}</Card>
        <Card title="Appointment-type mix">{Object.entries(mix).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => <div key={k} style={{ marginBottom: 7 }}><HBar label={typeName(s, k)} value={v} max={Math.max(...Object.values(mix))} text={v + " min"} onClick={() => go("Diary", "rules")} /></div>)}</Card>
      </div>
    </Page>
  );
}

function ClinicalDash({ s }: { s: DemoState }) {
  const co = clinicalOps(s);
  const vers = s.sopVersions.filter(v => v.status === "Published" && s.acks.some(a => a.sopVersionId === v.id));
  return (
    <Page title="Clinical operations" sub="Operational checklist completion, clinician sign-offs and SOP adoption. No clinician ranking; no clinical outcomes inferred from checklist completion.">
      <div className="px-grid px-g4">
        <Card title="Checklist completion"><div style={{ fontSize: 26, color: "var(--ink)" }}>{(co.completion * 100).toFixed(0)}%</div><div className="px-faint">of {s.visits.flatMap(v => v.checklist).length} recorded steps</div></Card>
        <Card title="Sign-offs outstanding"><div style={{ fontSize: 26, color: co.open.length ? "var(--warn)" : "var(--ok)" }}>{co.open.length}</div><Btn sm kind="ghost" onClick={() => go("Clinical Operations", "exceptions")}>Open exceptions</Btn></Card>
        <Card title="Acknowledgements pending"><div style={{ fontSize: 26, color: "var(--ink)" }}>{co.pendingAcks.length}</div><Btn sm kind="ghost" onClick={() => go("Clinical Operations", "adoption")}>Team adoption</Btn></Card>
        <Card title="Draft versions"><div style={{ fontSize: 26, color: "var(--ink)" }}>{co.drafts.length}</div><Btn sm kind="ghost" onClick={() => go("Clinical Operations", "library")}>SOP library</Btn></Card>
      </div>
      <Card title="Live versions and adoption" tight>
        <table className="px-table"><thead><tr><th>Version</th><th>Owner</th><th className="num">Acknowledged</th><th style={{ width: "35%" }} /></tr></thead>
          <tbody>{vers.map(v => { const a = s.acks.filter(k => k.sopVersionId === v.id); const done = a.filter(k => k.status === "Acknowledged").length; const sop = s.sops.find(x => x.id === v.sopId)!;
            return <tr key={v.id} className="click" onClick={() => go("Clinical Operations", "adoption")}><td className="strong">{v.sopId} v{v.version} <span className="px-faint">{sop.title}</span></td><td>{staffName(s, sop.ownerId)}</td><td className="num">{done}/{a.length}</td><td><div className="px-bar"><span style={{ width: (done / a.length) * 100 + "%", background: done === a.length ? "var(--ok)" : "var(--accent)" }} /></div></td></tr>; })}</tbody></table>
      </Card>
      <div className="px-note">Improvement trends appear only where seeded history exists. See Clinical Operations → Improvement.</div>
    </Page>
  );
}

function FinanceDash({ s }: { s: DemoState }) {
  const p = period(s), cs = closeState(s), bal = balances(s), split = channelSplit(s), tr = todayReceipts(s);
  const max = Math.max(...split.map(x => x[1]));
  return (
    <Page title="Finance" sub={"Treatment revenue and collections are different things: charges are posted at checkout, receipts arrive by channel. Open plan value is shown separately and never added to either. " + PERIOD.label + "."}>
      <div className="px-grid px-g4">
        <Card title="Treatment revenue"><div style={{ fontSize: 24, color: "var(--ink)" }}>{eur(p.revenue)}</div><div className="px-faint">posted charges</div></Card>
        <Card title="Collections"><div style={{ fontSize: 24, color: "var(--ink)" }}>{eur(p.cash)}</div><div className="px-faint">{pct(p.cash, p.revenue)} of charges</div></Card>
        <Card title="Outstanding"><div style={{ fontSize: 24, color: "var(--ink)" }}>{eur(bal.reduce((n, b) => n + b.owed, 0))}</div><Btn sm kind="ghost" onClick={() => go("Finance", "balances")}>Balances</Btn></Card>
        <Card title="Open plans (separate)"><div style={{ fontSize: 24, color: "var(--ink)" }}>{eur(p.openPlanCents)}</div><div className="px-faint">{p.openPlans} awaiting decision</div></Card>
      </div>
      <div className="px-grid px-g2">
        <Card title="Channel split">{split.map(([k, v]) => <div key={k} style={{ marginBottom: 8 }}><HBar label={k} value={v} max={max} text={eur(v)} onClick={() => go("Finance", "payments")} /></div>)}</Card>
        <Card title="Daily close exceptions" right={<Pill s={cs.c.status} />}>
          <dl className="px-kv"><dt>Batch</dt><dd>{cs.c.id} to {cs.c.cutoff}</dd><dt>Observed</dt><dd>{eur(cs.observed)}</dd><dt>Ledger</dt><dd>{eur(cs.ledger)}</dd><dt>Difference</dt><dd style={{ color: cs.diff ? "var(--bad)" : "var(--ok)" }}>{eur(cs.diff)}</dd><dt>Today running</dt><dd>{eur(tr.total)} incl. {eur(tr.deposits)} deposits</dd></dl>
          <div className="px-row" style={{ marginTop: 10 }}><Btn sm onClick={() => go("Finance", "close")}>Reconciliation drill-down</Btn><Btn sm onClick={() => go("Finance", "export")}>Accountant export</Btn></div>
        </Card>
      </div>
    </Page>
  );
}
