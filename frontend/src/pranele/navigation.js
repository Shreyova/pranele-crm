import {
  boardPages,
  listRoute,
  modules,
  settingsHome,
  settingsPages,
  todayPage,
  travelPages,
  travellersPage,
} from './pages'

/**
 * The menu's modules with the items this person can open. `links` are CRM's own
 * navigation items (label, icon, route) for this screen size; an item that is
 * not among them or among the travel pages is left out, and so is an empty
 * module. `role` says which items show: { admin, manager, solo } booleans.
 */
export function menuSections(links, hasRoute, role = {}) {
  const shown = (item) =>
    !(item.team && role.solo) &&
    (!item.for || role.admin || (item.for === 'manager' && role.manager))
  const known = Object.fromEntries(links.map((link) => [link.route, link]))
  for (const page of [
    todayPage,
    ...boardPages,
    ...travelPages,
    travellersPage,
    ...settingsPages,
  ]) {
    known[page.route] ??= {
      label: page.label || page.route,
      icon: page.icon,
      route: page.route,
    }
  }
  return modules
    .map((module) => {
      const items = module.items.filter(
        (item) => known[item.route] && hasRoute(item.route) && shown(item),
      )
      const view = (item) => ({
        label: item.label || known[item.route].label,
        icon: known[item.route].icon,
        key: item.route,
        group: item.group,
        to: { name: item.route },
      })
      return {
        name: module.name,
        icon: module.icon,
        hue: module.hue,
        pinned: Boolean(module.pinned),
        home: module.home,
        opened: true,
        views: items.filter((item) => !item.under).map(view),
        // the lists that are not in the menu, each with the item to mark for it
        tucked: items
          .filter((item) => item.under)
          .map((item) => ({ ...view(item), under: item.under })),
      }
    })
    .filter((section) => section.views.length)
}

/** The section a page belongs to, from its route name; a record's is its list's. */
export function sectionFor(sections, routeName) {
  const list = listRoute(routeName)
  // a settings page stays in Settings, also when the menu leaves it out
  const home = settingsPages.some((page) => page.route === routeName)
    ? settingsHome
    : routeName
  return sections.find(
    (section) =>
      section.home === home ||
      [...section.views, ...section.tucked].some((view) => view.key === list),
  )
}

/** The menu item to mark for a list: its own, or the one it is tucked under. */
export function menuKey(section, list) {
  return section?.tucked.find((view) => view.key === list)?.under || list
}

/**
 * What the sub-rail shows for a section: its items in labelled groups, then the
 * pinned and public saved views of its lists. Empty when there is nothing to
 * choose between, so the sub-rail can stay away.
 */
export function subRailGroups(section, { pinned = [], publicViews = [] } = {}) {
  if (!section) return []
  const groups = []
  for (const view of section.views) {
    const last = groups.at(-1)
    if (last && last.label === view.group) last.items.push(view)
    else groups.push({ label: view.group, items: [view] })
  }
  const lists = new Map(
    [...section.views, ...section.tucked].map((view) => [view.key, view]),
  )
  const saved = (views) =>
    views
      .filter((view) => lists.has(view.route_name))
      .map((view) => ({
        label: view.label,
        icon: view.icon || lists.get(view.route_name).icon,
        key: String(view.name), // a number, while the address has it as text
        to: {
          name: view.route_name,
          params: { viewType: view.type || 'list' },
          query: { view: view.name },
        },
      }))
  groups.push(
    { label: 'Pinned Views', items: saved(pinned) },
    { label: 'Public Views', items: saved(publicViews) },
  )
  const filled = groups.filter((group) => group.items.length)
  const count = filled.reduce((sum, group) => sum + group.items.length, 0)
  return count > 1 ? filled : []
}
