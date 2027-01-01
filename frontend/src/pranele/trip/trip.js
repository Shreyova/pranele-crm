import { dealName, leadName } from '../names'
import { dayjs } from 'frappe-ui'
import { dealStage, tripStage } from '../board/board'

// The Trip page shows one trip whichever record it is at: an enquiry (CRM
// Lead), a trip request (CRM Deal) or a Trip. This file has the rules;
// useTrip.js asks the server.

export const KINDS = {
  enquiry: 'CRM Lead',
  request: 'CRM Deal',
  trip: 'Trip',
}

/** Where a trip's page is, from any of its three records. */
export function tripRoute(doctype, name) {
  const kind = Object.keys(KINDS).find((key) => KINDS[key] === doctype)
  return { name: 'Trip Page', params: { kind, name } }
}

/** The record's own page, with every field CRM has for it. `full` keeps it
    from opening the Trip page instead (tripPage.js). */
export function recordRoute(doctype, name) {
  const query = { full: 1 }
  if (doctype === 'CRM Lead')
    return { name: 'Lead', params: { leadId: name }, query }
  if (doctype === 'CRM Deal')
    return { name: 'Deal', params: { dealId: name }, query }
  return { name: 'Trip', params: { name }, query }
}

const DAY = 'YYYY-MM-DD'

/** "12–18 Jan", "28 Jan – 3 Feb", or one date when the other is missing. */
export function dateRange(from, to) {
  if (!from && !to) return ''
  if (!from || !to || from === to) return dayjs(from || to).format('D MMM')
  const [start, end] = [dayjs(from), dayjs(to)]
  if (start.format('YYYY-MM') === end.format('YYYY-MM')) {
    return `${start.format('D')}–${end.format('D MMM')}`
  }
  return `${start.format('D MMM')} – ${end.format('D MMM')}`
}

/** What the header and the Trip request card read, from whichever records exist. */
export function tripFacts({ lead, deal, trip, contacts }, statuses) {
  const own = trip || deal || lead
  const asked = deal || lead
  let stage = 'new'
  if (trip) stage = tripStage(trip.status)
  else if (deal) stage = dealStage(statuses.deal[deal.status])
  else if (statuses.lead[lead.status] === 'Lost') stage = 'lost'
  return {
    title:
      trip?.client_name || (deal ? dealName(deal, contacts) : leadName(lead)),
    // a won trip request has a Trip; without one it is still a confirmed trip
    stage: stage || 'confirmed',
    destination: own.destination || '',
    travel_from: own.travel_from || '',
    travel_to: own.travel_to || '',
    adults: own.adults || 0,
    children: own.children || 0,
    budget: asked?.budget || 0,
    source: asked?.source || '',
    organization: asked?.organization || '',
    owner: deal ? deal.deal_owner : lead?.lead_owner,
  }
}

/** Who the trip is for, with how to reach them. */
export function mainClient({ lead, deal, contacts }, title = '') {
  const main = contacts.find((contact) => contact.is_primary) || contacts[0]
  const own = deal || lead
  return {
    contact: main?.name,
    name: main?.full_name || title,
    // a contact's other number will do, as it does for the server
    mobile: main?.mobile_no || main?.phone_nos?.[0]?.phone || own?.mobile_no,
    email: main?.email || own?.email,
  }
}

/**
 * Why a quote or trip can't go to its client by email or on WhatsApp, for the
 * Send menu. Null when it can, or when it is for someone else than the client
 * the page knows: then the server says.
 */
export function unreachable(doc, client) {
  if (!client?.contact || doc.client !== client.contact) return null
  if (client.email && client.mobile) return null
  return {
    contact: client.contact,
    email: client.email ? '' : __('{0} has no email address', [client.name]),
    whatsapp: client.mobile
      ? ''
      : __('{0} has no mobile number', [client.name]),
  }
}

