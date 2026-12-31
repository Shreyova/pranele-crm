import { call } from 'frappe-ui'

// Frappe's own list calls, which return only the records the signed-in person
// may see.
export const list = (doctype, fields, filters, options = {}) =>
  call('frappe.client.get_list', {
    doctype,
    fields,
    filters,
    limit_page_length: 0,
    ...options,
  })

export const count = (doctype, filters) =>
  call('frappe.client.get_count', { doctype, filters })
