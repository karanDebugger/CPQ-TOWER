import type { SyntheticConfiguration } from "./phase16-configure";

export type SyntheticQuoteState = "DRAFT" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "ORDERED";
export type SyntheticOrderState = "NOT_READY" | "READY_FOR_HANDOFF" | "HANDED_OFF";
export type JourneyEventType = "CONFIGURED" | "PRICED" | "QUOTE_CREATED" | "APPROVAL_REQUESTED" | "APPROVED" | "REJECTED" | "ORDER_HANDOFF";

export type SyntheticJourneyEvent = {
  eventId: string;
  type: JourneyEventType;
  actor: string;
  role: string;
  occurredAt: string;
  detail: string;
  syntheticOnly: true;
};

export type SyntheticQuoteJourney = {
  configuration: SyntheticConfiguration;
  configurationSignature: string;
  handoffId: string;
  quoteId: string;
  quotedPrice: number;
  quoteState: SyntheticQuoteState;
  approvalDecision: "PENDING" | "APPROVED" | "REJECTED";
  approvedBy: string | null;
  orderState: SyntheticOrderState;
  orderId: string | null;
  trace: SyntheticJourneyEvent[];
  syntheticOnly: true;
};

export function canApproveJourney(role: string, state: SyntheticQuoteState) {
  return role === "admin" && state === "PENDING_APPROVAL";
}

export function canRejectJourney(role: string, state: SyntheticQuoteState) {
  return role === "admin" && state === "PENDING_APPROVAL";
}

export function canHandoffJourney(role: string, state: SyntheticQuoteState, orderState: SyntheticOrderState) {
  return role === "admin" && state === "APPROVED" && orderState === "READY_FOR_HANDOFF";
}

export function transitionJourney(journey: SyntheticQuoteJourney, action: "REQUEST_APPROVAL" | "APPROVE" | "REJECT" | "ORDER_HANDOFF", actor: string, role: string, occurredAt = "2026-08-18T00:00:00.000Z"): SyntheticQuoteJourney {
  if (action === "REQUEST_APPROVAL" && journey.quoteState === "DRAFT") return { ...journey, quoteState: "PENDING_APPROVAL", approvalDecision: "PENDING", trace: [...journey.trace, { eventId: `JOURNEY-${journey.trace.length + 1}`, type: "APPROVAL_REQUESTED", actor, role, occurredAt, detail: "Synthetic quote submitted for approval.", syntheticOnly: true }] };
  if (action === "APPROVE" && journey.quoteState === "PENDING_APPROVAL") return { ...journey, quoteState: "APPROVED", approvalDecision: "APPROVED", approvedBy: actor, orderState: "READY_FOR_HANDOFF", trace: [...journey.trace, { eventId: `JOURNEY-${journey.trace.length + 1}`, type: "APPROVED", actor, role, occurredAt, detail: "Synthetic quote approved for order handoff.", syntheticOnly: true }] };
  if (action === "REJECT" && journey.quoteState === "PENDING_APPROVAL") return { ...journey, quoteState: "REJECTED", approvalDecision: "REJECTED", approvedBy: actor, orderState: "NOT_READY", trace: [...journey.trace, { eventId: `JOURNEY-${journey.trace.length + 1}`, type: "REJECTED", actor, role, occurredAt, detail: "Synthetic quote rejected; order handoff blocked.", syntheticOnly: true }] };
  if (action === "ORDER_HANDOFF" && journey.quoteState === "APPROVED" && journey.orderState === "READY_FOR_HANDOFF") return { ...journey, quoteState: "ORDERED", orderState: "HANDED_OFF", orderId: `SYN-ORD-${journey.quoteId.replace("SYN-Q-", "")}`, trace: [...journey.trace, { eventId: `JOURNEY-${journey.trace.length + 1}`, type: "ORDER_HANDOFF", actor, role, occurredAt, detail: "Synthetic approved quote handed off to simulated order flow.", syntheticOnly: true }] };
  throw new Error(`Invalid synthetic journey transition: ${action} from ${journey.quoteState}/${journey.orderState}.`);
}
