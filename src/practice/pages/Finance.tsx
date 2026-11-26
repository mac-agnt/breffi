import { useState } from "react";
import { usePx, eur, patientName, reconcileCash, refund, sendPaymentLink, exportLogged, can, go, ROLE_LABEL } from "../store";
import { period, closeState, todayReceipts, balances, channelSplit, inPeriod, pct } from "../selectors";
import { Page, Card, Stats, Pill, Btn, Banner, Empty, openDrawer, useResult, HBar, Tabs } from "../ui";
import type { DemoState } from "../types";
import { PERIOD } from "../seed";

export default function Finance({ section }: { section: string }) {
  const s = usePx();
  if (!can("finance.view")) return <Page title="Finance"><Banner tone="warn">Not visible in the {ROLE_LABEL[s.role]} preview.</Banner></Page>;
  if (section === "payments") return <Payments s={s} />;
  if (section === "close") return <Close s={s} />;
  if (section === "balances") return <Balances s={s} />;
  if (section === "export") return <Export s={s} />;
  return <Overview s={s} />;
}

function Overview({ s }: { s: DemoState }) {
  const p = period(s), cs = closeState(s), tr = todayReceipts(s), bal = balances(s);
  const split = channelSplit(s);
  const max = Math.max(...split.map(x => x[1]));
  return (
    <Page title="Finance" sub={"Month to date is a fixed snapshot for " + PERIOD.label + ". Today's running total is separate. No accounting package is confirmed; net profit is not derived without complete costs."}>
      <Stats items={[
        { l: "Treatment revenue", v: eur(p.revenue), h: "posted charges, net of adjustments" },
        { l: "Cash collections", v: eur(p.cash), h: "receipts net of refunds", go: () => go("Finance", "payments") },
        { l: "Outstanding balances", v: eur(bal.reduce((n, b) => n + b.owed, 0)), h: bal.length + " invoices, ledger today", go: () => go("Finance", "balances") },
        { l: "Today's close", v: cs.diff ? eur(cs.diff) + " out" : "Reconciled", h: cs.c.id, tone: cs.diff ? "bad" : "ok", go: () => go("Finance", "close") },
        { l: "Open plans (not revenue)", v: eur(p.openPlanCents), h: p.openPlans + " awaiting decision", go: () => go("Patients", "plans") },
      ]} />
      <div className="px-grid px-g2">
        <Card title="Receipts by channel" meta={PERIOD.label}>
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>{split.map(([k, v]) => <HBar key={k} label={k} value={v} max={max} text={eur(v)} />)}</div>
          <div className="px-note" style={{ marginTop: 10 }}>Derived from {s.payments.filter(x => inPeriod(x.date)).length} receipt rows. Total {eur(p.cash)}.</div>
        </Card>
        <Card title="Revenue vs collections">
          <dl className="px-kv">
            <dt>Posted charges</dt><dd>{eur(p.revenue)} across {s.invoices.filter(i => inPeriod(i.date)).length} invoices</dd>
            <dt>Collected</dt><dd>{eur(p.cash)} ({pct(p.cash, p.revenue)} of charges)</dd>
            <dt>Gap at snapshot</dt><dd>{eur(p.revenue - p.cash)} owed on 26 Nov</dd>
            <dt>Today running</dt><dd>{eur(tr.total)} received, of which {eur(tr.deposits)} advance deposits (not revenue)</dd>
            <dt>Opportunity</dt><dd>Released-slot values and open plans are excluded from both figures</dd>
          </dl>
        </Card>
      </div>
    </Page>
  );
}

