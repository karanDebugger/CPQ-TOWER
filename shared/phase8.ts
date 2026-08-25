export const PHASE8_READINESS = {
  environment: "Synthetic-only demo environment",
  readiness: "DEMO-READY",
  productionGate: "NO-GO",
  certification: "Not production-certified",
  externalGateCount: 5,
} as const;

export function getPhase8ReadinessLabel() {
  return `${PHASE8_READINESS.readiness} / ${PHASE8_READINESS.productionGate}`;
}

export function getPhase8ReadinessDescription() {
  return `${PHASE8_READINESS.environment}. ${PHASE8_READINESS.certification}. ${PHASE8_READINESS.externalGateCount} external validation prerequisites remain gated.`;
}

export function getDashboardShortcutView(action: "root-causes" | "queue") {
  return action === "root-causes" ? "rootcause" : "exceptions";
}

export function normalizeInitialView(view: string | null) {
  if (view === "quotes") return "explorer";
  return view ?? "dashboard";
}

export function shouldPreserveDeepLink(active: string, authLoading: boolean, isVisible: boolean) {
  return authLoading && active !== "dashboard" && !isVisible;
}

export function shouldResetQuotePage(previousQuery: string, nextQuery: string) {
  return previousQuery !== nextQuery;
}

export function isQuoteRowActivationKey(key: string) {
  return key === "Enter" || key === " ";
}

export function getQuoteExplorerEmptyState() {
  return {
    title: "No synthetic quotes match these filters.",
    description: "Adjust the search or clear one or more filters to inspect the active population.",
  } as const;
}