const OWN_FIELDS = [
  'destination',
  'travel_from',
  'travel_to',
  'adults',
  'children',
]
/** The record a field is saved on: a Trip has its own place, dates and people. */
export function recordFor({ lead, deal, trip }, field) {
  if (trip && OWN_FIELDS.includes(field)) return trip
  return deal || lead
}

// a quote has its own copy of these, and its prices depend on them
const QUOTE_FIELDS = OWN_FIELDS

/** A draft follows the trip. One that went out stays as the client saw it. */
export const followsTrip = (quote) =>
  quote.status === 'Draft' && !['Queued', 'Sent'].includes(quote.sent_status)

/** A new version is a copy, also of when the version before it was sent. */
export const withOwnSending = (quote) =>
  quote.sent_on && quote.sent_on < quote.creation
    ? { ...quote, sent_status: '', sent_on: null }
    : quote

/** What the quote needs to match `facts`; what the trip leaves empty is not wrong. */
export function quoteChanges(quote, facts) {
  return Object.fromEntries(
    QUOTE_FIELDS.filter((field) =>
      field === 'children' && field in facts
        ? (facts.children || 0) !== (quote.children || 0)
        : facts[field] && facts[field] !== quote[field],
    ).map((field) => [field, facts[field] || 0]),
  )
}

export const datesWrong = (from, to) => Boolean(from && to && to < from)

export const isReadOnly = (quote) =>
  ['Accepted', 'Replaced'].includes(quote.status)

/** A form's tabs with every field read only. */
export const withoutEditing = (tabs) =>
  tabs.map((tab) => ({
    ...tab,
    sections: tab.sections.map((section) => ({
      ...section,
      columns: section.columns.map((column) => ({
        ...column,
        fields: column.fields.map((field) => ({ ...field, read_only: 1 })),
      })),
    })),
  }))

export const OPTIONS = [
  { name: 'Budget', tint: 'sky' },
  { name: 'Standard', tint: 'lavender' },
  { name: 'Premium', tint: 'peach' },
]

/**
 * The options a client can choose from: those the lines name, and Standard for
 * the lines that are in all of them. The server has the same rule.
 */
export function optionsInUse(quote) {
  const used = (quote.lines || []).map(({ option }) =>
    !option || option === 'All' ? 'Standard' : option,
  )
  const named = OPTIONS.filter(({ name }) => used.includes(name))
  return named.length ? named.map(({ name }) => name) : ['Standard']
}

/** The stored totals of the three options; the server works them out on save. */
export function optionTotals(quote) {
  return OPTIONS.map(({ name, tint }) => {
    const key = name.toLowerCase()
    return {
      name,
      tint,
      cost: quote[`${key}_cost`] || 0,
      sell: quote[`${key}_sell`] || 0,
      margin: quote[`${key}_margin`] || 0,
      perPerson: quote[`${key}_per_person`] || 0,
      accepted: quote.accepted_option === name,
    }
  })
}

/**
 * The cards of Plan & price: one for each date that a line, the day plan or
 * `added` names, in order; then the plan's days without a date; then the lines
 * without one.
 */
export function dayCards({
  lines = [],
  itinerary = [],
  added = [],
  travel_from,
}) {
  const dates = [
    ...new Set(
      [
        ...lines.map((line) => line.service_date),
        ...itinerary.map((day) => day.day_date),
        ...added,
      ].filter(Boolean),
    ),
  ].sort()
  const first = travel_from || dates[0]
  const cards = dates.map((date) => {
    const number = dayjs(date).diff(dayjs(first), 'day') + 1
    return {
      key: date,
      date,
      number: number > 0 ? number : null, // a night before the trip starts
      lines: lines.filter((line) => line.service_date === date),
      // two plans for one date are rare, but neither may disappear
      plans: itinerary.filter((day) => day.day_date === date),
    }
  })
  itinerary.forEach((day, index) => {
    if (day.day_date) return
    cards.push({
      key: day.name,
      date: '',
      number: index + 1,
      lines: [],
      plans: [day],
    })
  })
  const loose = lines.filter((line) => !line.service_date)
  if (loose.length || !cards.length) {
    cards.push({
      key: 'whole',
      date: '',
      number: null,
      whole: true,
      lines: loose,
      plans: [],
    })
  }
  return cards
}

