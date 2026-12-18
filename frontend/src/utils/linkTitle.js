import { call } from 'frappe-ui'
import { reactive } from 'vue'

// A link to a doctype that shows its title in links (show_title_field_in_link, such as a
// supplier named by a random hash) is shown by that title, as the desk does, not by its ID.
// Titles are fetched once per record and kept for the session.
const titles = reactive({})
const pending = new Set()

export function hasLinkTitle(doctype) {
  return (
    Boolean(doctype) && (window.link_title_doctypes || []).includes(doctype)
  )
}

// The record's title, or its ID until the title arrives (and for other doctypes).
// Reactive: a component that shows it updates when the title comes in.
export function linkTitle(doctype, name) {
  if (!name || !hasLinkTitle(doctype)) return name
  const key = `${doctype}::${name}`
  if (key in titles) return titles[key]
  if (!pending.has(key)) {
    pending.add(key)
    call('frappe.desk.search.get_link_title', { doctype, docname: name })
      .then((title) => (titles[key] = title || name))
      .catch(() => (titles[key] = name))
      .finally(() => pending.delete(key))
  }
  return name
}

// Keep a title the link search already returned, so it is not fetched again.
export function setLinkTitle(doctype, name, title) {
  if (name && title && hasLinkTitle(doctype))
    titles[`${doctype}::${name}`] = title
}
