import { useState } from "react";
import { usePx, fmt, eur, staffName, typeName, patientName, validateSlot, findSlots, nextDays, book, cancelAppointment, reschedule, setApptStatus, offerWaitlist, acceptWaitlist, declineWaitlist, toggleType, createEnquiry, setEnquiryStatus, go, can, addDays } from "../store";
import { capacity, gaps, dayApts, dateLabel, slotLabel, weekdayName } from "../selectors";
import { Page, Card, Stats, Pill, Btn, Tabs, Field, Banner, Empty, openDrawer, useResult, HBar } from "../ui";
import type { Appointment, DemoState } from "../types";

const COLORS: Record<string, string> = { "np-exam": "#2f8f86", "routine-exam": "#3d7f9a", "hyg-review": "#6f9f8f", "hyg-appt": "#5c8f7d", restorative: "#7a6fb0", crown: "#a0743f", longer: "#9a6a52", endo: "#a35c6c", emergency: "#b5533c", extraction: "#8a5f8f", "follow-up": "#5b7fa8", "treat-review": "#4d8fa0", aligner: "#6b8f4e" };
const DAY_START = 510, DAY_END = 1050, PXM = 1.25;
type Slot = { date: string; start: number; surgeryId: string; staffId: string };

export default function Diary({ section }: { section: string }) {
  const s = usePx();
  if (section === "online") return <OnlineBooking s={s} />;
  if (section === "rules") return <Rules s={s} />;
  if (section === "waitlist") return <Waitlist s={s} />;
  if (section === "capacity") return <Capacity s={s} />;
  return <Calendar s={s} />;
}

