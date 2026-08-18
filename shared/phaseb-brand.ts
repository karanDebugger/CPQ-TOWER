export const PENTAIR_NAV_SECTIONS = {
  overview: "Overview",
  operations: "CPQ Operations",
  intelligence: "Intelligence",
  scenarios: "Scenarios",
  platform: "Platform",
} as const;

export type PentairNavSection = (typeof PENTAIR_NAV_SECTIONS)[keyof typeof PENTAIR_NAV_SECTIONS];

export function isPentairNavSection(value: string): value is PentairNavSection {
  return Object.values(PENTAIR_NAV_SECTIONS).includes(value as PentairNavSection);
}
