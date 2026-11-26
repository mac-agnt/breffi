import { useState } from "react";
import { usePx, fmt, staffName, typeName, patientName, signItem, noteException, acknowledge, publishVersion, draftVersion, assignSopOwner, can, go, ROLE_LABEL, ROLE_STAFF } from "../store";
import { clinicalOps, dayApts, pct } from "../selectors";
import { Page, Card, Stats, Pill, Btn, Banner, Empty, openDrawer, useResult, HBar } from "../ui";
import type { DemoState, Visit } from "../types";

export default function Clinical({ section }: { section: string }) {
  const s = usePx();
  if (section === "library") return <Library s={s} />;
  if (section === "adoption") return <Adoption s={s} />;
  if (section === "exceptions") return <Exceptions s={s} />;
  if (section === "improvement") return <Improvement s={s} />;
  return <VisitBoard s={s} />;
}
const verLabel = (id: string) => id.replace("SOPV-", "SOP-").replace(/-(\d\.\d)$/, " v$1");

function Checklist({ s, v, onRes }: { s: DemoState; v: Visit; onRes: (r: { ok: boolean; message: string }) => void }) {
  const [note, setNote] = useState("");
  return (
    <div className="px-list">{v.checklist.map(c => (
      <div key={c.id} style={{ alignItems: "flex-start" }}>
        <span className={"px-check" + (c.doneBy ? " on" : "")} aria-label={c.doneBy ? "done" : "open"}>{c.doneBy ? "✓" : ""}</span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span className="px-ink">{c.label}</span>{c.critical && <span className="px-pill warn" style={{ marginLeft: 6 }}>Clinician sign-off</span>}<br />
          <span className="px-faint">{c.ownerLabel}{c.ownerLabel === "Treating clinician" ? " · " + staffName(s, v.clinicianId) : ""}{c.doneBy ? " · " + staffName(s, c.doneBy) + " " + c.doneAt?.replace("T", " ").slice(5) : ""}</span>
          {c.exception && <><br /><span style={{ color: "var(--warn)" }}>Exception documented: {c.exception}</span></>}
          {!c.doneBy && c.critical && <div className="px-row" style={{ marginTop: 6 }}>
            <input className="px-input" style={{ height: 26, flex: 1 }} value={note} onChange={e => setNote(e.target.value)} placeholder="Document an authorised exception (optional)" aria-label="Exception note" />
            <Btn sm kind="ghost" disabled={!note.trim()} onClick={() => { noteException(v.id, c.id, note); setNote(""); }}>Add note</Btn>
          </div>}
        </span>
        {!c.doneBy && <Btn sm kind={c.critical ? "primary" : undefined} onClick={() => onRes(signItem(v.id, c.id))}>{c.critical ? "Sign after review" : "Record"}</Btn>}
      </div>))}
    </div>
  );
}

