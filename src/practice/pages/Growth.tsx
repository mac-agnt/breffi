import { useState } from "react";
import { usePx, fmt, staffName, typeName, patientName, reviewRecall, sendRecall, bookRecall, setReview, campaignStatus, findSlots, nextDays, go, can } from "../store";
import { period, sources, funnel, pct, slotLabel } from "../selectors";
import { Page, Card, Stats, Pill, Btn, Banner, Empty, openDrawer, useResult, HBar } from "../ui";
import type { DemoState } from "../types";
import { PERIOD } from "../seed";

export default function Growth({ section }: { section: string }) {
  const s = usePx();
  if (section === "acquisition") return <Acquisition s={s} />;
  if (section === "recalls") return <Recalls s={s} />;
  if (section === "reviews") return <Reviews s={s} />;
  if (section === "campaigns") return <Campaigns s={s} />;
  return <Overview s={s} />;
}

function Overview({ s }: { s: DemoState }) {
  const p = period(s), f = funnel(s), src = sources(s);
  return (
    <Page title="Growth and retention" sub={"Cohort-consistent numbers for " + PERIOD.label + ". Marketing is an opportunity here, not an established department."}>
      <Stats items={[
        { l: "Enquiries", v: p.enquiries, go: () => go("Growth & Retention", "acquisition") },
        { l: "Converted to booking", v: p.converted, h: pct(p.converted, p.enquiries) },
        { l: "New patient bookings attended", v: f.steps[2].n, h: f.future + " still to come" },
        { l: "Recalls due", v: p.recallDue, h: p.recallReview + " need review", go: () => go("Growth & Retention", "recalls") },
        { l: "Review requests pending", v: p.reviewsPending, go: () => go("Growth & Retention", "reviews") },
      ]} />
      <div className="px-grid px-g2">
        <Card title="Enquiry funnel (one cohort)" meta={PERIOD.label}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>{f.steps.map(x => <HBar key={x.label} label={x.label} value={x.n} max={f.steps[0].n} text={String(x.n)} />)}</div>
          <div className="px-note" style={{ marginTop: 10 }}>{f.steps[2].note}. Cohort DNAs {f.dnaInCohort}, cancellations {f.cancelledInCohort}.</div>
        </Card>
        <Card title="Sources">
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>{src.map(x => <HBar key={x.source} label={x.source} value={x.booked} max={x.enq} text={x.booked + "/" + x.enq + " · " + pct(x.booked, x.enq, 0)} />)}</div>
        </Card>
      </div>
      <Card title="Recall to booking" tight>
        <div className="px-list">{(["Needs review", "Due", "Contact approved", "Contacted", "Booked", "Opted out"] as const).map(st => <div key={st} className="click" onClick={() => go("Growth & Retention", "recalls")}><Pill s={st} /><span style={{ flex: 1 }}>{s.recalls.filter(r => r.status === st).length} patients</span></div>)}</div>
      </Card>
    </Page>
  );
}

function Acquisition({ s }: { s: DemoState }) {
  const src = sources(s), f = funnel(s);
  const reasons: Record<string, number> = {};
  f.unconverted.forEach(e => { const k = e.closedReason || e.status; reasons[k] = (reasons[k] || 0) + 1; });
  return (
    <Page title="Acquisition" sub="Source to booking to attended visit, from enquiry records. Unknown sources are shown as Other. No advertising spend is recorded, so no cost per enquiry is shown.">
      <Card title="By source" meta={PERIOD.label} tight>
        <table className="px-table"><thead><tr><th>Source</th><th className="num">Enquiries</th><th className="num">Booked</th><th className="num">Conversion</th><th className="num">Attended (recorded)</th><th style={{ width: "28%" }} /></tr></thead>
          <tbody>{src.map(x => <tr key={x.source} className="click" onClick={() => go("Front Desk", "enquiries")}><td className="strong">{x.source}</td><td className="num">{x.enq}</td><td className="num">{x.booked}</td><td className="num">{pct(x.booked, x.enq)}</td><td className="num">{x.attended}</td><td><div className="px-bar"><span style={{ width: (x.booked / Math.max(1, x.enq)) * 100 + "%", background: "var(--accent)" }} /></div></td></tr>)}
            <tr><td className="strong">Total</td><td className="num strong">{src.reduce((n, x) => n + x.enq, 0)}</td><td className="num strong">{src.reduce((n, x) => n + x.booked, 0)}</td><td className="num strong">{pct(src.reduce((n, x) => n + x.booked, 0), src.reduce((n, x) => n + x.enq, 0))}</td><td className="num strong">{src.reduce((n, x) => n + x.attended, 0)}</td><td /></tr></tbody></table>
      </Card>
      <div className="px-grid px-g2">
        <Card title="Why enquiries did not convert" meta={f.unconverted.length + " records"}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>{Object.entries(reasons).sort((a, b) => b[1] - a[1]).map(([k, n]) => <HBar key={k} label={k} value={n} max={f.unconverted.length} text={String(n)} color="var(--warn)" />)}</div>
        </Card>
        <Card title="Suggested process checks (Practice Growth Agent)">
          <div className="px-list">
            <div>Direct phone converts lowest ({pct(src[2].booked, src[2].enq, 0)}). Check missed-call callbacks within 2 working hours.</div>
            <div>{reasons["Awaiting response"] || 0} enquiries awaiting a reply. Assign owners on the pipeline.</div>
            <div>Admin process suggestions only. No clinical marketing claims.</div>
          </div>
          <div className="px-row" style={{ marginTop: 10 }}><Btn sm onClick={() => go("Front Desk", "enquiries")}>Open enquiry pipeline</Btn></div>
        </Card>
      </div>
    </Page>
  );
}

