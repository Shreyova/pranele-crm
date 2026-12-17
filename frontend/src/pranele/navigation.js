import { menuGroups, settingsPages, travelPages } from './pages'

/**
 * The sidebar's sections in Sri's groups. `links` are CRM's own navigation
 * items (label, icon, route) for this screen size; a group item that is not
 * among them or among the travel pages is left out, and so is an empty group.
 */
export function menuSections(links, hasRoute) {
  const known = Object.fromEntries(links.map((link) => [link.route, link]))
  for (const page of [...travelPages, ...settingsPages]) {
    known[page.route] ??= {
      label: page.label || page.route,
      icon: page.icon,
      route: page.route,
    }
  }
  return menuGroups
    .map((group) => ({
      name: group.name || 'All Views',
      hideLabel: !group.name,
      opened: true,
      views: group.items
        .filter((item) => known[item.route] && hasRoute(item.route))
        .map((item) => ({
          label: item.label || known[item.route].label,
          icon: known[item.route].icon,
          key: item.route,
          to: { name: item.route },
        })),
    }))
    .filter((section) => section.views.length)
}
