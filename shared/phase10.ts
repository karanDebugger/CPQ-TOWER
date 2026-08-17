export function getActiveFilterLabels(filters: Record<string, string>) {
  return Object.entries(filters)
    .filter(([, value]) => Boolean(value))
    .map(([key, value]) => `${key.replace(/([A-Z])/g, " $1")}: ${value}`);
}

export function getDrilldownContextLabel(origin: string | null | undefined) {
  return origin ? `Drill-down from ${origin}` : "Filtered synthetic quote view";
}

export function clearExceptionDrilldown(filters: Record<string, string>) {
  return { ...filters, exceptionType: "" };
}
