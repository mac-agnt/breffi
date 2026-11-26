import { useState, useSyncExternalStore, type ReactNode, type CSSProperties } from "react";
import "./practice.css";
import { go, getState, usePx, ROLE_LABEL, eur, fmt, patientName, staffName, typeName, can, setRole } from "./store";
import { dateLabel } from "./selectors";
import type { DemoState } from "./types";

export function Page({ title, sub, right, children }: { title: string; sub?: ReactNode; right?: ReactNode; children: ReactNode }) {
  return (
    <div className="px-page">
      <div className="px-head">
        <div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>
        <div className="px-sp" />
        {right}
      </div>
      {children}
    </div>
  );
}
export function Card({ title, meta, right, children, tight, style }: { title?: ReactNode; meta?: ReactNode; right?: ReactNode; children: ReactNode; tight?: boolean; style?: CSSProperties }) {
  return (
    <section className="px-card" style={style}>
      {(title || meta || right) && <div className="px-card-h"><h3>{title}</h3>{meta && <span className="px-meta">{meta}</span>}{right && <div style={{ marginLeft: meta ? 8 : "auto" }}>{right}</div>}</div>}
      <div className={"px-card-b" + (tight ? " tight" : "")}>{children}</div>
    </section>
  );
}
export function Stats({ items }: { items: { v: ReactNode; l: string; h?: ReactNode; go?: () => void; tone?: string }[] }) {
  return (
    <div className="px-card"><div className="px-stats">
      {items.map((s, i) => (
        <div key={i} className={"px-stat" + (s.go ? " link" : "")} onClick={s.go} role={s.go ? "button" : undefined} tabIndex={s.go ? 0 : undefined} onKeyDown={e => { if (s.go && (e.key === "Enter" || e.key === " ")) s.go(); }}>
          <span className="l">{s.l}</span>
          <span className="v" style={s.tone ? { color: "var(--" + s.tone + ")" } : undefined}>{s.v}</span>
          {s.h && <span className="h">{s.h}</span>}
        </div>
      ))}
    </div></div>
  );
}
const TONE: Record<string, string> = {
  Confirmed: "accent", Arrived: "warn", "In surgery": "accent", "Ready for checkout": "warn", Completed: "ok", Cancelled: "", DNA: "bad",
  New: "warn", Contacted: "", "Awaiting response": "", "Booking requested": "warn", Booked: "ok", Closed: "",
  Pending: "warn", Approved: "ok", Rejected: "bad", Acknowledged: "ok", Published: "ok", Draft: "warn", Superseded: "",
  Due: "", "Needs review": "warn", "Contact approved": "accent", "Opted out": "bad", Deferred: "", Waiting: "", Offered: "warn", Accepted: "ok", Declined: "",
  "Awaiting decision": "warn", Presented: "", Scheduled: "accent", Open: "warn", Reconciled: "ok", Received: "warn", Allocated: "ok", Refunded: "bad",
  "Sent (simulated)": "ok", Logged: "", Responded: "ok", Done: "ok", "Discovery required": "warn", Proposed: "accent", "Current (reported)": "", Simulated: "accent",
};
export function Pill({ s, tone }: { s: string; tone?: string }) { return <span className={"px-pill " + (tone ?? TONE[s] ?? "")}>{s}</span>; }
export function Btn({ children, onClick, kind, sm, disabled, title }: { children: ReactNode; onClick?: () => void; kind?: "primary" | "danger" | "ghost"; sm?: boolean; disabled?: boolean; title?: string }) {
  return <button type="button" title={title} className={"px-btn" + (kind ? " " + kind : "") + (sm ? " sm" : "")} onClick={onClick} disabled={disabled}>{children}</button>;
}
export function Tabs<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return <div className="px-tabs" role="tablist">{options.map(([k, l]) => <button key={k} role="tab" aria-selected={value === k} className={"px-tab" + (value === k ? " on" : "")} onClick={() => onChange(k)}>{l}</button>)}</div>;
}
export function Field({ label, help, error, children }: { label: string; help?: string; error?: string; children: ReactNode }) {
  return <div className="px-field"><label>{label}</label>{children}{help && <span className="px-help">{help}</span>}{error && <span className="px-err">{error}</span>}</div>;
}
export function Banner({ tone = "info", children }: { tone?: "ok" | "bad" | "warn" | "info"; children: ReactNode }) { return <div className={"px-banner " + tone} role={tone === "bad" ? "alert" : "status"}>{children}</div>; }
export function Av({ id }: { id: string }) {
  const s = getState().staff.find(x => x.id === id);
  return <span className="px-av" style={{ background: s?.tint || "var(--track)" }} title={s?.name}>{s?.initials || "EX"}</span>;
}
export function HBar({ label, value, max, text, color = "var(--accent)", onClick }: { label: ReactNode; value: number; max: number; text: string; color?: string; onClick?: () => void }) {
  return <div className="px-hbar" onClick={onClick} style={onClick ? { cursor: "pointer" } : undefined}><span className="lbl px-trunc">{label}</span><span className="trk"><span style={{ width: Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100)) + "%", background: color }} /></span><span className="val">{text}</span></div>;
}
export function Link({ children, to, section, focus: f }: { children: ReactNode; to: string; section?: string; focus?: string }) {
  return <button type="button" className="px-link" onClick={(e) => { e.stopPropagation(); if (f) openDrawer(f); else go(to, section); }}>{children}</button>;
}
export function Empty({ children }: { children: ReactNode }) { return <div className="px-empty">{children}</div>; }
export function useResult() {
  const [r, set] = useState<{ ok: boolean; message: string; alternatives?: { date: string; start: number; surgeryId: string; staffId: string }[] } | null>(null);
  return [r, set] as const;
}

