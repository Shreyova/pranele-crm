import { call } from 'frappe-ui'
import { list } from '../api'
import { useCard } from '../today/useToday'
import { toCards } from './board'

// The newest of each kind; far more than anyone scrolls through.
const MOST = 500
const newest = { limit_page_length: MOST, order_by: 'modified desc' }

const SHARED = [
  'name',
  'destination',
  'travel_from',
  'travel_to',
  'adults',
  'children',
  'modified',
]
export const FIELDS = {
  'CRM Lead': [
    ...SHARED,
    'lead_name',
    'status',
    'source',
    'budget',
    'mobile_no',
    'lead_owner',
    'creation',
    'awaiting_reply_since',
  ],
  'CRM Deal': [
    ...SHARED,
    'first_name',
    'last_name',
    'lead_name',
    'organization',
    { contacts: ['full_name', 'is_primary'] },
    'status',
    'source',
    'budget',
    'mobile_no',
    'deal_owner',
  ],
  Trip: [
    ...SHARED,
    'client_name',
    'status',
    'selling_price',
    'package',
    'itinerary_status',
    'deal.source as source',
    'deal.budget as budget',
    'deal.mobile_no as mobile_no',
    'deal.deal_owner as deal_owner',
    'quote.standard_sell as quote_sell',
  ],
}

/** Each status with its type (Open, Ongoing, Won, Lost). */
export const types = async (doctype) =>
  Object.fromEntries(
    (await list(doctype, ['name', 'type'])).map(({ name, type }) => [
      name,
      type,
    ]),
  )
const namesOf = (statuses, wanted) =>
  Object.keys(statuses).filter((name) => wanted(statuses[name]))
const about = (doctype, fields, link, records, filters) =>
  records.length
    ? list(doctype, fields, {
        ...filters,
        [link]: ['in', records.map((record) => record.name)],
      })
    : []

async function loadBoard() {
  const [lead, deal] = await Promise.all([
    types('CRM Lead Status'),
    types('CRM Deal Status'),
  ])
  const lost = (type) => type === 'Lost'
  const records = (doctype, status, filters) =>
    list(
      doctype,
      FIELDS[doctype],
      { ...filters, status: ['in', status] },
      newest,
    )
  // finished work is asked for on its own, so it can't push out what is open
  const pages = await Promise.all([
    records(
      'CRM Lead',
      namesOf(lead, (type) => !lost(type)),
      { converted: 0 },
    ),
    records('CRM Lead', namesOf(lead, lost), { converted: 0 }),
    records(
      'CRM Deal',
      namesOf(deal, (type) => ['Open', 'Ongoing'].includes(type)),
    ),
    records('CRM Deal', namesOf(deal, lost)),
    records('Trip', ['Planned', 'Under way']),
    records('Trip', ['Completed']),
    records('Trip', ['Cancelled']),
  ])
  const [openLeads, lostLeads, openDeals, lostDeals, active, done, off] = pages

  const [quotes, bookings, issues] = await Promise.all([
    about(
      'Travel Quote',
      [
        'deal',
        'version',
        'standard_sell',
        'budget_sell',
        'valid_till',
        'package',
      ],
      'deal',
      openDeals,
      { status: ['!=', 'Replaced'] },
    ),
    about('Booking Request', ['trip', 'status', 'late'], 'trip', active),
    about('Trip Issue', ['trip'], 'trip', active, { status: 'Open' }),
  ])
  return {
    cards: toCards(
      {
        leads: [...openLeads, ...lostLeads],
        deals: [...openDeals, ...lostDeals],
        trips: [...active, ...done, ...off],
        quotes,
        bookings,
        issues,
      },
      { lead, deal },
    ),
    // a full page means there can be more than are shown
    more: pages.some((page) => page.length >= MOST),
  }
}

let last = null
/** The board's cards. Shows what was loaded before while it loads again. */
export function useBoard() {
  const board = useCard(async () => (last = await loadBoard()))
  board.data ??= last
  return board
}

const setFields = (doctype, name, fieldname) =>
  call('frappe.client.set_value', { doctype, name, fieldname })

/** Runs a move with the calls CRM's own pages make. `reason` is why it was lost. */
export function runMove(item, move, reason = {}) {
  if (move.action === 'convert') {
    return call('crm.fcrm.doctype.crm_lead.crm_lead.convert_to_deal', {
      lead: item.name,
      deal: {},
    })
  }
  return setFields(item.doctype, item.name, { status: move.value, ...reason })
}

// The view and filters each person last used, in Frappe's own store of list
// settings, so they follow the person to another computer.
const SETTINGS = 'pranele_board'

export async function loadSettings() {
  try {
    const saved = await call('frappe.model.utils.user_settings.get', {
      doctype: 'Trip',
    })
    return JSON.parse(saved || '{}')[SETTINGS] || {}
  } catch (error) {
    console.error('Board settings failed to load', error)
    return {}
  }
}

export function saveSettings(settings) {
  return call('frappe.model.utils.user_settings.save', {
    doctype: 'Trip',
    user_settings: JSON.stringify({ [SETTINGS]: settings }),
  }).catch((error) => console.error('Board settings were not saved', error))
}
