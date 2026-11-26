/* Dental Practice OS: one typed, relational mock model. Every value is synthetic.
   Money is integer cents, time is integer minutes from midnight, dates are ISO (YYYY-MM-DD). */

export type ID = string;

export type RoleKey = "owner" | "associate" | "hygienist" | "manager" | "reception" | "nurse" | "accountant";

export interface Staff {
  id: ID; name: string; role: string; roleKey: RoleKey; email: string; initials: string;
  pattern: string; tint: string;
}

export interface Surgery { id: ID; name: string; note: string }

export type BlockKind = "general" | "hygiene" | "treatment";

export interface AppointmentType {
  id: ID; name: string; minutes: number; staff: ID[]; rooms: ID[]; blocks: BlockKind[];
  bufferMin: number; leadHours: number; depositCents: number; feeCents: number;
  cancelPolicy: string; review: boolean; selfBook: boolean; active: boolean; note?: string;
}

/** A rostered, schedulable stretch of chair time. Breaks and unrostered room time are not blocks. */
export interface AvailabilityBlock { id: ID; staffId: ID; surgeryId: ID; start: number; end: number; kind: BlockKind; nurseId?: ID }

export interface NonBookable { surgeryId: ID; start: number; end: number; label: string }

export interface Patient {
  id: ID; name: string; phone: string; email: string; consentSms: boolean; consentEmail: boolean; optedOut: boolean;
  lastVisit?: string; nextAppointmentId?: ID; source: string; sample: true; notesPlaceholder: string;
}

export type EnquiryStatus = "New" | "Contacted" | "Awaiting response" | "Booking requested" | "Booked" | "Closed";
export interface Enquiry {
  id: ID; name: string; patientId: ID | null; source: string; receivedAt: string; ownerId: ID;
  status: EnquiryStatus; typeId: ID; note: string; appointmentId?: ID; closedReason?: string; callbackDue?: string;
}

export type ApptStatus = "Confirmed" | "Arrived" | "In surgery" | "Ready for checkout" | "Completed" | "Cancelled" | "DNA";
export interface Appointment {
  id: ID; patientId: ID; typeId: ID; staffId: ID; surgeryId: ID; date: string; start: number; minutes: number;
  status: ApptStatus; source: "phone" | "online" | "waitlist" | "recall" | "staff"; enquiryId?: ID; visitId?: ID;
  depositPaymentId?: ID; invoiceId?: ID; cancelledAt?: string; note?: string; createdAt?: string;
}

export interface ChecklistItem {
  id: ID; label: string; ownerRole: RoleKey[]; ownerLabel: string; critical: boolean; doneBy?: ID; doneAt?: string; exception?: string;
}
export interface Visit { id: ID; appointmentId: ID; patientId: ID; date: string; clinicianId: ID; sopVersionId: ID; checklist: ChecklistItem[] }

export interface SopVersion { id: ID; sopId: ID; version: string; status: "Published" | "Draft" | "Superseded"; at: string; note: string }
export interface Sop { id: ID; title: string; category: string; ownerId: ID; versionIds: ID[]; relevantRoles: RoleKey[] }
export interface Ack { id: ID; sopVersionId: ID; staffId: ID; status: "Pending" | "Acknowledged"; at?: string; due: string }

export interface Task {
  id: ID; title: string; ownerId: ID; due: string; priority: "High" | "Medium" | "Low"; dept: string;
  status: "Open" | "Done"; relatedId: ID; page: string; section: string; next: string; source: string;
}

export type PlanStatus = "Draft" | "Presented" | "Awaiting decision" | "Accepted" | "Scheduled" | "Completed" | "Declined";
export interface TreatmentPlan { id: ID; patientId: ID; clinicianId: ID; title: string; status: PlanStatus; feeCents: number; ownerId: ID; presentedAt: string }

export interface Invoice { id: ID; patientId: ID; appointmentId: ID; date: string; lines: { label: string; cents: number }[]; totalCents: number }
export type PayMethod = "POS" | "Cash" | "Payment link" | "Finance settlement";
export interface Payment {
  id: ID; patientId: ID; date: string; time: string; amountCents: number; method: PayMethod;
  kind: "Deposit" | "Payment" | "Refund"; invoiceId?: ID; appointmentId?: ID; allocatedCents: number;
  batch: string; status: "Received" | "Allocated" | "Refunded"; note?: string;
}

export interface DailyClose {
  id: ID; date: string; cutoff: string; ownerId: ID; status: "Open" | "Reconciled";
  observed: { label: string; cents: number }[]; reconciledAt?: string;
  pending: { id: ID; label: string; cents: number; method: PayMethod; patientId: ID; recorded: boolean }[];
}

export type RecallStatus = "Due" | "Needs review" | "Contact approved" | "Contacted" | "Booked" | "Deferred" | "Opted out";
export interface Recall { id: ID; patientId: ID; due: string; setBy: ID; status: RecallStatus; typeId: ID; appointmentId?: ID; reviewNote?: string }

export interface ReviewRequest { id: ID; patientId: ID; visitDate: string; status: "Draft" | "Approved" | "Sent (simulated)" | "Responded"; channel: string }

export interface WaitlistEntry {
  id: ID; patientId: ID; typeId: ID; staffIds: ID[]; preference: string; consent: boolean;
  status: "Waiting" | "Offered" | "Accepted" | "Booked" | "Declined"; offeredSlot?: string; note?: string; appointmentId?: ID;
}

export interface Approval {
  id: ID; kind: "Communication" | "Schedule change" | "Refund" | "SOP publish" | "Ledger entry";
  title: string; detail: string; requestedBy: ID; approverRoles: RoleKey[]; status: "Pending" | "Approved" | "Rejected";
  relatedId: ID; at: string; decidedBy?: ID;
}

export type ActCat = "booking" | "financial" | "sop" | "staff" | "agent" | "integration" | "communication";
export interface ActivityEvent {
  id: ID; at: string; actor: string; actorKind: "staff" | "agent" | "system"; cat: ActCat;
  text: string; objectId: ID; page: string; section?: string;
}

export interface AgentRun { id: ID; agentId: ID; at: string; summary: string; evidence: { label: string; ref: ID; page: string; section?: string }[]; proposed: string; status: "Completed" | "Awaiting approval" | "Draft task created" }

export interface Communication {
  id: ID; patientId: ID; channel: "SMS" | "Email" | "Phone"; direction: "In" | "Out"; template: string; preview: string;
  status: "Logged" | "Draft" | "Approved" | "Sent (simulated)"; at: string; ref: ID;
}

export interface Campaign { id: ID; name: string; target: string; channel: string; status: "Draft" | "Approved" | "Sent (simulated)"; audience: number; excluded: number }

export interface DemoState {
  role: RoleKey;
  nowDate: string; nowMin: number;
  staff: Staff[]; surgeries: Surgery[]; types: AppointmentType[]; blocks: AvailabilityBlock[]; nonBookable: NonBookable[];
  patients: Patient[]; enquiries: Enquiry[]; appointments: Appointment[]; visits: Visit[];
  sops: Sop[]; sopVersions: SopVersion[]; acks: Ack[]; tasks: Task[]; plans: TreatmentPlan[];
  invoices: Invoice[]; payments: Payment[]; closes: DailyClose[]; recalls: Recall[]; reviews: ReviewRequest[];
  waitlist: WaitlistEntry[]; approvals: Approval[]; activity: ActivityEvent[]; runs: AgentRun[];
  comms: Communication[]; campaigns: Campaign[];
  targets: Record<string, number>;
  seq: number;
}
