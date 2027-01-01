import { parseActivityHash } from '@/utils/activityHash'
import { tripRoute } from './trip'

// The record pages that the Trip page stands in for, and where their name is.
const RECORDS = {
  Lead: { doctype: 'CRM Lead', param: 'leadId' },
  Deal: { doctype: 'CRM Deal', param: 'dealId' },
  Trip: { doctype: 'Trip', param: 'name' },
}

// Tabs of the record pages that the Trip page does not have. A link to one,
// such as a notification of a WhatsApp message, still opens the record.
const OWN_TABS = [
  'whatsapp',
  'calls',
  'tasks',
  'notes',
  'attachments',
  'events',
  'data',
]

// Tabs of the trip request that are one tab on the Trip page.
const PLAN_TABS = ['quotes', 'price-requests']

/** The Trip page to open instead of a record's own page, or null to open that. */
export function tripPageFor(to, from) {
  const record = RECORDS[to.name]
  if (!record || to.query.full) return null
  const name = to.params[record.param]
  // moving between the tabs of a record that is already open
  if (from?.name === to.name && from.params[record.param] === name) return null
  const { tab, anchor } = parseActivityHash(to.hash)
  if (OWN_TABS.includes(tab)) return null
  const route = tripRoute(record.doctype, name)
  if (PLAN_TABS.includes(tab)) return { ...route, hash: '#plan' }
  // a link to one comment or email: the timeline scrolls to it
  return anchor &&
    anchor !== 'activity' &&
    !['emails', 'comments'].includes(anchor)
    ? { ...route, hash: to.hash }
    : route
}