function Payments({ s }: { s: DemoState }) {
  const [scope, setScope] = useState<"today" | "period">("today");
  const [res, setRes] = useResult();
  const [refundOf, setRefundOf] = useState<string | null>(null);
  const [amt, setAmt] = useState("");
  const rows = s.payments.filter(p => scope === "today" ? p.date === s.nowDate : inPeriod(p.date)).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const target = refundOf ? s.payments.find(p => p.id === refundOf) : undefined;
  return (
    <Page title="Payments ledger" sub="Every receipt with its link to patient, invoice and appointment. Deposits are held until allocated at checkout, so they never count twice. No card details stored."
      right={<Tabs value={scope} options={[["today", "Today (running)"], ["period", PERIOD.label]]} onChange={setScope} />}>
      {res && <Banner tone={res.ok ? "ok" : "bad"}>{res.message}</Banner>}
      {target && <Card title={"Refund preview · " + target.id} right={<Btn sm kind="ghost" onClick={() => setRefundOf(null)}>Cancel</Btn>}>
        <div className="px-row"><span className="px-note">{patientName(s, target.patientId)} · {eur(target.amountCents, true)} by {target.method}. A refund posts a negative receipt; the original stays on the ledger.</span>
          <input className="px-input" style={{ width: 100 }} type="number" min={0.01} step={0.01} value={amt} onChange={e => setAmt(e.target.value)} placeholder="Amount €" aria-label="Refund amount" />
          <Btn kind="danger" disabled={!amt} onClick={() => { const r = refund(target.id, Math.round(Number(amt) * 100)); setRes(r); if (r.ok) { setRefundOf(null); setAmt(""); } }}>Confirm refund (simulated)</Btn></div>
      </Card>}
      <Card title={scope === "today" ? "Today" : "Period receipts"} meta={rows.length + " rows · " + eur(rows.reduce((n, p) => n + p.amountCents, 0))} tight>
        <div className="px-scroll y" style={{ maxHeight: 620 }}><table className="px-table">
          <thead><tr><th>Payment</th><th>Time</th><th>Patient</th><th>Method</th><th>Kind</th><th>Invoice</th><th>Appointment</th><th>Batch</th><th className="num">Amount</th><th className="num">Allocated</th><th>Status</th><th /></tr></thead>
          <tbody>{rows.slice(0, 300).map(p => <tr key={p.id}><td className="strong">{p.id}</td><td className="px-mono">{p.date.slice(5)} {p.time}</td><td><button className="px-link" onClick={() => openDrawer(p.patientId)}>{patientName(s, p.patientId)}</button></td><td>{p.method}</td><td>{p.kind}</td><td>{p.invoiceId || "—"}</td><td>{p.appointmentId ? <button className="px-link" onClick={() => openDrawer(p.appointmentId!)}>{p.appointmentId}</button> : "—"}</td><td className="px-faint">{p.batch}</td><td className="num">{eur(p.amountCents, true)}</td><td className="num">{eur(p.allocatedCents, true)}</td><td><Pill s={p.status} /></td>
            <td>{p.kind !== "Refund" && p.date === s.nowDate && can("refund") && <Btn sm kind="ghost" onClick={() => { setRefundOf(p.id); setAmt(String(p.amountCents / 100)); }}>Refund</Btn>}</td></tr>)}</tbody>
        </table></div>
      </Card>
    </Page>
  );
}

