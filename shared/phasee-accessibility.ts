export type NavigationAccessibility = {
  "aria-label": string;
  "aria-current": "page" | undefined;
  title: string;
};

export function getNavigationAccessibility(label: string, isCurrent: boolean): NavigationAccessibility {
  return {
    "aria-label": label,
    "aria-current": isCurrent ? "page" : undefined,
    title: label,
  };
}
