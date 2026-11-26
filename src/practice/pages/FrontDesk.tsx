import { useState } from "react";
import { usePx, fmt, eur, staffName, typeName, patientName, createEnquiry, setEnquiryStatus, updateEnquiry, linkEnquiryPatient, setApptStatus, completeVisit, checkout, go, can, findSlots, nextDays, book } from "../store";
import { dayApts, dateLabel, slotLabel, inPeriod } from "../selectors";
import { Page, Card, Stats, Pill, Btn, Tabs, Field, Banner, Empty, openDrawer, useResult, Av } from "../ui";
import type { DemoState, EnquiryStatus, PayMethod } from "../types";

export default function FrontDesk({ section }: { section: string }) {
  const s = usePx();
  if (section === "enquiries") return <Enquiries s={s} />;
  if (section === "checkin") return <CheckIn s={s} />;
  if (section === "checkout") return <Checkout s={s} />;
  if (section === "comms") return <Comms s={s} />;
  return <Overview s={s} />;
}

function Overview({ s }: { s: DemoState }) {
  const today = dayApts(s, s.nowDate);
  const upcoming = today.filter(a => a.status === "Confirmed" && a.start >= s.nowMin).slice(0, 6);
  const openEnq = s.enquiries.filter(e => ["New", "Contacted", "Awaiting response", "Booking requested"].includes(e.status));
  const fdTasks = s.tasks.filter(t => t.status === "Open" && (t.dept === "Front desk" || t.ownerId === "STF-CB"));
  const ready = today.filter(a => a.status === "Ready for checkout");
  const pendingDeps = s.payments.filter(p => p.kind === "Deposit" && p.status === "Received");
  return (
    <Page title="Front desk" sub={dateLabel(s.nowDate) + " · " + fmt(s.nowMin) + ". Reception work queue: administrative data only, no clinical notes."}>
      <Stats items={[
        { l: "Arrivals still to come", v: today.filter(a => a.status === "Confirmed" && a.start >= s.nowMin).length, h: "next " + (upcoming[0] ? fmt(upcoming[0].start) : "none"), go: () => go("Front Desk", "checkin") },
        { l: "In the building", v: today.filter(a => a.status === "Arrived" || a.status === "In surgery").length, h: "arrived or in surgery" },
        { l: "Ready for checkout", v: ready.length, go: () => go("Front Desk", "checkout"), tone: ready.length ? "warn" : undefined },
        { l: "Open enquiries", v: openEnq.length, h: openEnq.filter(e => e.status === "New").length + " new", go: () => go("Front Desk", "enquiries") },
        { l: "Deposits held", v: eur(pendingDeps.reduce((n, p) => n + p.amountCents, 0)), h: pendingDeps.length + " advance payment(s)" },
      ]} />
      <div className="px-grid px-wide-narrow">
        <Card title="Work queue" meta={fdTasks.length + " open"} tight>
          <div className="px-list">{fdTasks.map(t => {
            const late = t.due < s.nowDate + "T" + fmt(s.nowMin);
            return <div key={t.id} className="click" onClick={() => go(t.page, t.section)}><Av id={t.ownerId} /><span style={{ flex: 1, minWidth: 0 }}><span className="px-ink">{t.title}</span><br /><span className="px-faint">{t.next} · from {t.source}</span></span>{late ? <Pill s={"Overdue " + t.due.slice(11)} tone="bad" /> : <Pill s={"Due " + t.due.slice(11)} />}</div>;
          })}{!fdTasks.length && <Empty>Queue clear.</Empty>}</div>
        </Card>
        <Card title="Upcoming arrivals" tight>
          <div className="px-list">{upcoming.map(a => <div key={a.id} className="click" onClick={() => openDrawer(a.id)}><span className="px-mono px-ink" style={{ width: 42 }}>{fmt(a.start)}</span><span className="px-trunc" style={{ flex: 1 }}>{patientName(s, a.patientId)}<br /><span className="px-faint">{typeName(s, a.typeId)} · S{a.surgeryId.slice(4)}</span></span><Btn sm onClick={() => setApptStatus(a.id, "Arrived")}>Arrived</Btn></div>)}
            {!upcoming.length && <Empty>No more arrivals today.</Empty>}</div>
        </Card>
      </div>
      <div className="px-grid px-g2">
        <Card title="Calls to log and callbacks" tight>
          <div className="px-list">{openEnq.slice(0, 6).map(e => <div key={e.id} className="click" onClick={() => go("Front Desk", "enquiries")}><span className="px-ink" style={{ width: 70 }}>{e.id}</span><span className="px-trunc" style={{ flex: 1 }}>{e.name} · {e.source}<br /><span className="px-faint">{e.note || typeName(s, e.typeId)}</span></span><Pill s={e.status} /></div>)}</div>
        </Card>
        <Card title="Confirmations and payment follow-ups" tight>
          <div className="px-list">
            {today.filter(a => a.status === "Confirmed" && a.start > s.nowMin).slice(0, 3).map(a => <div key={a.id}><span className="px-mono" style={{ width: 42 }}>{fmt(a.start)}</span><span style={{ flex: 1 }}>{patientName(s, a.patientId)} · {a.createdAt ? "booked today, confirmation shown at booking" : "reminder sent yesterday (simulated)"}</span><Pill s="Confirmed" /></div>)}
            {s.invoices.filter(i => s.payments.filter(p => p.invoiceId === i.id).reduce((n, p) => n + p.allocatedCents, 0) < i.totalCents).slice(0, 3).map(i => <div key={i.id} className="click" onClick={() => go("Finance", "balances")}><span className="px-ink" style={{ width: 70 }}>{i.id}</span><span style={{ flex: 1 }}>{patientName(s, i.patientId)} · balance follow-up</span><Pill s="Open" /></div>)}
          </div>
        </Card>
      </div>
    </Page>
  );
}

