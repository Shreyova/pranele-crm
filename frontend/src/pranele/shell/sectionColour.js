import { listRoute, modules, settingsPages } from '../pages'

/** The colour of the menu section a page belongs to; null outside the menu. */
export function sectionHue(routeName) {
  if (settingsPages.some((page) => page.route === routeName)) {
    return modules.find((module) => module.home)?.hue
  }
  const list = listRoute(routeName)
  const module = modules.find(
    (module) =>
      module.home === routeName ||
      module.items.some((item) => item.route === list),
  )
  return module?.hue || null
}

/** Points --pranele-section at the open section's colour, for the whole page,
    so its header, menu and panels can use it. */
export function paintSection(routeName, root = document.documentElement) {
  const hue = sectionHue(routeName)
  for (const end of ['', '-soft']) {
    const name = `--pranele-section${end}`
    if (hue) root.style.setProperty(name, `var(--pranele-status-${hue}${end})`)
    else root.style.removeProperty(name)
  }
}
