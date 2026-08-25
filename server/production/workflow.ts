export const EXCEPTION_STATES = ["OPEN", "TRIAGED", "ASSIGNED", "IN_REVIEW", "ACTION_REQUIRED", "RESOLVED", "CLOSED"] as const;
export type ExceptionState = typeof EXCEPTION_STATES[number];

const TRANSITIONS: Record<ExceptionState, readonly ExceptionState[]> = {
  OPEN: ["TRIAGED"],
  TRIAGED: ["ASSIGNED", "IN_REVIEW"],
  ASSIGNED: ["IN_REVIEW", "ACTION_REQUIRED"],
  IN_REVIEW: ["ACTION_REQUIRED", "RESOLVED"],
  ACTION_REQUIRED: ["IN_REVIEW", "RESOLVED"],
  RESOLVED: ["CLOSED", "IN_REVIEW"],
  CLOSED: [],
};

export type ExceptionTransition = { exceptionId: string; from: ExceptionState; to: ExceptionState; actorId: string; reason: string; occurredAt: string; correlationId: string };
export function canTransition(from: ExceptionState, to: ExceptionState) { return TRANSITIONS[from].includes(to); }
export function transitionException(input: Omit<ExceptionTransition, "occurredAt">): ExceptionTransition {
  if (!canTransition(input.from, input.to)) throw new Error(`Invalid exception transition ${input.from} → ${input.to}`);
  if (!input.actorId || !input.reason || !input.correlationId) throw new Error("Exception transitions require actor, reason, and correlation ID.");
  return Object.freeze({ ...input, occurredAt: new Date().toISOString() });
}
export function auditEventForTransition(transition: ExceptionTransition) { return Object.freeze({ eventType: "EXCEPTION_STATE_CHANGED", entityType: "exception", entityId: transition.exceptionId, actorId: transition.actorId, action: `${transition.from}_TO_${transition.to}`, previousState: transition.from, newState: transition.to, reason: transition.reason, correlationId: transition.correlationId, occurredAt: transition.occurredAt }); }
