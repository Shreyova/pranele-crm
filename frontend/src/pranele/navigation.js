import { menuGroups, settingsPages, travelPages } from './pages'

/**
 * The sidebar's sections in Sri's groups. `links` are CRM's own navigation
 * items (label, icon, route) for this screen size; a group item that is not
 * among them or among the travel pages is left out, and so is an empty group.
 * `role` says which `for` items show: { admin, manager } booleans.
 */
export function menuSections(links, hasRoute, role = {}) {
  const shown = (item) =>
    !item.for ||
    role.admin ||
    (item.for === 'manager' && role.manager)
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
      icon: group.icon,
      opened: group.opened ?? true,
      views: group.items
        .filter(
          (item) => known[item.route] && hasRoute(item.route) && shown(item),
        )
        .map((item) => ({
          label:
            (!role.admin && item.ownLabel) ||
            item.label ||
            known[item.route].label,
          icon: known[item.route].icon,
          key: item.route,
          to: { name: item.route },
        })),
    }))
    .filter((section) => section.views.length)
}
