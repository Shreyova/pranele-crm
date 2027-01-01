import { chatLink } from '../suppliers/suppliers'
import { dateRange, emptyLine } from '../trip/trip'

export const STATUSES = {
  Draft: { hue: 'gray', icon: 'lucide-pencil' },
  'Waiting for offers': { hue: 'amber', icon: 'lucide-clock' },
  Closed: { hue: 'green', icon: 'lucide-circle-check' },
}

/** Each request with its client and how many suppliers and offers it has. */
export function withCounts(requests, { deals, suppliers, offers }) {
  const clients = Object.fromEntries(
    deals.map((deal) => [deal.name, clientOf(deal)]),
  )
  const count = (rows, field, name) =>
    rows.filter((row) => row[field] === name).length
  return requests.map((row) => ({
    ...row,
    client: clients[row.deal] || row.deal || '',
    suppliers: count(suppliers, 'parent', row.name),
    offers: count(offers, 'price_request', row.name),
  }))
}

export const clientOf = (deal) =>
  [deal.first_name, deal.last_name].filter(Boolean).join(' ') ||
  deal.lead_name ||
  deal.name

export function filterRequests(rows, { search = '', status = '' }) {
  const words = search.trim().toLowerCase()
  return rows.filter(
    (row) =>
      (!status || row.status === status) &&
      [row.destination, row.client, row.service_type].some((text) =>
        (text || '').toLowerCase().includes(words),
      ),
  )
}

/** "Room · Ubud · 12–15 Jan" */
export const titleOf = (request) =>
  [
    request.service_type && __(request.service_type),
    request.destination,
    dateRange(request.date_from, request.date_to),
  ]
    .filter(Boolean)
    .join(' · ')

/** "2 adults, 1 child" */
export const partyOf = ({ adults, children }) =>
  [
    adults === 1 ? __('1 adult') : __('{0} adults', [adults || 0]),
    children &&
      (children === 1 ? __('1 child') : __('{0} children', [children])),
  ]
    .filter(Boolean)
    .join(', ')

/** The quote line for an offer. Its price is for all that was asked, so one. The
 * client reads the description, so it never holds what was written to suppliers. */
export const offerLine = (request, offer) => ({
  ...emptyLine(),
  service_type: request.service_type,
  description: titleOf(request),
  price_source: 'Supplier offer',
  supplier: offer.supplier,
  supplier_offer: offer.name,
})

export const canSend = (request) =>
  request.status !== 'Closed' &&
  (request.suppliers || []).some((row) => row.status === 'Not sent')

/** The suppliers whose offer can still be typed in: each may send only one. */
export const withoutOffer = (suppliers, offers) =>
  suppliers.filter(
    (row) => !offers.some((offer) => offer.supplier === row.supplier),
  )

/** The request with one supplier added, or (`gone`) taken off. */
export function withSupplier(request, supplier, gone = false) {
  const rows = request.suppliers || []
  const next = gone
    ? rows.filter((row) => row.supplier !== supplier)
    : [...rows, { doctype: 'Price Request Supplier', supplier }]
  return {
    ...request,
    suppliers: next.map((row, index) => ({ ...row, idx: index + 1 })),
  }
}

/**
 * What is typed in a new request, as the server gets it. Without an end date it
 * is for its first day; the server would fill in the end of the trip.
 */
export const requestValues = (form) => ({
  ...form,
  deal: form.deal || null,
  date_from: form.date_from || null,
  date_to: form.date_to || form.date_from || null,
  reply_by: form.reply_by || null,
})

/**
 * The typed values the server replaced with the trip request's: it takes one
 * adult, no children and an empty place for not filled in.
 */
export function replacedValues(typed, saved) {
  return Object.fromEntries(
    ['destination', 'adults', 'children']
      .filter((field) => (typed[field] || '') !== (saved[field] || ''))
      .map((field) => [field, typed[field]]),
  )
}

/** Whether suppliers could no longer answer: their links close at `reply_by`. */
export const replyTimePassed = (reply_by, now) =>
  Boolean(reply_by) && reply_by <= now.format('YYYY-MM-DD HH:mm:ss')

/** Opens a chat with the supplier, their reply link typed in. */
export function whatsappLink(request, row, supplier) {
  const chat = chatLink(supplier?.whatsapp)
  if (!chat || !row.reply_link) return ''
  const text = __(
    'Hello, please send your price for {0} using this link: {1}',
    [titleOf(request), row.reply_link],
  )
  return `${chat}?text=${encodeURIComponent(text)}`
}