function Close({ s }: { s: DemoState }) {
  const [res, setRes] = useResult();
  const cs = closeState(s);
  const by = (m: string) => s.payments.filter(p => p.batch === cs.c.id && p.method === m).reduce((n, p) => n + p.amountCents, 0);
  const rowsL = [["Card terminal (POS) batch", "POS"], ["Payment link provider (simulated)", "Payment link"], ["Cash drawer count", "Cash"]];
  const later = todayReceipts(s).rows.filter(p => p.batch !== cs.c.id);
  return (
    <Page title={"Daily close · " + cs.c.id} sub={"Receipts up to the " + cs.c.cutoff + " cutoff, reconciled against the ledger. Later bookings and checkouts go to the running ledger, never into this batch. Owner: Sophie Ryan."}>
      {res && <Banner tone={res.ok ? "ok" : "bad"}>{res.message}</Banner>}
      <Stats items={[{ l: "Observed", v: eur(cs.observed), h: "terminal + provider + drawer" }, { l: "Ledger", v: eur(cs.ledger), h: s.payments.filter(p => p.batch === cs.c.id).length + " entries" }, { l: "Difference", v: eur(cs.diff), tone: cs.diff ? "bad" : "ok" }, { l: "Status", v: cs.c.status, h: cs.c.reconciledAt ? "at " + cs.c.reconciledAt.slice(11) : "awaiting review" }]} />
      <div className="px-grid px-wide-narrow">
        <Card title="Observed vs recorded" tight>
          <table className="px-table"><thead><tr><th>Source</th><th className="num">Observed</th><th className="num">Ledger</th><th className="num">Difference</th></tr></thead>
            <tbody>{rowsL.map(([l, m], i) => { const o = cs.c.observed[i].cents, led = by(m); return <tr key={l}><td className="strong">{l}</td><td className="num">{eur(o)}</td><td className="num">{eur(led)}</td><td className="num" style={{ color: o - led ? "var(--bad)" : undefined }}>{eur(o - led)}</td></tr>; })}
              <tr><td className="strong">Total</td><td className="num strong">{eur(cs.observed)}</td><td className="num strong">{eur(cs.ledger)}</td><td className="num strong">{eur(cs.diff)}</td></tr></tbody></table>
        </Card>
        <Card title="Discrepancy items">
          {cs.c.pending.map(it => <div key={it.id} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="px-row"><b className="px-ink">{it.id}</b><Pill s={it.recorded ? "Recorded" : "Unrecorded"} tone={it.recorded ? "ok" : "bad"} /><span style={{ marginLeft: "auto" }} className="px-ink">{eur(it.cents)}</span></div>
            <div className="px-note">{it.label}. Patient {patientName(s, it.patientId)}. Evidence: drawer count {eur(cs.c.observed[2].cents)} vs {eur(by("Cash"))} keyed.</div>
            {!it.recorded ? <Btn kind="primary" disabled={!can("finance.reconcile")} title={can("finance.reconcile") ? "" : "Practice manager or owner"} onClick={() => setRes(reconcileCash(cs.c.id, it.id))}>Confirm and record once</Btn>
              : <div className="px-note">Recorded as PAY-T09 inside {cs.c.id}. A second confirmation is refused, so nothing is duplicated.</div>}
            {!can("finance.reconcile") && <div className="px-help">Your role preview ({ROLE_LABEL[s.role]}) can see but not confirm.</div>}
          </div>)}
        </Card>
      </div>
      <Card title="Batch entries" tight>
        <table className="px-table"><thead><tr><th>Payment</th><th>Time</th><th>Patient</th><th>Method</th><th>Allocated to</th><th className="num">Amount</th></tr></thead>
          <tbody>{s.payments.filter(p => p.batch === cs.c.id).sort((a, b) => a.time.localeCompare(b.time)).map(p => <tr key={p.id}><td className="strong">{p.id}</td><td>{p.time}</td><td>{patientName(s, p.patientId)}</td><td>{p.method}</td><td>{p.invoiceId}</td><td className="num">{eur(p.amountCents)}</td></tr>)}</tbody></table>
      </Card>
      <Card title="After cutoff (running ledger, not in this close)" tight>
        <div className="px-list">{later.map(p => <div key={p.id}><span className="px-ink">{p.id}</span><span style={{ flex: 1 }}>{p.time} · {p.kind} · {patientName(s, p.patientId)}</span><span>{eur(p.amountCents)}</span></div>)}{!later.length && <Empty>No receipts after {cs.c.cutoff} yet.</Empty>}</div>
      </Card>
    </Page>
  );
}

