import {
  boardPages,
  routeLabel,
  settingsPages,
  todayPage,
  travellersPage,
} from '../pages'

export const BRAND = 'Pranele'
const ENDING = ` · ${BRAND}`

/** What the browser tab says: the page, then the product. */
export function withBrand(title) {
  const name = (title || '').trim()
  if (!name || name === BRAND) return BRAND
  return name.endsWith(ENDING) ? name : name + ENDING
}

/** The page's own name in a tab title. */
export function withoutBrand(title) {
  const name = (title || '').trim()
  if (name === BRAND) return ''
  return name.endsWith(ENDING) ? name.slice(0, -ENDING.length) : name
}

/** The name of a page that sets no title of its own. */
export function pageName(routeName) {
  const page = [
    ...boardPages,
    ...settingsPages,
    todayPage,
    travellersPage,
  ].find(({ route }) => route === routeName)
  return page?.label || routeLabel(routeName)
}

/** Names the tab after the page that opened. A page with a title of its own
    sets it after this, when its record has loaded. */
export function nameTab(to, from) {
  if (!to.name || to.name === from?.name) return
  document.title = withBrand(__(pageName(to.name)))
}

/** Adds the product's name to every title that a page sets. */
export function brandTabTitle(doc = document) {
  const title = doc.querySelector('title')
  if (!title) return
  new MutationObserver(() => {
    const branded = withBrand(doc.title)
    if (doc.title !== branded) doc.title = branded
  }).observe(title, { childList: true, characterData: true, subtree: true })
}