function Recalls({ s }: { s: DemoState }) {
  const [res, setRes] = useResult();
  const [sel, setSel] = useState("RCL-900");
  const p = period(s);
  const r = s.recalls.find(x => x.id === sel)!;
  const pt = s.patients.find(x => x.id === r.patientId)!;
  const slots = ["Contact approved", "Contacted"].includes(r.status) ? findSlots(s, r.typeId, nextDays("2026-11-30", 3)).slice(0, 6) : [];
  const ap = s.approvals.find(a => a.relatedId === "RCL-BATCH");
  return (
    <Page title="Recalls" sub="Clinician-set due dates, consent and suppression checks. The Recall Agent drafts neutral reminders and waits; it never chooses an interval. Unapproved or opted-out patients are never messaged.">
      {res && <Banner tone={res.ok ? "ok" : "bad"}>{res.message}</Banner>}
      <Stats items={[{ l: "Due", v: p.recallDue, h: "open recall queue" }, { l: "Need review", v: p.recallReview, tone: p.recallReview ? "warn" : "ok" }, { l: "Contacted (simulated)", v: s.recalls.filter(x => x.status === "Contacted").length }, { l: "Booked", v: s.recalls.filter(x => x.status === "Booked").length }, { l: "Suppressed", v: s.recalls.filter(x => x.status === "Opted out").length, h: "opted out" }]} />
      {ap && ap.status === "Pending" && <Banner tone="warn">{ap.title}: waiting on approval in Agents → Approvals. Needs-review recalls are excluded.</Banner>}
      <div className="px-grid px-main-side">
        <Card title="Queue" tight>
          <div className="px-scroll y" style={{ maxHeight: 600 }}><table className="px-table"><thead><tr><th>Patient</th><th>Due</th><th>Set by</th><th>Consent</th><th>Status</th></tr></thead>
            <tbody>{[...s.recalls].sort((a, b) => (a.status === "Needs review" ? -1 : 0) - (b.status === "Needs review" ? -1 : 0) || a.due.localeCompare(b.due)).map(x => { const q = s.patients.find(y => y.id === x.patientId)!;
              return <tr key={x.id} className={"click" + (sel === x.id ? " sel" : "")} onClick={() => setSel(x.id)}><td className="strong">{q.name} <span className="px-faint">{x.id}</span></td><td>{x.due}</td><td>{staffName(s, x.setBy)}</td><td>{q.optedOut ? "Opted out" : [q.consentSms && "SMS", q.consentEmail && "Email"].filter(Boolean).join(", ")}</td><td><Pill s={x.status} /></td></tr>; })}</tbody></table></div>
        </Card>
        <Card title={pt.name + " · " + r.id} right={<Pill s={r.status} />}>
          <dl className="px-kv">
            <dt>Due date</dt><dd>{r.due} (set by {staffName(s, r.setBy)})</dd>
            <dt>Appointment type</dt><dd>{typeName(s, r.typeId)}</dd>
            <dt>Consent</dt><dd>{pt.optedOut ? "Opted out" : [pt.consentSms && "SMS", pt.consentEmail && "Email"].filter(Boolean).join(" and ")}</dd>
            <dt>Evidence</dt><dd>{r.reviewNote || "Clinician-set date on file"}</dd>
            {r.appointmentId && <><dt>Booked</dt><dd><button className="px-link" onClick={() => openDrawer(r.appointmentId!)}>{r.appointmentId}</button></dd></>}
          </dl>
          <div className="px-banner info" style={{ margin: "12px 0" }}>Preview: “Hello {pt.name.split(" ")[0]}, you are due a routine visit. Reply or call to book a time that suits you.” No clinical details.</div>
          <div className="px-row">
            {r.status === "Needs review" && <Btn kind="primary" onClick={() => setRes(reviewRecall(r.id))}>Confirm details and approve contact</Btn>}
            {r.status === "Contact approved" && <Btn kind="primary" onClick={() => setRes(sendRecall(r.id))}>Send reminder (simulated)</Btn>}
            {r.status === "Opted out" && <span className="px-note">Suppressed. No reminder can be sent.</span>}
          </div>
          {slots.length > 0 && <><div className="px-eyebrow" style={{ margin: "12px 0 6px" }}>Book a valid future slot</div>
            <div className="px-row">{slots.map(x => <Btn key={x.date + x.start + x.surgeryId} sm onClick={() => setRes(bookRecall(r.id, x))}>{slotLabel(x, s)}</Btn>)}</div></>}
          <div className="px-row" style={{ marginTop: 10 }}><Btn sm kind="ghost" onClick={() => openDrawer(r.patientId)}>Patient timeline</Btn></div>
        </Card>
      </div>
    </Page>
  );
}