/* ---------- record drawer: patient, appointment ---------- */
let drawer: string | null = null;
const dl = new Set<() => void>();
export function openDrawer(id: string | null) { drawer = id; dl.forEach(f => f()); }
function useDrawer() { return useSyncExternalStore(f => { dl.add(f); return () => dl.delete(f); }, () => drawer); }

export function DrawerHost() {
  const id = useDrawer();
  const s = usePx();
  if (!id) return null;
  return (
    <div className="px-drawer-scrim" onClick={() => openDrawer(null)}>
      <aside className="px-drawer" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={"Record " + id}>
        {id.startsWith("PAT-") ? <PatientDetail s={s} id={id} /> : id.startsWith("APT-") ? <ApptDetail s={s} id={id} /> : <div className="px-drawer-b">Unknown record {id}</div>}
      </aside>
    </div>
  );
}
function DrawerHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: ReactNode }) {
  return (
    <div className="px-drawer-h">
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="px-eyebrow">{eyebrow}</div>
        <div style={{ fontSize: 19, fontWeight: 500, color: "var(--ink)", marginTop: 4 }}>{title}</div>
        {sub && <div className="px-note" style={{ marginTop: 4 }}>{sub}</div>}
      </div>
      <Btn sm kind="ghost" onClick={() => openDrawer(null)}>Close</Btn>
    </div>
  );
}
export function patientTimeline(s: DemoState, id: string) {
  const ev: { at: string; text: string }[] = [];
  s.enquiries.filter(e => e.patientId === id).forEach(e => ev.push({ at: e.receivedAt, text: "Enquiry " + e.id + " (" + e.source + "), " + e.status }));
  s.appointments.filter(a => a.patientId === id).forEach(a => ev.push({ at: (a.createdAt || a.date + "T" + fmt(a.start)), text: (a.createdAt ? "Booked " : "") + a.id + " · " + typeName(s, a.typeId) + " · " + dateLabel(a.date) + " " + fmt(a.start) + " · " + a.status }));
  s.payments.filter(p => p.patientId === id).forEach(p => ev.push({ at: p.date + "T" + p.time, text: p.kind + " " + eur(p.amountCents) + " by " + p.method + (p.invoiceId ? " → " + p.invoiceId : "") + (p.kind === "Deposit" && p.status === "Received" ? " (held, not revenue)" : "") }));
  s.recalls.filter(r => r.patientId === id).forEach(r => ev.push({ at: r.due + "T08:00", text: "Recall " + r.id + " due " + r.due + " · " + r.status }));
  s.comms.filter(c => c.patientId === id).forEach(c => ev.push({ at: c.at, text: c.channel + " " + c.direction.toLowerCase() + ": " + c.template + " · " + c.status }));
  return ev.sort((a, b) => b.at.localeCompare(a.at));
}
function PatientDetail({ s, id }: { s: DemoState; id: string }) {
  const p = s.patients.find(x => x.id === id);
  if (!p) return <div className="px-drawer-b">Not found</div>;
  const apts = s.appointments.filter(a => a.patientId === id).sort((a, b) => b.date.localeCompare(a.date) || b.start - a.start);
  const next = apts.filter(a => (a.date > s.nowDate || (a.date === s.nowDate && a.start >= s.nowMin)) && a.status === "Confirmed").pop();
  const bal = s.invoices.filter(i => i.patientId === id).reduce((n, i) => n + i.totalCents - s.payments.filter(x => x.invoiceId === i.id).reduce((m, x) => m + x.allocatedCents, 0), 0);
  const clin = can("clinical.view");
  const fin = can("finance.view");
  return (
    <>
      <DrawerHead eyebrow={"PATIENT · " + p.id + " · SAMPLE RECORD"} title={p.name} sub={p.optedOut ? <Pill s="Opted out" /> : <span>Source: {p.source}</span>} />
      <div className="px-drawer-b">
        <dl className="px-kv">
          <dt>Phone</dt><dd>{p.phone} (masked)</dd>
          <dt>Email</dt><dd>{p.email}</dd>
          <dt>Contact consent</dt><dd>{p.optedOut ? "Opted out of all reminders" : [p.consentSms && "SMS", p.consentEmail && "Email"].filter(Boolean).join(" and ") || "None recorded"}</dd>
          <dt>Next appointment</dt><dd>{next ? <Link to="Diary" section="calendar" focus={next.id}>{dateLabel(next.date) + " " + fmt(next.start) + " · " + typeName(s, next.typeId)}</Link> : "None booked"}</dd>
          <dt>Account balance</dt><dd>{fin ? eur(bal) : "Hidden in this role preview"}</dd>
          <dt>Recall</dt><dd>{s.recalls.find(r => r.patientId === id)?.status || "None set"}</dd>
        </dl>
        <Card title="Clinical record">
          <div className="px-note">{clin ? p.notesPlaceholder + ". This demo holds no clinical histories." : "Not visible in the " + ROLE_LABEL[s.role] + " preview. Reception sees administrative readiness only."}</div>
        </Card>
        <Card title="Timeline" meta={patientTimeline(s, id).length + " events"}>
          <div className="px-tl">{patientTimeline(s, id).slice(0, 14).map((e, i) => <div key={i}><span className="px-faint">{e.at.replace("T", " ").slice(5, 16)}</span> · {e.text}</div>)}</div>
        </Card>
        <Card title="Treatment plans" tight>
          <div className="px-list">{s.plans.filter(x => x.patientId === id).map(x => <div key={x.id}><span className="px-ink">{x.title}</span><span className="px-dim">{x.id}</span><span style={{ marginLeft: "auto" }}>{eur(x.feeCents)}</span><Pill s={x.status} /></div>)}
            {!s.plans.some(x => x.patientId === id) && <Empty>No clinician-created plans on file.</Empty>}</div>
        </Card>
      </div>
    </>
  );
}
function ApptDetail({ s, id }: { s: DemoState; id: string }) {
  const a = s.appointments.find(x => x.id === id);
  if (!a) return <div className="px-drawer-b">Not found</div>;
  const dep = a.depositPaymentId ? s.payments.find(p => p.id === a.depositPaymentId) : undefined;
  const v = a.visitId ? s.visits.find(x => x.id === a.visitId) : undefined;
  return (
    <>
      <DrawerHead eyebrow={"APPOINTMENT · " + a.id} title={typeName(s, a.typeId)} sub={<><Pill s={a.status} /> {dateLabel(a.date)} {fmt(a.start)}–{fmt(a.start + a.minutes)}</>} />
      <div className="px-drawer-b">
        <dl className="px-kv">
          <dt>Patient</dt><dd><Link to="Patients" focus={a.patientId}>{patientName(s, a.patientId)}</Link> <span className="px-faint">{a.patientId}</span></dd>
          <dt>Clinician</dt><dd>{staffName(s, a.staffId)}</dd>
          <dt>Surgery</dt><dd>{a.surgeryId.replace("SUR-", "Surgery ")}</dd>
          <dt>Source</dt><dd>{a.source}{a.enquiryId ? " · " + a.enquiryId : ""}</dd>
          <dt>Deposit</dt><dd>{dep ? eur(dep.amountCents) + " · " + dep.status + (dep.status === "Received" ? " (advance payment)" : " to " + dep.invoiceId) : "None"}</dd>
          <dt>Invoice</dt><dd>{a.invoiceId || "Not posted"}</dd>
          <dt>Visit</dt><dd>{v ? v.id + " · SOP " + v.sopVersionId.replace("SOPV-", "").replace(/-(\d\.\d)$/, " v$1") : "Not started"}</dd>
          {a.note && <><dt>Note</dt><dd>{a.note}</dd></>}
        </dl>
        <div className="px-row">
          <Btn sm onClick={() => { openDrawer(null); go("Diary", "calendar"); }}>Open in Diary</Btn>
          <Btn sm onClick={() => { openDrawer(null); go("Front Desk", a.status === "Ready for checkout" ? "checkout" : "checkin"); }}>Open at Front Desk</Btn>
        </div>
      </div>
    </>
  );
}

export function DemoBadge() {
  const s = usePx();
  return (
    <>
      <div className="px-badge" role="note">
        <span className="px-dot" style={{ background: "var(--warn)", borderRadius: "50%" }} />
        <span><b style={{ color: "var(--ink)", fontWeight: 600 }}>Demo data</b> · all bookings, messages and payments simulated</span>
        <select aria-label="Role preview" value={s.role} onChange={e => setRole(e.target.value as DemoState["role"])}>
          {Object.entries(ROLE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </div>
      <DrawerHost />
    </>
  );
}