/** The date "Add day" gives, or why there is none. */
export function nextDay(cards, { travel_from, travel_to }) {
  const last = cards.findLast((card) => card.date)?.date
  if (!last && !travel_from) return { error: __('Add the travel dates first') }
  const date =
    last && (!travel_from || last >= travel_from)
      ? dayjs(last).add(1, 'day').format(DAY)
      : travel_from
  if (travel_to && date > travel_to) {
    return { error: __('This date is after the trip ends') }
  }
  return { date }
}

export const SERVICE_FIELDS = [
  'option',
  'service_type',
  'description',
  'supplier',
  'service_date',
  'price_source',
  'supplier_offer',
  'per_traveller',
  'qty_per_traveller',
  'qty',
  'unit_cost',
  'own_margin',
  'margin_percent',
]

export const emptyLine = (service_date = '') => ({
  option: 'All',
  service_type: 'Room',
  description: '',
  supplier: '',
  service_date,
  price_source: 'By hand',
  supplier_offer: '',
  per_traveller: 0,
  qty_per_traveller: 1,
  qty: 1,
  unit_cost: 0,
  own_margin: 0,
  margin_percent: 0,
})

/** A new line with another one's values, but none of its identity. */
export function copyLine(line) {
  const blank = emptyLine()
  return Object.fromEntries(
    SERVICE_FIELDS.map((field) => [field, line[field] ?? blank[field]]),
  )
}

/** What stops a line from being saved, by field. */
export function lineErrors(line) {
  const errors = {}
  if (line.price_source === 'Supplier offer' && !line.supplier_offer) {
    errors.supplier_offer = __('Choose the supplier offer')
  }
  if (line.price_source === 'Rate contract' && !line.supplier) {
    errors.supplier = __('Choose the supplier to find its contract rate')
  }
  for (const field of ['qty', 'qty_per_traveller', 'unit_cost']) {
    if (Number(line[field]) < 0) errors[field] = __('This can’t be negative')
  }
  return errors
}

/** The quote with one line added, changed or (`values` null) deleted. */
export function withLine(quote, name, values) {
  let lines = quote.lines || []
  if (!name) lines = [...lines, { doctype: 'Quote Line', ...values }]
  else if (!values) lines = lines.filter((line) => line.name !== name)
  else {
    lines = lines.map((line) =>
      line.name === name ? { ...line, ...values } : line,
    )
  }
  return {
    ...quote,
    lines: lines.map((line, index) => ({ ...line, idx: index + 1 })),
  }
}

export const PLAN_FIELDS = [
  'title',
  'places',
  'hotel',
  'transfers',
  'sightseeing',
  'meals',
  'notes',
  'photo',
]

/** The Trip with one day of its plan changed or added, days in date order. */
export function withPlan(trip, name, values) {
  const days = trip.itinerary || []
  const next = name
    ? days.map((day) => (day.name === name ? { ...day, ...values } : day))
    : [...days, { doctype: 'Itinerary Day', ...values }]
  // the sort keeps days without a date where they are, after the dated ones
  if (!name && next.every((day) => day.day_date)) {
    next.sort((a, b) => a.day_date.localeCompare(b.day_date))
  }
  return {
    ...trip,
    itinerary: next.map((day, index) => ({ ...day, idx: index + 1 })),
  }
}

/** Saving the plan of a trip under way can message the client. */
export const isTravelling = (trip, today) =>
  Boolean(
    trip?.trip_updates &&
      ['Planned', 'Under way'].includes(trip.status) &&
      trip.travel_from <= today &&
      today <= trip.travel_to,
  )

/** The number in "1,50,000" or "₹ 1500.50"; 0 when there is none. */
export const toNumber = (text) =>
  parseFloat(String(text ?? '').replace(/[^\d.-]/g, '')) || 0