function Reviews({ s }: { s: DemoState }) {
  const ok = can("comm.approve");
  return (
    <Page title="Review requests" sub="Eligibility: a completed visit and contact permission. Requests are neutral: no rating-based filtering, no pressure, no treatment details. Aggregate feedback below is example data, not public reviews from real people.">
      <Card title="Requests" meta={s.reviews.filter(r => r.status === "Draft").length + " drafts"} tight>
        <table className="px-table"><thead><tr><th>Patient</th><th>Visit</th><th>Channel</th><th>Status</th><th /></tr></thead>
          <tbody>{s.reviews.map(r => <tr key={r.id}><td className="strong"><button className="px-link" onClick={() => openDrawer(r.patientId)}>{patientName(s, r.patientId)}</button> <span className="px-faint">{r.id}</span></td><td>{r.visitDate}</td><td>{r.channel}</td><td><Pill s={r.status} /></td>
            <td><div className="px-row">{r.status === "Draft" && <Btn sm disabled={!ok} onClick={() => setReview(r.id, "Approved")}>Approve</Btn>}{r.status === "Approved" && <Btn sm kind="primary" onClick={() => setReview(r.id, "Sent (simulated)")}>Send (simulated)</Btn>}</div></td></tr>)}</tbody></table>
      </Card>
      <Card title="Example aggregate feedback (synthetic)">
        <div className="px-grid px-g3">{[["Easy to book", "18 mentions"], ["Clear about costs", "11 mentions"], ["Waiting time", "4 mentions"]].map(([k, v]) => <div key={k}><div className="px-ink" style={{ fontSize: 14 }}>{k}</div><div className="px-faint">{v}</div></div>)}</div>
      </Card>
    </Page>
  );
}

function Campaigns({ s }: { s: DemoState }) {
  const c = s.campaigns[0];
  return (
    <Page title="Campaigns" sub="Drafts with consent checks, preview and approval. No live campaign, outreach or ad spend. Never targets patients on sensitive health details.">
      <div className="px-grid px-wide-narrow">
        <Card title={c.name} right={<Pill s={c.status} />}>
          <dl className="px-kv">
            <dt>Target</dt><dd>{c.target}</dd><dt>Channel</dt><dd>{c.channel}</dd>
            <dt>Audience</dt><dd>{c.audience ? c.audience + " consenting contacts, " + c.excluded + " excluded (opt-out or no consent)" : "Calculated on approval"}</dd>
            <dt>Attribution</dt><dd>Mock events only; source field on new enquiries</dd>
          </dl>
          <div className="px-banner info" style={{ margin: "12px 0" }}>Preview: “New patients welcome. Book a check-up online or call the practice.” No clinical claims.</div>
          <div className="px-row">{c.status === "Draft" && <Btn kind="primary" disabled={!can("comm.approve")} onClick={() => campaignStatus(c.id, "Approved")}>Approve</Btn>}{c.status === "Approved" && <Btn onClick={() => campaignStatus(c.id, "Sent (simulated)")}>Mark sent (simulated)</Btn>}</div>
        </Card>
        <Card title="Planned vs sent"><div className="px-list"><div>Planned: 1 draft</div><div>Sent: {s.campaigns.filter(x => x.status === "Sent (simulated)").length} (simulated)</div><div className="px-faint">Spend: none recorded</div></div></Card>
      </div>
    </Page>
  );
}
export { fmt, Empty };