const COLS: EnquiryStatus[] = ["New", "Contacted", "Awaiting response", "Booking requested", "Booked", "Closed"];
function Enquiries({ s }: { s: DemoState }) {
  const [src, setSrc] = useState("all");
  const [sel, setSel] = useState<string | null>("ENQ-064");
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", source: "Direct phone", typeId: "np-exam", note: "" });
  const [err, setErr] = useState("");
  const [res, setRes] = useResult();
  const list = s.enquiries.filter(e => src === "all" || e.source === src).sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
  const e = sel ? s.enquiries.find(x => x.id === sel) : undefined;
  const slots = e ? findSlots(s, e.typeId, nextDays(s.nowDate, 3)).slice(0, 6) : [];
  const t = e ? s.types.find(x => x.id === e.typeId) : undefined;
  const matches = e && !e.patientId ? s.patients.filter(p => p.name.split(" ")[1] && e.name.includes(p.name.split(" ")[1])).slice(0, 3) : [];
  return (
    <Page title="Enquiries" sub={"Pipeline across " + s.enquiries.length + " records (64 in " + "1–26 Nov plus today). Clinical concerns go to human review; no symptom interpretation."}
      right={<div className="px-row">
        <select className="px-input" value={src} onChange={x => setSrc(x.target.value)} aria-label="Filter by source"><option value="all">All sources</option>{["Google Search", "Referral", "Direct phone", "Other", "Online booking"].map(x => <option key={x}>{x}</option>)}</select>
        <Btn kind="primary" onClick={() => setCreating(true)}>Log enquiry</Btn></div>}>
      {res && <Banner tone={res.ok ? "ok" : "bad"}>{res.message}{res.alternatives?.length ? " Valid: " + res.alternatives.map(a => slotLabel(a, s)).join("; ") : ""}</Banner>}
      {creating && (
        <Card title="Log a new enquiry" right={<Btn sm kind="ghost" onClick={() => setCreating(false)}>Cancel</Btn>}>
          <div className="px-grid px-g4">
            <Field label="Name" error={err}><input className="px-input" value={form.name} onChange={x => setForm({ ...form, name: x.target.value })} placeholder="Caller's name" /></Field>
            <Field label="Source"><select className="px-input" value={form.source} onChange={x => setForm({ ...form, source: x.target.value })}>{["Direct phone", "Google Search", "Referral", "Other"].map(x => <option key={x}>{x}</option>)}</select></Field>
            <Field label="Requested appointment type" help="Administrative request only"><select className="px-input" value={form.typeId} onChange={x => setForm({ ...form, typeId: x.target.value })}>{s.types.filter(x => x.active).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
            <Field label="Note"><input className="px-input" value={form.note} onChange={x => setForm({ ...form, note: x.target.value })} placeholder="Availability, preferences" /></Field>
          </div>
          <div className="px-row" style={{ marginTop: 10 }}><Btn kind="primary" onClick={() => { if (!form.name.trim()) { setErr("Name is required"); return; } const id = createEnquiry(form); setErr(""); setCreating(false); setSel(id); setForm({ name: "", source: "Direct phone", typeId: "np-exam", note: "" }); }}>Save enquiry</Btn><span className="px-help">Matches an existing patient by name automatically, so no duplicate record is created.</span></div>
        </Card>
      )}
      <div className="px-grid px-main-side">
        <Card title="Pipeline" meta={list.length + " shown"} tight>
          <div className="px-kanban">{COLS.map(c => {
            const items = list.filter(x => x.status === c);
            return <div key={c} className="px-col"><div className="px-col-h">{c}<span className="px-faint" style={{ marginLeft: "auto", fontWeight: 400 }}>{items.length}</span></div>
              <div className="px-col-b" style={{ maxHeight: 460, overflowY: "auto" }}>{items.slice(0, c === "Booked" || c === "Closed" ? 8 : 30).map(x => (
                <div key={x.id} className={"px-mini" + (sel === x.id ? " sel" : "")} onClick={() => setSel(x.id)} role="button" tabIndex={0} onKeyDown={k => { if (k.key === "Enter") setSel(x.id); }}>
                  <div className="px-row" style={{ gap: 6 }}><b className="px-ink">{x.name}</b><span className="px-faint" style={{ marginLeft: "auto" }}>{x.id}</span></div>
                  <div className="px-faint" style={{ fontSize: 11, marginTop: 3 }}>{x.source} · {x.receivedAt.slice(8, 10)} Nov {x.receivedAt.slice(11)}{inPeriod(x.receivedAt.slice(0, 10)) ? "" : " · today"}</div>
                </div>))}
                {items.length > (c === "Booked" || c === "Closed" ? 8 : 30) && <div className="px-faint" style={{ fontSize: 11, padding: 4 }}>+{items.length - 8} more</div>}
              </div></div>;
          })}</div>
        </Card>
        {e ? (
          <Card title={e.id + " · " + e.name} right={<Pill s={e.status} />}>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <dl className="px-kv">
                <dt>Received</dt><dd>{e.receivedAt.replace("T", " ")}</dd>
                <dt>Source</dt><dd>{e.source}</dd>
                <dt>Request</dt><dd>{typeName(s, e.typeId)}{t?.review ? " (needs staff review)" : ""}</dd>
                <dt>Patient record</dt><dd>{e.patientId ? <button className="px-link" onClick={() => openDrawer(e.patientId!)}>{e.patientId}</button> : "Not linked yet"}</dd>
                <dt>Owner</dt><dd><select className="px-input" style={{ height: 26 }} value={e.ownerId} onChange={x => updateEnquiry(e.id, { ownerId: x.target.value })} aria-label="Callback owner">{s.staff.filter(x => ["reception", "manager"].includes(x.roleKey)).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></dd>
                {e.note && <><dt>Note</dt><dd>{e.note}</dd></>}
                {e.closedReason && <><dt>Closed</dt><dd>{e.closedReason}</dd></>}
                {e.appointmentId && <><dt>Appointment</dt><dd><button className="px-link" onClick={() => openDrawer(e.appointmentId!)}>{e.appointmentId}</button></dd></>}
              </dl>
              {matches.length > 0 && <div className="px-note">Possible existing record: {matches.map(p => <Btn key={p.id} sm onClick={() => linkEnquiryPatient(e.id, p.id)}>Link {p.name} ({p.id})</Btn>)}</div>}
              {e.status !== "Booked" && e.status !== "Closed" && <>
                <div className="px-row">{(["Contacted", "Awaiting response", "Booking requested"] as EnquiryStatus[]).filter(x => x !== e.status).map(x => <Btn key={x} sm onClick={() => setEnquiryStatus(e.id, x)}>{x}</Btn>)}<Btn sm kind="ghost" onClick={() => setEnquiryStatus(e.id, "Closed", "No response after three attempts")}>Close</Btn></div>
                {t?.review ? <Banner tone="warn">{t.name} needs staff review before booking. Route to a clinician; the system does not assess symptoms.</Banner> : <>
                  <div className="px-eyebrow">Convert: rule-eligible slots</div>
                  <div className="px-row">{slots.map(x => <Btn key={x.date + x.start + x.surgeryId} sm onClick={() => setRes(book({ typeId: e.typeId, ...x, enquiryId: e.id, source: "phone", takeDeposit: false }))}>{slotLabel(x, s)}</Btn>)}</div>
                  <div className="px-help">Phone bookings skip the online deposit by default. Patients booking online pay the configured deposit. <button className="px-link" onClick={() => go("Diary", "online")}>Open online preview</button></div>
                </>}
              </>}
            </div>
          </Card>
        ) : <Card title="Select an enquiry"><Empty>Pick a card to see details and convert it.</Empty></Card>}
      </div>
    </Page>
  );
}

const GROUPS: [string, string[]][] = [["Upcoming", ["Confirmed"]], ["Arrived", ["Arrived"]], ["In surgery", ["In surgery"]], ["Ready for checkout", ["Ready for checkout"]], ["Completed", ["Completed"]]];
function CheckIn({ s }: { s: DemoState }) {
  const [res, setRes] = useResult();
  const today = dayApts(s, s.nowDate).filter(a => a.status !== "Cancelled" && a.status !== "DNA");
  const reception = s.role === "reception";
  return (
    <Page title="Check-in" sub="Today's appointments by stage. Arrival updates the Diary, the visit board and Activity together. Reception sees administrative readiness only.">
      {res && <Banner tone={res.ok ? "ok" : "bad"}>{res.message}</Banner>}
      <div className="px-kanban" style={{ padding: 0, gridAutoColumns: "minmax(230px,1fr)" }}>
        {GROUPS.map(([label, sts]) => {
          const items = today.filter(a => sts.includes(a.status));
          return <div key={label} className="px-col"><div className="px-col-h">{label}<span className="px-faint" style={{ marginLeft: "auto", fontWeight: 400 }}>{items.length}</span></div>
            <div className="px-col-b">{items.map(a => {
              const v = a.visitId ? s.visits.find(x => x.id === a.visitId) : undefined;
              const forms = v?.checklist.find(c => c.id === "c2")?.doneBy;
              return <div key={a.id} className="px-mini">
                <div className="px-row" style={{ gap: 6 }}><b className="px-ink">{fmt(a.start)}</b><span className="px-trunc" style={{ flex: 1 }}>{patientName(s, a.patientId)}</span><span className="px-faint">S{a.surgeryId.slice(4)}</span></div>
                <div className="px-faint" style={{ fontSize: 11, margin: "3px 0 7px" }}>{typeName(s, a.typeId)} · {staffName(s, a.staffId)}{v ? " · forms " + (forms ? "reviewed" : "to review") : ""}{reception ? "" : ""}</div>
                <div className="px-row" style={{ gap: 5 }}>
                  {a.status === "Confirmed" && <Btn sm onClick={() => setRes(setApptStatus(a.id, "Arrived"))}>Mark arrived</Btn>}
                  {a.status === "Arrived" && <Btn sm onClick={() => setRes(setApptStatus(a.id, "In surgery"))}>Call in</Btn>}
                  {(a.status === "In surgery" || (a.status === "Arrived" && a.patientId === "PAT-1042")) && <Btn sm onClick={() => setRes(completeVisit(a.id))}>Visit complete (simulated)</Btn>}
                  {a.status === "Ready for checkout" && <Btn sm kind="primary" onClick={() => go("Front Desk", "checkout")}>Checkout</Btn>}
                  <Btn sm kind="ghost" onClick={() => openDrawer(a.id)}>Details</Btn>
                </div>
              </div>;
            })}{!items.length && <div className="px-faint" style={{ fontSize: 11.5, padding: 6 }}>None</div>}</div></div>;
        })}
      </div>
    </Page>
  );
}

function Checkout({ s }: { s: DemoState }) {
  const [res, setRes] = useResult();
  const [method, setMethod] = useState<PayMethod>("POS");
  const ready = dayApts(s, s.nowDate).filter(a => a.status === "Ready for checkout" || a.status === "In surgery");
  const done = dayApts(s, s.nowDate).filter(a => a.status === "Completed");
  return (
    <Page title="Checkout" sub="Posts the approved charge, allocates any deposit as a credit, and collects only the balance. Simulated: no charges are made, no card data is stored.">
      {res && <Banner tone={res.ok ? "ok" : "bad"}>{res.message}</Banner>}
      <div className="px-grid px-wide-narrow">
        <Card title="Ready for payment" meta={ready.length + " visit(s)"} tight>
          <div className="px-list">{ready.map(a => {
            const t = s.types.find(x => x.id === a.typeId)!;
            const dep = a.depositPaymentId ? s.payments.find(p => p.id === a.depositPaymentId) : undefined;
            const due = t.feeCents - (dep && dep.status === "Received" ? dep.amountCents : 0);
            return <div key={a.id} style={{ alignItems: "flex-start" }}>
              <span className="px-mono px-ink" style={{ width: 42 }}>{fmt(a.start)}</span>
              <span style={{ flex: 1, minWidth: 0 }}><span className="px-ink">{patientName(s, a.patientId)}</span> <span className="px-faint">{a.id}</span><br />
                <span className="px-dim">{t.name}: {eur(t.feeCents)}{dep ? " · deposit " + eur(dep.amountCents) + " credit" : ""} · <b className="px-ink">balance {eur(due)}</b></span>
                {a.status === "In surgery" && <><br /><span className="px-faint">Still in surgery; checkout once the clinician releases the patient.</span></>}</span>
              <Btn sm kind="primary" disabled={a.status !== "Ready for checkout"} onClick={() => setRes(checkout(a.id, method))}>Take {eur(due)}</Btn>
            </div>;
          })}{!ready.length && <Empty>Nobody waiting. Mark a visit complete on Check-in to bring it here.</Empty>}</div>
        </Card>
        <Card title="Payment method (simulated)">
          <Tabs value={method} options={[["POS", "Card terminal"], ["Cash", "Cash"], ["Payment link", "Payment link"], ["Finance settlement", "Third-party finance"]]} onChange={setMethod} />
          <div className="px-note" style={{ marginTop: 10 }}>Receipt preview, follow-up booking and a neutral review-request draft are created at checkout. Third-party finance provider: to confirm.</div>
        </Card>
      </div>
      <Card title="Checked out today" tight>
        <table className="px-table"><thead><tr><th>Time</th><th>Patient</th><th>Type</th><th>Invoice</th><th className="num">Charge</th><th className="num">Collected today</th></tr></thead>
          <tbody>{done.map(a => { const inv = s.invoices.find(i => i.id === a.invoiceId); const got = s.payments.filter(p => p.invoiceId === a.invoiceId && p.date === s.nowDate && p.kind !== "Deposit").reduce((n, p) => n + p.amountCents, 0); return <tr key={a.id} className="click" onClick={() => openDrawer(a.id)}><td>{fmt(a.start)}</td><td>{patientName(s, a.patientId)}</td><td>{typeName(s, a.typeId)}</td><td>{a.invoiceId}</td><td className="num">{inv ? eur(inv.totalCents) : "—"}</td><td className="num">{eur(got)}</td></tr>; })}</tbody></table>
      </Card>
    </Page>
  );
}

function Comms({ s }: { s: DemoState }) {
  const [tpl, setTpl] = useState("Appointment reminder");
  const T: Record<string, string> = {
    "Appointment reminder": "Hello {first}, a reminder of your appointment on {date} at {time}. Reply C to confirm or call us to change it.",
    "Recall reminder (neutral)": "Hello {first}, you are due a routine visit. Reply or call to book a time that suits you.",
    "Waitlist offer": "Hello {first}, an appointment is available {date} at {time}. Reply YES to accept. First reply secures it.",
    "Payment link": "Hello {first}, here is a secure link for your balance. Questions? Call the practice.",
    "Review request": "Hello {first}, thank you for visiting. If you would like to share feedback, you can do so here. Entirely optional.",
  };
  return (
    <Page title="Communications" sub="Call log, approved templates and simulated sends. Routine messages never include clinical details; references only. Opted-out patients are suppressed.">
      <div className="px-grid px-main-side">
        <Card title="Log" meta={s.comms.length + " entries"} tight>
          <div className="px-scroll"><table className="px-table"><thead><tr><th>When</th><th>Patient</th><th>Channel</th><th>Template</th><th>Preview</th><th>Ref</th><th>Status</th></tr></thead>
            <tbody>{[...s.comms].sort((a, b) => b.at.localeCompare(a.at)).map(c => <tr key={c.id} className="click" onClick={() => openDrawer(c.patientId)}><td className="px-mono">{c.at.slice(5, 16).replace("T", " ")}</td><td>{patientName(s, c.patientId)}</td><td>{c.channel} {c.direction === "In" ? "in" : "out"}</td><td>{c.template}</td><td className="px-faint" style={{ maxWidth: 280 }}>{c.preview}</td><td>{c.ref}</td><td><Pill s={c.status} /></td></tr>)}</tbody></table></div>
        </Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Card title="Approved templates">
            <select className="px-input" style={{ width: "100%" }} value={tpl} onChange={e => setTpl(e.target.value)} aria-label="Template">{Object.keys(T).map(k => <option key={k}>{k}</option>)}</select>
            <div className="px-banner info" style={{ marginTop: 10 }}>{T[tpl]}</div>
            <div className="px-help" style={{ marginTop: 6 }}>Sends are simulated and need explicit confirmation from an approver role. SMS/email provider and messaging permissions to validate.</div>
          </Card>
          <Card title="Pending callbacks" tight>
            <div className="px-list">{s.enquiries.filter(e => e.status === "New" || e.status === "Booking requested").map(e => <div key={e.id} className="click" onClick={() => go("Front Desk", "enquiries")}><span className="px-ink">{e.id}</span><span style={{ flex: 1 }}>{e.name}</span><span className="px-faint">{staffName(s, e.ownerId)}</span></div>)}</div>
          </Card>
          <Card title="Opted out" tight>
            <div className="px-list">{s.patients.filter(p => p.optedOut).map(p => <div key={p.id}><span>{p.name}</span><span className="px-faint">{p.id}</span><Pill s="Opted out" /></div>)}</div>
          </Card>
        </div>
      </div>
    </Page>
  );
}
export { can };