function Balances({ s }: { s: DemoState }) {
  const [res, setRes] = useResult();
  const bal = balances(s);
  const held = s.payments.filter(p => p.kind === "Deposit" && p.status === "Received");
  return (
    <Page title="Patient balances" sub="Posted charges minus allocated receipts. Proposed treatment plans are excluded until posted. Follow-up is a neutral admin task; no automated credit decisions.">
      {res && <Banner tone={res.ok ? "ok" : "bad"}>{res.message}</Banner>}
      <div className="px-grid px-wide-narrow">
        <Card title="Outstanding" meta={eur(bal.reduce((n, b) => n + b.owed, 0))} tight>
          <table className="px-table"><thead><tr><th>Invoice</th><th>Patient</th><th>Date</th><th className="num">Charge</th><th className="num">Paid</th><th className="num">Owed</th><th>Age</th><th /></tr></thead>
            <tbody>{bal.map(b => <tr key={b.inv.id}><td className="strong">{b.inv.id}</td><td><button className="px-link" onClick={() => openDrawer(b.inv.patientId)}>{patientName(s, b.inv.patientId)}</button></td><td>{b.inv.date}</td><td className="num">{eur(b.inv.totalCents)}</td><td className="num">{eur(b.paid)}</td><td className="num strong">{eur(b.owed)}</td><td>{b.inv.date < "2026-11-20" ? <Pill s="Overdue" tone="warn" /> : <Pill s="Due" />}</td><td><Btn sm onClick={() => setRes(sendPaymentLink(b.inv.id))}>Payment link</Btn></td></tr>)}</tbody></table>
          {!bal.length && <Empty>No balances.</Empty>}
        </Card>
        <Card title="Deposits held (advance payments)" tight>
          <div className="px-list">{held.map(p => <div key={p.id}><span className="px-ink">{p.id}</span><span style={{ flex: 1 }}>{patientName(s, p.patientId)} · {p.appointmentId}</span><span>{eur(p.amountCents)}</span></div>)}{!held.length && <Empty>No deposits held.</Empty>}</div>
        </Card>
      </div>
    </Page>
  );
}

function Export({ s }: { s: DemoState }) {
  const [from, setFrom] = useState(PERIOD.from);
  const [to, setTo] = useState(s.nowDate);
  const rows = s.payments.filter(p => p.date >= from && p.date <= to).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const sum = (m?: string, k?: string) => rows.filter(p => (!m || p.method === m) && (!k || p.kind === k)).reduce((n, p) => n + p.amountCents, 0);
  const cs = closeState(s);
  const csv = () => {
    const head = "date,time,receipt_ref,channel,kind,invoice,amount_eur,batch,reconciliation_status";
    const lines = rows.map(p => [p.date, p.time, p.id, p.method, p.kind, p.invoiceId || "", (p.amountCents / 100).toFixed(2), p.batch, p.batch === cs.c.id ? cs.c.status : p.date <= PERIOD.to ? "Reconciled" : "Running"].join(","));
    const blob = new Blob([head + "\n" + lines.join("\n") + "\n"], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "practice-receipts-" + from + "-to-" + to + "-demo.csv"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    exportLogged(from + " to " + to);
  };
  return (
    <Page title="Accountant export" sub="Financial-only columns: no clinical notes, no contact details. Google Sheets connection is proposed, demo only; the accountant's actual workflow is to confirm."
      right={<div className="px-row"><input className="px-input" type="date" value={from} onChange={e => setFrom(e.target.value)} aria-label="From" /><input className="px-input" type="date" value={to} onChange={e => setTo(e.target.value)} aria-label="To" /><Btn kind="primary" onClick={csv}>Download CSV</Btn></div>}>
      <Stats items={[{ l: "Receipts", v: eur(sum()), h: rows.length + " rows" }, { l: "Card (POS)", v: eur(sum("POS")) }, { l: "Cash", v: eur(sum("Cash")) }, { l: "Payment link", v: eur(sum("Payment link")) }, { l: "Refunds", v: eur(sum(undefined, "Refund")) }, { l: "Close " + cs.c.id, v: cs.c.status, tone: cs.diff ? "bad" : "ok" }]} />
      <Card title="Preview" meta="first 40 rows" tight>
        <div className="px-scroll"><table className="px-table"><thead><tr><th>date</th><th>time</th><th>receipt_ref</th><th>channel</th><th>kind</th><th>invoice</th><th className="num">amount_eur</th><th>reconciliation</th></tr></thead>
          <tbody>{rows.slice(-40).map(p => <tr key={p.id}><td>{p.date}</td><td>{p.time}</td><td>{p.id}</td><td>{p.method}</td><td>{p.kind}</td><td>{p.invoiceId}</td><td className="num">{(p.amountCents / 100).toFixed(2)}</td><td>{p.batch === cs.c.id ? cs.c.status : p.date <= PERIOD.to ? "Reconciled" : "Running"}</td></tr>)}</tbody></table></div>
      </Card>
    </Page>
  );
}