function VisitBoard({ s }: { s: DemoState }) {
  const [sel, setSel] = useState<string | null>(null);
  const [res, setRes] = useResult();
  const today = dayApts(s, s.nowDate).filter(a => a.status !== "Cancelled");
  const v = sel ? s.visits.find(x => x.id === sel) : undefined;
  const co = clinicalOps(s);
  return (
    <Page title="Visit board" sub="Operational and administrative readiness for today's visits. Each step has an owner and a timestamp. The demo cannot judge clinical adequacy; it only records who confirmed what.">
      <Banner tone="info">Role preview: {ROLE_LABEL[s.role]}. Only the treating clinician can sign clinician-controlled steps. Switch role at the bottom of the screen to try it.</Banner>
      {res && <Banner tone={res.ok ? "ok" : "bad"}>{res.message}</Banner>}
      <Stats items={[{ l: "Visits today", v: today.length }, { l: "Checklist completion", v: pct(s.visits.flatMap(x => x.checklist).filter(c => c.doneBy).length, s.visits.flatMap(x => x.checklist).length, 0), h: "all recorded visits" }, { l: "Critical sign-offs open", v: co.open.length, go: () => go("Clinical Operations", "exceptions"), tone: co.open.length ? "warn" : "ok" }, { l: "Pending acknowledgements", v: co.pendingAcks.length, go: () => go("Clinical Operations", "adoption") }]} />
      <div className="px-grid px-main-side">
        <Card title="Today" tight>
          <div className="px-scroll"><table className="px-table"><thead><tr><th>Time</th><th>Patient</th><th>Surgery</th><th>Clinician</th><th>Status</th><th>SOP version</th><th>Checklist</th></tr></thead>
            <tbody>{today.map(a => { const vis = a.visitId ? s.visits.find(x => x.id === a.visitId) : undefined; const done = vis ? vis.checklist.filter(c => c.doneBy).length : 0;
              return <tr key={a.id} className={"click" + (sel === vis?.id ? " sel" : "")} onClick={() => vis ? setSel(vis.id) : openDrawer(a.id)}><td className="px-mono">{fmt(a.start)}</td><td className="strong">{patientName(s, a.patientId)}</td><td>S{a.surgeryId.slice(4)}</td><td>{staffName(s, a.staffId)}</td><td><Pill s={a.status} /></td><td>{vis ? verLabel(vis.sopVersionId) : <span className="px-faint">starts at arrival</span>}</td>
                <td style={{ width: 120 }}>{vis ? <div className="px-row" style={{ gap: 6 }}><div className="px-bar" style={{ flex: 1 }}><span style={{ width: (done / 5) * 100 + "%", background: done === 5 ? "var(--ok)" : "var(--accent)" }} /></div><span className="px-faint">{done}/5</span></div> : "—"}</td></tr>; })}</tbody></table></div>
        </Card>
        {v ? <Card title={v.id + " · " + patientName(s, v.patientId)} meta={verLabel(v.sopVersionId)}><Checklist s={s} v={v} onRes={setRes} /></Card>
          : <Card title="Select a visit"><Empty>Pick a row to see its operational checklist.</Empty></Card>}
      </div>
    </Page>
  );
}

