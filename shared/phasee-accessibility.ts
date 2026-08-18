export type NavigationAccessibility = {
  ariaLabel: string;
  ariaCurrent: "page" | undefined;
  title: string;
};

export function getNavigationAccessibility(label: string, isCurrent: boolean): NavigationAccessibility {
  return {
    ariaLabel: label,
    ariaCurrent: isCurrent ? "page" : undefined,
    title: label,
  };
}