/* ================= Calendar ================= */
function Calendar({ s }: { s: DemoState }) {
  const [date, setDate] = useState(s.nowDate);
  const [mode, setMode] = useState<"day" | "week">("day");
  const [sel, setSel] = useState<string | null>(null);
  const [create, setCreate] = useState<Slot | null>(null);
  const [moving, setMoving] = useState(false);
  const [res, setRes] = useResult();
  const [filter, setFilter] = useState<string>("all");
  const cap = capacity(s, date);
  const a = sel ? s.appointments.find(x => x.id === sel) : undefined;
  const shift = (n: number) => { let d = addDays(date, n); while (!["Mon", "Tue", "Wed", "Thu", "Fri"].includes(weekdayName(d))) d = addDays(d, n > 0 ? 1 : -1); setDate(d); };
  const monday = addDays(date, -(["Mon", "Tue", "Wed", "Thu", "Fri"].indexOf(weekdayName(date))));
  const onSlot = (slot: Slot) => {
    if (moving && a) { const r = reschedule(a.id, slot); setRes(r); if (r.ok) setMoving(false); return; }
    setCreate(slot); setSel(null); setRes(null);
  };
  return (
    <Page title="Diary" sub={<>Two surgeries, rule-checked. {dateLabel(date)}: {cap.count} booked, {cap.booked} of {cap.sched} chair minutes ({(cap.pct * 100).toFixed(1)}%), {cap.free} free.</>}
      right={<div className="px-row">
        <Tabs value={mode} options={[["day", "Day"], ["week", "Week"]]} onChange={setMode} />
        <Btn sm onClick={() => shift(mode === "day" ? -1 : -7)}>Previous</Btn>
        <Btn sm onClick={() => setDate(s.nowDate)}>Today</Btn>
        <Btn sm onClick={() => shift(mode === "day" ? 1 : 7)}>Next</Btn>
        <input className="px-input" type="date" value={date} onChange={e => e.target.value && setDate(e.target.value)} aria-label="Go to date" style={{ height: 30 }} />
        <select className="px-input" value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter by clinician" style={{ height: 30 }}>
          <option value="all">All clinicians</option>{s.staff.filter(x => ["owner", "associate", "hygienist"].includes(x.roleKey)).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      </div>}>
      {moving && a && <Banner tone="info">Choose a free slot to move {a.id} ({typeName(s, a.typeId)}, {a.minutes} min). Every move is checked against clinician, surgery, block type, buffers and existing bookings before it commits. <Btn sm kind="ghost" onClick={() => setMoving(false)}>Stop moving</Btn></Banner>}
      {res && <Banner tone={res.ok ? "ok" : "bad"}>{res.message}{res.alternatives && res.alternatives.length > 0 && <div className="px-row" style={{ marginTop: 6 }}>Valid alternatives: {res.alternatives.map((x, i) => <Btn key={i} sm onClick={() => onSlot(x)}>{slotLabel(x, s)}</Btn>)}</div>}</Banner>}
      <div className="px-grid px-main-side">
        <Card title={mode === "day" ? dateLabel(date) : "Week of " + dateLabel(monday)} meta={mode === "day" ? "Click a block for details, a dashed slot to book" : "Click a day to open it"} tight>
          {mode === "day" ? <DayGrid s={s} date={date} sel={sel} filter={filter} onAppt={id => { setSel(id); setCreate(null); setRes(null); }} onSlot={onSlot} /> :
            <WeekGrid s={s} monday={monday} onDay={d => { setDate(d); setMode("day"); }} onAppt={id => { setSel(id); setCreate(null); }} />}
        </Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {a && <ApptPanel s={s} a={a} onMove={() => { setMoving(true); setRes(null); }} setRes={setRes} />}
          {create && <QuickCreate s={s} slot={create} onDone={(r) => { setRes(r); if (r.ok) setCreate(null); }} onClose={() => setCreate(null)} />}
          {!a && !create && <DayList s={s} date={date} onPick={id => setSel(id)} />}
        </div>
      </div>
    </Page>
  );
}

function DayGrid({ s, date, sel, filter, onAppt, onSlot }: { s: DemoState; date: string; sel: string | null; filter: string; onAppt: (id: string) => void; onSlot: (x: Slot) => void }) {
  const h = (DAY_END - DAY_START) * PXM;
  const apts = dayApts(s, date);
  const gp = gaps(s, date);
  const hours: number[] = []; for (let m = 540; m < DAY_END; m += 60) hours.push(m);
  return (
    <div className="px-scroll">
      <div className="px-cal" style={{ gridTemplateColumns: "52px repeat(2, minmax(260px, 1fr))" }}>
        <div style={{ position: "relative", height: h + 44 }}>
          {hours.map(m => <div key={m} style={{ position: "absolute", top: 44 + (m - DAY_START) * PXM - 6, right: 8, fontSize: 10.5, color: "var(--faint)" }}>{fmt(m)}</div>)}
        </div>
        {s.surgeries.map(sur => (
          <div key={sur.id} className="px-cal-col" style={{ height: h + 44 }}>
            <div className="px-cal-hd"><b style={{ fontWeight: 600 }}>{sur.name}</b><span className="px-faint" style={{ fontSize: 10.5 }}>{s.blocks.filter(b => b.surgeryId === sur.id).map(b => staffName(s, b.staffId).split(" ").slice(-1)[0] + " " + fmt(b.start) + "–" + fmt(b.end)).join(" · ")}</span></div>
            <div style={{ position: "absolute", top: 44, left: 0, right: 0, height: h }}>
              {hours.map(m => <div key={m} style={{ position: "absolute", top: (m - DAY_START) * PXM, left: 0, right: 0, borderTop: "1px solid var(--border)" }} />)}
              {[[DAY_START, 540], ...(s.nonBookable.filter(n => n.surgeryId === sur.id).map(n => [n.start, n.end]))].map(([st, en], i) => {
                const nb = s.nonBookable.find(n => n.surgeryId === sur.id && n.start === st);
                return <div key={i} className="px-nb" style={{ top: (st - DAY_START) * PXM, height: (en - st) * PXM }}>{nb ? nb.label : "Before opening"}</div>;
              })}
              {gp.filter(g => g.surgeryId === sur.id).map((g, i) => (
                <div key={"g" + i} className="px-slot" role="button" tabIndex={0} style={{ top: (g.start - DAY_START) * PXM + 1, height: (g.end - g.start) * PXM - 2 }}
                  onClick={() => onSlot({ date, start: g.start, surgeryId: g.surgeryId, staffId: g.staffId })} onKeyDown={e => { if (e.key === "Enter") onSlot({ date, start: g.start, surgeryId: g.surgeryId, staffId: g.staffId }); }}>
                  Free {fmt(g.start)}–{fmt(g.end)} · {g.end - g.start} min · {g.kind} block
                </div>
              ))}
              {apts.filter(x => x.surgeryId === sur.id && (filter === "all" || x.staffId === filter)).map(x => {
                const cancelled = x.status === "Cancelled";
                if (cancelled && gp.some(g => g.surgeryId === sur.id && g.start <= x.start && g.end >= x.start + x.minutes)) {
                  return <div key={x.id} className="px-appt" style={{ top: (x.start - DAY_START) * PXM + (x.minutes * PXM) - 18, height: 16, background: "none", color: "var(--faint)", fontSize: 10, padding: "1px 7px", pointerEvents: "auto" }} onClick={() => onAppt(x.id)}>Released: {x.id} cancelled</div>;
                }
                if (cancelled) return null;
                return (
                  <div key={x.id} className={"px-appt" + (sel === x.id ? " sel" : "")} role="button" tabIndex={0} onClick={() => onAppt(x.id)} onKeyDown={e => { if (e.key === "Enter") onAppt(x.id); }}
                    style={{ top: (x.start - DAY_START) * PXM + 1, height: x.minutes * PXM - 2, background: COLORS[x.typeId] || "#557", color: "#fff", opacity: x.status === "Completed" ? 0.62 : 1 }}>
                    <b>{fmt(x.start)}</b> {typeName(s, x.typeId)} · {patientName(s, x.patientId)}<br /><span style={{ opacity: .85 }}>{x.status} · {staffName(s, x.staffId).split(" ").slice(-1)[0]}</span>
                  </div>
                );
              })}
              {date === s.nowDate && <div className="px-now" style={{ top: (s.nowMin - DAY_START) * PXM }} title={"Now " + fmt(s.nowMin)} />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function WeekGrid({ s, monday, onDay, onAppt }: { s: DemoState; monday: string; onDay: (d: string) => void; onAppt: (id: string) => void }) {
  const days = [0, 1, 2, 3, 4].map(i => addDays(monday, i));
  const h = (DAY_END - DAY_START) * 0.62;
  return (
    <div className="px-scroll">
      <div className="px-cal" style={{ gridTemplateColumns: "repeat(5, minmax(150px, 1fr))" }}>
        {days.map(d => {
          const c = capacity(s, d);
          return (
            <div key={d} className="px-cal-col" style={{ height: h + 44 }}>
              <div className="px-cal-hd" style={{ cursor: "pointer" }} onClick={() => onDay(d)}><b style={{ fontWeight: 600, color: d === s.nowDate ? "var(--accent)" : undefined }}>{dateLabel(d)}</b><span className="px-faint" style={{ fontSize: 10.5 }}>{c.count} booked · {(c.pct * 100).toFixed(0)}%</span></div>
              <div style={{ position: "absolute", top: 44, left: 0, right: 0, height: h }}>
                {dayApts(s, d).filter(x => x.status !== "Cancelled").map(x => (
                  <div key={x.id} className="px-appt" onClick={() => onAppt(x.id)} title={x.id + " " + typeName(s, x.typeId)}
                    style={{ top: (x.start - DAY_START) * 0.62, height: Math.max(8, x.minutes * 0.62 - 1), left: x.surgeryId === "SUR-1" ? 3 : "51%", right: x.surgeryId === "SUR-1" ? "51%" : 3, background: x.status === "DNA" ? "var(--bad)" : COLORS[x.typeId], padding: "1px 4px", fontSize: 9.5, color: "#fff", opacity: x.status === "Completed" ? 0.6 : 1 }}>
                    {fmt(x.start)}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="px-note" style={{ padding: "8px 14px" }}>Left half Surgery 1, right half Surgery 2. Red marks did not attend. Days before 27 Nov are the sample period records.</div>
    </div>
  );
}

function DayList({ s, date, onPick }: { s: DemoState; date: string; onPick: (id: string) => void }) {
  const list = dayApts(s, date);
  return (
    <Card title="Day list" meta={list.length + " rows incl. cancelled"} tight>
      <div className="px-list px-scroll y" style={{ maxHeight: 560 }}>
        {list.map(x => (
          <div key={x.id} className="click" onClick={() => onPick(x.id)}>
            <span className="px-dot" style={{ background: COLORS[x.typeId] }} />
            <span className="px-mono px-ink" style={{ width: 40 }}>{fmt(x.start)}</span>
            <span className="px-trunc" style={{ flex: 1 }}>{typeName(s, x.typeId)}<br /><span className="px-faint">{patientName(s, x.patientId)} · S{x.surgeryId.slice(4)}</span></span>
            <Pill s={x.status} />
          </div>
        ))}
        {!list.length && <Empty>No appointments on this day.</Empty>}
      </div>
    </Card>
  );
}

function ApptPanel({ s, a, onMove, setRes }: { s: DemoState; a: Appointment; onMove: () => void; setRes: (r: { ok: boolean; message: string } | null) => void }) {
  const [reason, setReason] = useState("Patient request");
  const started = a.date < s.nowDate || (a.date === s.nowDate && a.start <= s.nowMin);
  const live = a.status !== "Cancelled" && a.status !== "Completed" && a.status !== "DNA";
  return (
    <Card title={a.id + " · " + typeName(s, a.typeId)} right={<Btn sm kind="ghost" onClick={() => openDrawer(a.id)}>Details</Btn>}>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="px-row"><Pill s={a.status} /><span className="px-dim">{dateLabel(a.date)} {fmt(a.start)}–{fmt(a.start + a.minutes)} · {a.surgeryId.replace("SUR-", "Surgery ")} · {staffName(s, a.staffId)}</span></div>
        <div className="px-note">Patient: <button className="px-link" onClick={() => openDrawer(a.patientId)}>{patientName(s, a.patientId)}</button> ({a.patientId}){a.note ? ". " + a.note : ""}</div>
        {live && can("booking") && (
          <div className="px-row">
            {a.status === "Confirmed" && a.date === s.nowDate && <Btn sm onClick={() => setRes(setApptStatus(a.id, "Arrived"))}>Mark arrived</Btn>}
            <Btn sm onClick={onMove}>Reschedule</Btn>
            <Btn sm kind="danger" disabled={!started} title={started ? "" : "Only after the scheduled start"} onClick={() => setRes(setApptStatus(a.id, "DNA"))}>Did not attend</Btn>
          </div>
        )}
        {live && can("booking") && (
          <div className="px-row">
            <select className="px-input" value={reason} onChange={e => setReason(e.target.value)} aria-label="Cancellation reason" style={{ flex: 1 }}>
              {["Patient request", "Patient unwell", "Clinician unavailable", "Booked in error"].map(r => <option key={r}>{r}</option>)}
            </select>
            <Btn sm kind="danger" onClick={() => { cancelAppointment(a.id, reason); setRes({ ok: true, message: a.id + " cancelled; " + a.minutes + " min released. Waitlist matches are on Diary → Waitlist." }); }}>Cancel</Btn>
          </div>
        )}
        {!started && a.status === "Confirmed" && <div className="px-help">Did not attend is only available after {fmt(a.start)}.</div>}
        {a.status === "Cancelled" && <Btn sm onClick={() => go("Diary", "waitlist")}>Offer the released slot</Btn>}
      </div>
    </Card>
  );
}

function QuickCreate({ s, slot, onDone, onClose }: { s: DemoState; slot: Slot; onDone: (r: { ok: boolean; message: string; alternatives?: Slot[] }) => void; onClose: () => void }) {
  const eligible = s.types.filter(t => t.active && t.staff.includes(slot.staffId) && t.rooms.includes(slot.surgeryId));
  const [typeId, setType] = useState(eligible[0]?.id || "");
  const [pid, setPid] = useState("");
  const [q, setQ] = useState("");
  const reasons = typeId ? validateSlot(s, { typeId, ...slot }) : ["Pick a type"];
  const matches = q.length > 1 ? s.patients.filter(p => (p.name + p.id).toLowerCase().includes(q.toLowerCase())).slice(0, 6) : [];
  return (
    <Card title="New appointment" meta={slotLabel(slot, s)} right={<Btn sm kind="ghost" onClick={onClose}>Close</Btn>}>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <Field label="Appointment type" help="Only types this clinician and surgery are authorised for">
          <select className="px-input" value={typeId} onChange={e => setType(e.target.value)}>{eligible.map(t => <option key={t.id} value={t.id}>{t.name} · {t.minutes} min</option>)}</select>
        </Field>
        <Field label="Patient" help="Search sample records by name or ID">
          <input className="px-input" value={q} onChange={e => { setQ(e.target.value); setPid(""); }} placeholder="e.g. PAT-1086 or Doyle" />
        </Field>
        {matches.length > 0 && !pid && <div className="px-list" style={{ border: "1px solid var(--border)", borderRadius: 10 }}>{matches.map(p => <div key={p.id} className="click" onClick={() => { setPid(p.id); setQ(p.name + " (" + p.id + ")"); }}>{p.name} <span className="px-faint">{p.id}</span></div>)}</div>}
        {reasons.length > 0 ? <Banner tone="warn">{reasons.join(". ")}</Banner> : <Banner tone="ok">Slot passes every rule: clinician, surgery, block type, notice, buffers, no clash.</Banner>}
        <Btn kind="primary" disabled={!pid || reasons.length > 0} onClick={() => onDone(book({ typeId, ...slot, patientId: pid, source: "staff" }))}>Book</Btn>
      </div>
    </Card>
  );
}

/* ================= Online booking (patient preview) ================= */
function OnlineBooking({ s }: { s: DemoState }) {
  const bookable = s.types.filter(t => t.active && t.selfBook);
  const [step, setStep] = useState(1);
  const [typeId, setType] = useState<string>("");
  const [date, setDate] = useState(s.nowDate);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [tried, setTried] = useState<{ start: number; reasons: string[] } | null>(null);
  const [name, setName] = useState("Niamh Murphy");
  const [enq, setEnq] = useState(s.enquiries.find(e => e.id === "ENQ-064")?.status === "Booked" ? "" : "ENQ-064");
  const [consent, setConsent] = useState({ sms: true, email: true });
  const [paid, setPaid] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [review, setReview] = useState<string | null>(null);
  const t = s.types.find(x => x.id === typeId);
  const days = nextDays(s.nowDate, 4);
  const valid = typeId ? findSlots(s, typeId, [date], { patientFacing: true }) : [];
  const [capBefore, setCapBefore] = useState(capacity(s));
  const tryTimes = [600, 630, 660, 690, 840, 855, 975];
  const confirm = () => {
    if (!slot || !t) return;
    setCapBefore(capacity(s));
    const r = book({ typeId: t.id, ...slot, enquiryId: enq || undefined, newPatientName: enq ? undefined : name, source: "online", takeDeposit: t.depositCents > 0, patientFacing: true });
    if (!r.ok) { setErr(r.message); return; }
    setDone(r.id!); setStep(5);
  };
  const capAfter = capacity(s);
  const reset = () => { setStep(1); setType(""); setSlot(null); setTried(null); setPaid(false); setDone(null); setErr(null); setReview(null); };
  return (
    <Page title="Online booking" sub="Patient-facing preview. Only admin-approved self-bookable types appear; anything needing assessment goes to a staff review queue. Simulated: no real booking, no payment processor.">
      <div className="px-grid px-wide-narrow">
        <Card title="Patient view" meta="preview · no other patients' details shown">
          <div className="px-phone">
            <div className="px-steps">{["Appointment", "Time", "Details", "Deposit"].map((l, i) => <span key={l} className={"px-step" + (step === i + 1 ? " on" : step > i + 1 ? " done" : "")}>{i + 1}. {l}</span>)}</div>
            {step === 1 && <>
              <div className="px-ink" style={{ fontSize: 15, fontWeight: 600 }}>What would you like to book?</div>
              {bookable.map(x => <button key={x.id} className={"px-choice" + (typeId === x.id ? " on" : "")} onClick={() => setType(x.id)}><span style={{ flex: 1 }}><b>{x.name}</b><br /><span className="px-faint">{x.minutes} min{x.depositCents ? " · " + eur(x.depositCents) + " deposit" : ""}</span></span></button>)}
              <button className="px-choice" onClick={() => setReview("")}><span style={{ flex: 1 }}><b>Something else or not sure</b><br /><span className="px-faint">Tell us briefly and the team will call you. No self-assessment needed.</span></span></button>
              {review !== null && <>
                <textarea className="px-input" rows={2} value={review} onChange={e => setReview(e.target.value)} placeholder="What would you like to talk to the practice about?" aria-label="Request for staff review" />
                <Btn kind="primary" disabled={!review.trim()} onClick={() => { const id = createEnquiry({ name: name || "Website visitor", source: "Online booking", typeId: "longer", note: "Online request for staff review: " + review }); setEnquiryStatus(id, "Booking requested"); setDone(id); setStep(6); }}>Send to the practice</Btn>
              </>}
              <Btn kind="primary" disabled={!typeId} onClick={() => setStep(2)}>Continue</Btn>
            </>}
            {step === 2 && t && <>
              <div className="px-ink" style={{ fontSize: 15, fontWeight: 600 }}>{t.name}: choose a time</div>
              <div className="px-row">{days.map(d => <Btn key={d} sm kind={d === date ? "primary" : undefined} onClick={() => { setDate(d); setSlot(null); setTried(null); }}>{dateLabel(d)}</Btn>)}</div>
              <div className="px-row">{valid.length ? valid.map(x => <Btn key={x.start + x.surgeryId} sm kind={slot && slot.start === x.start && slot.surgeryId === x.surgeryId ? "primary" : undefined} onClick={() => { setSlot(x); setTried(null); }}>{fmt(x.start)}</Btn>) : <span className="px-faint">No times that day. Try another day.</span>}</div>
              {tried && <Banner tone="bad">{fmt(tried.start)} is not offered: {tried.reasons.join(". ")}</Banner>}
              <Btn kind="primary" disabled={!slot} onClick={() => setStep(3)}>Continue</Btn>
              <Btn sm kind="ghost" onClick={() => setStep(1)}>Back</Btn>
            </>}
            {step === 3 && <>
              <div className="px-ink" style={{ fontSize: 15, fontWeight: 600 }}>Your details</div>
              <Field label="Name"><input className="px-input" value={name} onChange={e => setName(e.target.value)} /></Field>
              <Field label="Continue an enquiry (front desk links it, no duplicate record)" help="Demo: links ENQ-064 to the existing record PAT-1042">
                <select className="px-input" value={enq} onChange={e => setEnq(e.target.value)}><option value="ENQ-064">ENQ-064 · Niamh Murphy (web, 26 Nov)</option><option value="">New patient, no enquiry</option></select>
              </Field>
              <label className="px-row px-note"><input type="checkbox" checked={consent.sms} onChange={e => setConsent({ ...consent, sms: e.target.checked })} /> Appointment reminders by SMS</label>
              <label className="px-row px-note"><input type="checkbox" checked={consent.email} onChange={e => setConsent({ ...consent, email: e.target.checked })} /> Appointment information by email</label>
              <Btn kind="primary" disabled={!name.trim()} onClick={() => setStep(4)}>Continue</Btn>
              <Btn sm kind="ghost" onClick={() => setStep(2)}>Back</Btn>
            </>}
            {step === 4 && t && slot && <>
              <div className="px-ink" style={{ fontSize: 15, fontWeight: 600 }}>Confirm and pay deposit</div>
              <div className="px-note">{t.name} · {slotLabel(slot, s)}<br />Deposit {eur(t.depositCents)} (practice assumption, configurable). Cancellation: {t.cancelPolicy}.</div>
              <button className={"px-choice" + (paid ? " on" : "")} onClick={() => setPaid(true)}><span style={{ flex: 1 }}><b>{paid ? "Deposit authorised (simulated)" : "Pay " + eur(t.depositCents) + " (simulated)"}</b><br /><span className="px-faint">No card details are collected or stored in this demo</span></span></button>
              {err && <Banner tone="bad">{err}</Banner>}
              <Btn kind="primary" disabled={!paid && t.depositCents > 0} onClick={confirm}>Confirm booking</Btn>
              <Btn sm kind="ghost" onClick={() => setStep(3)}>Back</Btn>
            </>}
            {step === 5 && done && <>
              <Banner tone="ok">Booked {done}. Confirmation shown to the patient (simulated).</Banner>
              <Btn onClick={reset}>Start again</Btn>
            </>}
            {step === 6 && <><Banner tone="ok">Request {done} sent to the front desk review queue. Nothing was booked.</Banner><Btn onClick={reset}>Start again</Btn></>}
          </div>
        </Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Card title="Why only these times" meta={t ? t.name : "pick a type"}>
            {!t ? <div className="px-note">Pick an appointment type to see the rule check. The preview only ever shows slots that pass every rule.</div> : <>
              <div className="px-note" style={{ marginBottom: 8 }}>{t.name}: {t.minutes} min · clinicians {t.staff.map(x => staffName(s, x)).join(", ")} · {t.blocks.join(" or ")} blocks · {t.leadHours < 1 ? Math.round(t.leadHours * 60) + " min" : t.leadHours + "h"} notice.</div>
              <div className="px-eyebrow" style={{ marginBottom: 6 }}>Try a time the preview hides</div>
              <div className="px-list">{tryTimes.map(m => {
                const best = s.blocks.map(b => ({ b, r: validateSlot(s, { typeId: t.id, staffId: b.staffId, surgeryId: b.surgeryId, date, start: m, patientFacing: true }) })).sort((x, y) => x.r.length - y.r.length)[0];
                return <div key={m} className="click" onClick={() => setTried(best.r.length ? { start: m, reasons: best.r } : null)} style={{ padding: "7px 2px" }}>
                  <span className="px-mono px-ink" style={{ width: 42 }}>{fmt(m)}</span>
                  {best.r.length ? <span className="px-faint px-trunc" style={{ flex: 1 }}>{best.r[0]}</span> : <span style={{ flex: 1 }}>Valid · {best.b.surgeryId.replace("SUR-", "Surgery ")}, {staffName(s, best.b.staffId)}</span>}
                  <Pill s={best.r.length ? "Blocked" : "Valid"} tone={best.r.length ? "bad" : "ok"} />
                </div>;
              })}</div>
            </>}
          </Card>
          <Card title="What changes on confirm">
            <dl className="px-kv">
              <dt>Diary</dt><dd>{done && step === 5 ? done + " added, " + slotLabel(s.appointments.find(x => x.id === done)!, s) : "New confirmed appointment"}</dd>
              <dt>Chair capacity</dt><dd>{done && step === 5 ? capBefore.booked + "/720 → " + capAfter.booked + "/720 (" + (capAfter.pct * 100).toFixed(1) + "%)" : capAfter.booked + "/720 now"}</dd>
              <dt>Enquiry</dt><dd>ENQ-064 → {s.enquiries.find(e => e.id === "ENQ-064")?.status}</dd>
              <dt>Finance</dt><dd>Deposit is an advance payment, not revenue. At checkout it is allocated to the charge.</dd>
            </dl>
            {done && step === 5 && <div className="px-row" style={{ marginTop: 10 }}><Btn sm onClick={() => go("Diary", "calendar")}>See it in the Diary</Btn><Btn sm onClick={() => openDrawer("PAT-1042")}>Patient timeline</Btn><Btn sm onClick={() => go("Finance", "payments")}>Ledger</Btn></div>}
          </Card>
        </div>
      </div>
    </Page>
  );
}

/* ================= Booking rules ================= */
function Rules({ s }: { s: DemoState }) {
  const edit = can("settings");
  return (
    <Page title="Booking rules" sub="Administrative rules, not clinical protocols. Edits apply immediately to the Diary, the online preview and the Booking Agent. Illustrative fees and deposits are practice assumptions.">
      {!edit && <Banner tone="warn">Read only in this role preview. Owner or practice manager can edit.</Banner>}
      <Card title="Appointment types" meta={s.types.filter(t => t.active).length + " active · " + s.types.filter(t => t.selfBook && t.active).length + " self-bookable online"} tight>
        <div className="px-scroll">
          <table className="px-table">
            <thead><tr><th>Type</th><th>On</th><th>Online</th><th className="num">Min</th><th>Clinicians</th><th>Rooms</th><th>Blocks</th><th className="num">Notice</th><th className="num">Buffer</th><th className="num">Deposit</th><th>Staff review</th><th>Cancellation</th></tr></thead>
            <tbody>{s.types.map(t => (
              <tr key={t.id}>
                <td className="strong">{t.name}{t.note && <div className="px-faint" style={{ fontSize: 11 }}>{t.note}</div>}</td>
                <td><input type="checkbox" aria-label={"Active " + t.name} disabled={!edit} checked={t.active} onChange={e => toggleType(t.id, { active: e.target.checked })} /></td>
                <td><input type="checkbox" aria-label={"Online self-booking " + t.name} disabled={!edit || t.review} title={t.review ? "Types needing staff review cannot be self-booked" : ""} checked={t.selfBook} onChange={e => toggleType(t.id, { selfBook: e.target.checked })} /></td>
                <td className="num"><input className="px-input" style={{ width: 58, height: 26 }} type="number" step={15} min={15} max={90} disabled={!edit} value={t.minutes} onChange={e => toggleType(t.id, { minutes: Math.max(15, Number(e.target.value) || 15) })} /></td>
                <td>{t.staff.map(x => staffName(s, x).replace("Dr. ", "").split(" ")[0]).join(", ")}</td>
                <td>{t.rooms.map(r => "S" + r.slice(4)).join(", ")}</td>
                <td>{t.blocks.join(", ")}</td>
                <td className="num">{t.leadHours < 1 ? Math.round(t.leadHours * 60) + " min" : t.leadHours + "h"}</td>
                <td className="num"><input className="px-input" style={{ width: 52, height: 26 }} type="number" min={0} max={30} step={5} disabled={!edit} value={t.bufferMin} onChange={e => toggleType(t.id, { bufferMin: Math.max(0, Number(e.target.value) || 0) })} /></td>
                <td className="num"><input className="px-input" style={{ width: 62, height: 26 }} type="number" min={0} step={5} disabled={!edit} value={t.depositCents / 100} onChange={e => toggleType(t.id, { depositCents: Math.max(0, Math.round(Number(e.target.value) || 0)) * 100 })} /></td>
                <td>{t.review ? <Pill s="Required" tone="warn" /> : <span className="px-faint">No</span>}</td>
                <td className="px-faint">{t.cancelPolicy}</td>
              </tr>))}</tbody>
          </table>
        </div>
      </Card>
      <div className="px-grid px-g2">
        <Card title="Rostered blocks (weekday template)" tight>
          <table className="px-table"><thead><tr><th>Surgery</th><th>Clinician</th><th>Time</th><th>Block</th><th>Nurse</th><th className="num">Min</th></tr></thead>
            <tbody>{s.blocks.map(b => <tr key={b.id}><td>{b.surgeryId.replace("SUR-", "Surgery ")}</td><td>{staffName(s, b.staffId)}</td><td>{fmt(b.start)}–{fmt(b.end)}</td><td>{b.kind}</td><td>{b.nurseId ? staffName(s, b.nurseId) : "—"}</td><td className="num">{b.end - b.start}</td></tr>)}
              <tr><td colSpan={5} className="strong">Schedulable chair minutes</td><td className="num strong">{s.blocks.reduce((n, b) => n + b.end - b.start, 0)}</td></tr></tbody></table>
        </Card>
        <Card title="Non-bookable time">
          <div className="px-list">{s.nonBookable.map((n, i) => <div key={i}><span className="px-ink" style={{ width: 90 }}>{n.surgeryId.replace("SUR-", "Surgery ")}</span><span className="px-mono">{fmt(n.start)}–{fmt(n.end)}</span><span className="px-dim">{n.label}</span></div>)}</div>
          <div className="px-note" style={{ marginTop: 8 }}>A physically free room is not a bookable slot: it needs a rostered clinician, a matching block type and the type's notice period.</div>
        </Card>
      </div>
    </Page>
  );
}

/* ================= Waitlist ================= */
function Waitlist({ s }: { s: DemoState }) {
  const [res, setRes] = useResult();
  const released = s.appointments.filter(a => a.date === s.nowDate && a.status === "Cancelled");
  const gp = gaps(s).filter(g => g.start >= s.nowMin);
  return (
    <Page title="Waitlist and cancellations" sub="Released time is matched to waiting patients by type, clinician, room and consent. An offer reserves nothing until the patient accepts; the first valid acceptance wins.">
      {res && <Banner tone={res.ok ? "ok" : "bad"}>{res.message}{res.alternatives && res.alternatives.length > 0 && <> Alternatives: {res.alternatives.map(x => slotLabel(x, s)).join("; ")}.</>}</Banner>}
      <div className="px-grid px-g2">
        <Card title="Released and open slots today" meta={gp.reduce((n, g) => n + g.end - g.start, 0) + " min open"} tight>
          <div className="px-list">{gp.map((g, i) => {
            const rel = released.find(a => a.surgeryId === g.surgeryId && a.start >= g.start && a.start < g.end);
            return <div key={i}><span className="px-mono px-ink" style={{ width: 96 }}>{fmt(g.start)}–{fmt(g.end)}</span><span style={{ flex: 1 }}>{g.surgeryId.replace("SUR-", "Surgery ")} · {staffName(s, g.staffId)} · {g.kind}<br /><span className="px-faint">{rel ? "Released by " + rel.id + " (" + (rel.note || "cancelled") + ")" : "Unbooked"}</span></span><span className="px-pill">{g.end - g.start} min</span></div>;
          })}{!gp.length && <Empty>No open time left today.</Empty>}</div>
        </Card>
        <Card title="Released appointments" tight>
          <div className="px-list">{released.map(a => <div key={a.id} className="click" onClick={() => openDrawer(a.id)}><span className="px-ink">{a.id}</span><span className="px-dim" style={{ flex: 1 }}>{fmt(a.start)}–{fmt(a.start + a.minutes)} · {typeName(s, a.typeId)}</span><Pill s="Cancelled" /></div>)}
            {!released.length && <Empty>No cancellations today.</Empty>}</div>
        </Card>
      </div>
      <Card title="Waiting patients" meta={s.waitlist.filter(w => w.status !== "Booked").length + " waiting or offered"} tight>
        <div className="px-scroll"><table className="px-table">
          <thead><tr><th>Patient</th><th>Wants</th><th>Clinicians</th><th>Preference</th><th>Consent</th><th>Eligible today</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>{s.waitlist.map(w => {
            const slots = w.consent && (w.status === "Waiting") ? findSlots(s, w.typeId, [s.nowDate], { staffIds: w.staffIds }) : [];
            const best = slots.find(x => x.start === 855) || slots[0];
            const why = !w.consent ? "No contact consent" : !slots.length ? "No slot passes " + typeName(s, w.typeId) + " rules today" : slots.length + " valid start(s); best " + fmt(best.start) + " " + best.surgeryId.replace("SUR-", "S") + " (type, clinician, room, block all match)";
            const [od, os, osur] = (w.offeredSlot || "").split("|");
            return (
              <tr key={w.id}>
                <td className="strong"><button className="px-link" onClick={() => openDrawer(w.patientId)}>{patientName(s, w.patientId)}</button><div className="px-faint" style={{ fontSize: 11 }}>{w.id} · {w.patientId}</div></td>
                <td>{typeName(s, w.typeId)}</td><td>{w.staffIds.map(x => staffName(s, x)).join(", ")}</td><td>{w.preference}</td>
                <td>{w.consent ? <Pill s="Yes" tone="ok" /> : <Pill s="No" tone="bad" />}</td>
                <td className="px-faint" style={{ maxWidth: 260 }}>{w.status === "Offered" ? "Offered " + fmt(Number(os)) + " " + (osur || "").replace("SUR-", "S") + " on " + (od || "").slice(8) + " Nov" : w.status === "Booked" ? w.appointmentId : why}</td>
                <td><Pill s={w.status} /></td>
                <td><div className="px-row">
                  {w.status === "Waiting" && best && <Btn sm kind="primary" onClick={() => setRes(offerWaitlist(w.id, best))}>Approve offer {fmt(best.start)}</Btn>}
                  {w.status === "Offered" && <><Btn sm onClick={() => setRes(acceptWaitlist(w.id))}>Simulate accept</Btn><Btn sm kind="ghost" onClick={() => declineWaitlist(w.id)}>Decline</Btn></>}
                  {w.status === "Booked" && <Btn sm onClick={() => w.appointmentId && openDrawer(w.appointmentId)}>Open</Btn>}
                </div></td>
              </tr>
            );
          })}</tbody>
        </table></div>
      </Card>
      <div className="px-note">Expected value of a filled slot (for example {eur(12000)} for a treatment review) is an opportunity estimate. It is never counted as revenue or receipts until a charge is posted at checkout.</div>
    </Page>
  );
}

/* ================= Capacity ================= */
function Capacity({ s }: { s: DemoState }) {
  const [date, setDate] = useState(s.nowDate);
  const c = capacity(s, date);
  const gp = gaps(s, date);
  const week = nextDays(addDays(date, -(["Mon", "Tue", "Wed", "Thu", "Fri"].indexOf(weekdayName(date)))), 5);
  const demand = s.waitlist.filter(w => w.status === "Waiting").reduce((n, w) => n + (s.types.find(t => t.id === w.typeId)?.minutes || 0), 0);
  return (
    <Page title="Capacity" sub="Schedulable chair minutes exclude breaks, unrostered room time and maintenance. Occupied minutes come from confirmed, arrived, in-surgery and completed bookings."
      right={<input className="px-input" type="date" value={date} onChange={e => e.target.value && setDate(e.target.value)} aria-label="Capacity date" />}>
      <Stats items={[
        { l: "Schedulable", v: c.sched + " min", h: "4 rostered blocks" },
        { l: "Occupied", v: c.booked + " min", h: c.count + " appointments" },
        { l: "Utilisation", v: (c.pct * 100).toFixed(1) + "%", h: "target " + s.targets.capacity + "%", tone: c.pct * 100 >= s.targets.capacity ? "ok" : "warn" },
        { l: "Free", v: c.free + " min", h: gp.length + " gaps", go: () => go("Diary", "waitlist") },
        { l: "Waitlist demand", v: demand + " min", h: s.waitlist.filter(w => w.status === "Waiting").length + " patients" },
      ]} />
      <div className="px-grid px-g2">
        <Card title={"By block · " + dateLabel(date)} tight>
          <table className="px-table"><thead><tr><th>Block</th><th>Clinician</th><th className="num">Sched</th><th className="num">Occupied</th><th className="num">Free</th><th style={{ width: "30%" }}>Use</th></tr></thead>
            <tbody>{s.blocks.map(b => {
              const occ = dayApts(s, date).filter(a => a.status !== "Cancelled" && a.surgeryId === b.surgeryId && a.start >= b.start && a.start < b.end).reduce((n, a) => n + a.minutes, 0);
              const sch = b.end - b.start;
              return <tr key={b.id}><td>{b.surgeryId.replace("SUR-", "S")} {fmt(b.start)}–{fmt(b.end)} <span className="px-faint">{b.kind}</span></td><td>{staffName(s, b.staffId)}</td><td className="num">{sch}</td><td className="num">{occ}</td><td className="num">{sch - occ}</td><td><div className="px-bar"><span style={{ width: (occ / sch) * 100 + "%", background: "var(--accent)" }} /></div></td></tr>;
            })}</tbody></table>
        </Card>
        <Card title="Why a free room is not always bookable">
          <div className="px-list">{s.nonBookable.map((n, i) => <div key={i}><span className="px-mono px-ink">{fmt(n.start)}–{fmt(n.end)}</span><span>{n.surgeryId.replace("SUR-", "Surgery ")}</span><span className="px-dim">{n.label}</span></div>)}</div>
          <div className="px-note" style={{ marginTop: 10 }}>Open minutes are also not interchangeable: {gp.map(g => fmt(g.start) + " " + g.surgeryId.replace("SUR-", "S") + " is a " + g.kind + " block").join("; ")}. <button className="px-link" onClick={() => go("Diary", "rules")}>Booking rules</button></div>
        </Card>
      </div>
      <Card title="This week" meta="click a day bar to open the diary">
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {week.map(d => { const x = capacity(s, d); return <HBar key={d} label={dateLabel(d)} value={x.booked} max={x.sched} text={x.booked + "/" + x.sched + " min"} onClick={() => setDate(d)} />; })}
        </div>
      </Card>
    </Page>
  );
}
