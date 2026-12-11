import type { DashboardModuleCard, SideNavOption } from '@essi/data-access/security';

function matchesSubOption(options: readonly SideNavOption[], term: string): boolean {
  return options.some(
    (option) =>
      option.desOpcion.toLowerCase().includes(term) ||
      matchesSubOption(option.opcionesHijas, term),
  );
}

export function filterDashboardModules(
  cards: readonly DashboardModuleCard[],
  query: string,
): readonly DashboardModuleCard[] {
  const clean = query.trim().toLowerCase();
  if (clean.length === 0) {
    return cards;
  }
  return cards.filter((card) => {
    const titleMatch = card.desOpcion.toLowerCase().includes(clean);
    const routeMatch = card.route.toLowerCase().includes(clean);
    return titleMatch || routeMatch || matchesSubOption(card.subOptions, clean);
  });
}