function Library({ s }: { s: DemoState }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState("SOP-003");
  const [res, setRes] = useResult();
  const [note, setNote] = useState("");
  const sop = s.sops.find(x => x.id === sel)!;
  const vers = s.sopVersions.filter(v => v.sopId === sel).sort((a, b) => b.version.localeCompare(a.version));
  const visitsOn = (vid: string) => s.visits.filter(v => v.sopVersionId === vid).length;
  return (
    <Page title="SOP library" sub="Twenty illustrative procedure categories with version metadata and operational checklists. Titles are not confirmed services; no clinical steps are held here. Only the owner approves and publishes."
      right={<input className="px-input" value={q} onChange={e => setQ(e.target.value)} placeholder="Search SOPs" aria-label="Search SOPs" style={{ width: 220 }} />}>
      {res && <Banner tone={res.ok ? "ok" : "bad"}>{res.message}</Banner>}
      <div className="px-grid px-side-main">
        <Card title="Categories" meta={s.sops.length} tight>
          <div className="px-list px-scroll y" style={{ maxHeight: 620 }}>{s.sops.filter(x => !q || (x.title + x.id).toLowerCase().includes(q.toLowerCase())).map(x => {
            const pub = s.sopVersions.find(v => x.versionIds.includes(v.id) && v.status === "Published");
            const draft = s.sopVersions.some(v => x.versionIds.includes(v.id) && v.status === "Draft");
            return <div key={x.id} className="click" style={sel === x.id ? { background: "var(--accent-faint)" } : undefined} onClick={() => setSel(x.id)}><span className="px-faint" style={{ width: 62 }}>{x.id}</span><span className="px-trunc" style={{ flex: 1 }}>{x.title}</span>{draft ? <Pill s="Draft" /> : pub ? <span className="px-faint">v{pub.version}</span> : null}</div>;
          })}</div>
        </Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Card title={sop.id + " · " + sop.title} meta={sop.category}>
            <dl className="px-kv">
              <dt>Owner</dt><dd><select className="px-input" style={{ height: 26 }} disabled={!can("sop.edit")} value={sop.ownerId} onChange={e => assignSopOwner(sop.id, e.target.value)} aria-label="SOP owner">{s.staff.filter(x => ["owner", "associate", "manager"].includes(x.roleKey)).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></dd>
              <dt>Relevant roles</dt><dd>{sop.relevantRoles.join(", ")}</dd>
              <dt>Attachment</dt><dd>Clinical protocol, owner approval required (placeholder)</dd>
              <dt>Checklist</dt><dd>Identity verified · forms reviewed · room readiness · clinical record finalised (clinician) · follow-up instruction reviewed (clinician)</dd>
            </dl>
          </Card>
          <Card title="Version history" tight>
            <table className="px-table"><thead><tr><th>Version</th><th>Status</th><th>Date</th><th>Change note</th><th className="num">Visits recorded</th><th /></tr></thead>
              <tbody>{vers.map(v => <tr key={v.id}><td className="strong">v{v.version}</td><td><Pill s={v.status} /></td><td>{v.at}</td><td className="px-faint">{v.note}</td><td className="num">{visitsOn(v.id)}</td>
                <td>{v.status === "Draft" && <Btn sm kind="primary" disabled={!can("sop.publish")} title={can("sop.publish") ? "" : "Owner only"} onClick={() => setRes(publishVersion(v.id))}>Approve and publish</Btn>}</td></tr>)}</tbody></table>
            <div className="px-note" style={{ padding: "10px 14px" }}>Publishing supersedes the live version and creates acknowledgement tasks for relevant staff. Visits already recorded keep the version they used.</div>
          </Card>
          <Card title="Draft an operational change">
            <div className="px-row"><input className="px-input" style={{ flex: 1 }} value={note} onChange={e => setNote(e.target.value)} placeholder="Describe the administrative change, e.g. move reminder call to 48h" aria-label="Change note" /><Btn disabled={!note.trim() || !can("sop.edit")} onClick={() => { draftVersion(sop.id, note); setNote(""); }}>Create draft</Btn></div>
            {!can("sop.edit") && <div className="px-help" style={{ marginTop: 6 }}>Owner or practice manager can draft. Clinical content is written by the practice's authorised clinical leadership, outside this demo.</div>}
          </Card>
        </div>
      </div>
    </Page>
  );
}

function Adoption({ s }: { s: DemoState }) {
  const [res, setRes] = useResult();
  const vers = s.sopVersions.filter(v => v.status === "Published" && s.acks.some(a => a.sopVersionId === v.id));
  const staff = s.staff;
  return (
    <Page title="Team adoption" sub="Who has acknowledged which live version. An acknowledgement is not proof of clinical competence. Switch role preview to acknowledge as that person.">
      {res && <Banner tone={res.ok ? "ok" : "bad"}>{res.message}</Banner>}
      <Card title="Acknowledgement matrix" meta={s.acks.filter(a => a.status === "Pending").length + " pending"} tight>
        <div className="px-scroll"><table className="px-table px-matrix">
          <thead><tr><th style={{ textAlign: "left" }}>Version</th>{staff.map(x => <th key={x.id} title={x.name}>{x.initials}</th>)}</tr></thead>
          <tbody>{vers.map(v => <tr key={v.id}><td style={{ textAlign: "left" }} className="strong">{verLabel(v.id)} <span className="px-faint">{s.sops.find(x => x.id === v.sopId)?.title}</span></td>
            {staff.map(x => { const a = s.acks.find(k => k.sopVersionId === v.id && k.staffId === x.id); if (!a) return <td key={x.id} className="px-faint">·</td>;
              const mine = ROLE_STAFF[s.role] === x.id;
              return <td key={x.id}>{a.status === "Acknowledged" ? <span className="px-check on" title={a.at}>✓</span> : mine ? <Btn sm kind="primary" onClick={() => setRes(acknowledge(a.id))}>Ack</Btn> : <span className="px-pill warn" title={"Due " + a.due}>Pending</span>}</td>; })}</tr>)}</tbody>
        </table></div>
      </Card>
      <Card title="Open acknowledgement tasks" tight>
        <div className="px-list">{s.tasks.filter(t => t.status === "Open" && t.title.startsWith("Acknowledge")).map(t => <div key={t.id}><span className="px-ink" style={{ flex: 1 }}>{t.title}</span><span>{staffName(s, t.ownerId)}</span><span className="px-faint">due {t.due.slice(0, 10)}</span></div>)}</div>
      </Card>
    </Page>
  );
}

function Exceptions({ s }: { s: DemoState }) {
  const [res, setRes] = useResult();
  const co = clinicalOps(s);
  const roomIssues = s.visits.filter(v => v.date === s.nowDate && s.appointments.find(a => a.id === v.appointmentId)?.status === "Arrived" && !v.checklist.find(c => c.id === "c3")?.doneBy);
  const outdated = s.visits.filter(v => s.sopVersions.find(x => x.id === v.sopVersionId)?.status === "Superseded" && v.date === s.nowDate);
  return (
    <Page title="Exceptions" sub="Operational exceptions only: missing sign-offs, room readiness, outdated checklist versions, documentation. Clinical safety escalation stays with the clinician and is not handled by agents.">
      {res && <Banner tone={res.ok ? "ok" : "bad"}>{res.message}</Banner>}
      <Stats items={[{ l: "Missing clinician sign-off", v: co.open.length, tone: co.open.length ? "warn" : "ok" }, { l: "Room readiness to confirm", v: roomIssues.length }, { l: "Visits on a superseded version today", v: outdated.length }, { l: "Owner", v: "Assigned per item" }]} />
      {co.open.map(({ v }) => (
        <Card key={v.id} title={v.id + " · " + patientName(s, v.patientId)} meta={verLabel(v.sopVersionId) + " · " + v.date} right={<Pill s="Open" />}>
          <div className="px-note" style={{ marginBottom: 8 }}>Treating clinician: <b className="px-ink">{staffName(s, v.clinicianId)}</b>. Work task {s.tasks.find(t => t.relatedId === v.id)?.id || "—"} · raised by Ops Watchdog. Reception cannot clear this step. <button className="px-link" onClick={() => openDrawer(v.appointmentId)}>Appointment</button></div>
          <Checklist s={s} v={v} onRes={setRes} />
        </Card>
      ))}
      {!co.open.length && <Card title="Missing sign-offs"><Empty>None outstanding. Every completed visit has its clinician steps recorded.</Empty></Card>}
      <Card title="Room readiness" tight>
        <div className="px-list">{roomIssues.map(v => <div key={v.id}><span className="px-ink">{v.id}</span><span style={{ flex: 1 }}>{patientName(s, v.patientId)} arrived, room readiness not yet confirmed</span><span className="px-faint">{staffName(s, s.appointments.find(a => a.id === v.appointmentId)?.surgeryId === "SUR-1" ? "STF-MO" : "STF-RN")}</span></div>)}
          {!roomIssues.length && <Empty>No room readiness issues.</Empty>}</div>
      </Card>
    </Page>
  );
}

function Improvement({ s }: { s: DemoState }) {
  const bySop = s.sops.map(sop => {
    const vis = s.visits.filter(v => sop.versionIds.includes(v.sopVersionId));
    const items = vis.flatMap(v => v.checklist);
    const acks = s.acks.filter(a => sop.versionIds.includes(a.sopVersionId));
    return { sop, visits: vis.length, completion: items.length ? items.filter(c => c.doneBy).length / items.length : 0, adoption: acks.length ? acks.filter(a => a.status === "Acknowledged").length / acks.length : 0 };
  }).filter(x => x.visits > 0 || x.adoption > 0).sort((a, b) => b.visits - a.visits);
  return (
    <Page title="Improvement" sub="Administrative performance by SOP. Shown only where synthetic event history exists. Correlation here is not evidence of clinical efficacy.">
      <div className="px-grid px-g2">
        <Card title="Checklist completion by SOP">
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>{bySop.slice(0, 10).map(x => <HBar key={x.sop.id} label={x.sop.id + " " + x.sop.title} value={x.completion} max={1} text={(x.completion * 100).toFixed(0) + "% · " + x.visits} />)}</div>
        </Card>
        <Card title="Adoption by SOP">
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>{bySop.slice(0, 10).map(x => <HBar key={x.sop.id} label={x.sop.id + " " + x.sop.title} value={x.adoption} max={1} color="var(--ok)" text={(x.adoption * 100).toFixed(0) + "%"} />)}</div>
        </Card>
      </div>
      <Card title="Suggestion → owner review → SOP draft">
        <div className="px-list">
          <div><span style={{ flex: 1 }}>Repeat exception: clinician record finalisation outstanding after hygiene visits (SOP-003)</span><Btn sm onClick={() => go("Clinical Operations", "library")}>Review in library</Btn></div>
          <div><span style={{ flex: 1 }}>Room readiness confirmed after call-in on {typeName(s, "hyg-appt").toLowerCase()} slots. Draft v1.3 moves it earlier</span><Pill s="Draft" /></div>
        </div>
      </Card>
    </Page>
  );
}
