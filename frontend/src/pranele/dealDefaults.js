import { call } from 'frappe-ui'

// The trip details a new quote, price request or trip copies from its trip
// request, so the create dialog shows them before it is saved (the server
// copies the same ones on insert). Keyed by the record's own field names.
const FIELD_MAP = {
  'Price Request': { travel_from: 'date_from', travel_to: 'date_to' },
}

export async function withDealDetails(doctype, defaults) {
  if (!defaults?.deal) return defaults
  let details = {}
  try {
    details = await call('pranele_travel.quotes.deal_details', {
      deal: defaults.deal,
    })
  } catch {
    return defaults
  }
  const map = FIELD_MAP[doctype] || {}
  const filled = {}
  for (const [key, value] of Object.entries(details || {})) {
    if (value === null || value === undefined || value === '') continue
    filled[map[key] || key] = value
  }
  return { ...filled, ...defaults }
}
