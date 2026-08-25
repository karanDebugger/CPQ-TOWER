export type ExplorerSort = "createdAt" | "risk" | "quotedPrice";
export type SortDirection = "asc" | "desc";

export function getMetricShortcutView(metric: "scope" | "rework" | "approval" | "conversion") {
  if (metric === "rework" || metric === "approval") return "exceptions";
  return "explorer";
}

export function toggleSort(current: ExplorerSort, requested: ExplorerSort, direction: SortDirection): { sort: ExplorerSort; direction: SortDirection } {
  return requested === current ? { sort: requested, direction: direction === "asc" ? "desc" : "asc" } : { sort: requested, direction: requested === "risk" ? "desc" : "asc" };
}

export function getExplorerPageAfterSort() {
  return 1;
}

export function getParetoExplorerFilter(category: string) {
  return { view: "explorer", exceptionType: category } as const;
}

export function getExceptionEmptyState() {
  return {
    title: "No exceptions match this view.",
    description: "Clear the exception-type filter to inspect the surfaced synthetic queue.",
  } as const;
}
