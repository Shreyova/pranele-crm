import { dayjs } from 'frappe-ui'
import { dealName, leadName, tripName } from '../names'

// One trip is an enquiry (CRM Lead), then a trip request (CRM Deal), then a
// Trip. This file turns the three into the same cards and says where each one
// goes; useBoard.js asks the server.

export const STAGES = [
  { key: 'new', label: 'New enquiry', hue: 'blue', icon: 'lucide-circle-dot' },
  {
    key: 'planning',
    label: 'Planning',
    hue: 'violet',
    icon: 'lucide-circle-ellipsis',
  },
  { key: 'quote', label: 'Quote sent', hue: 'amber', icon: 'lucide-send' },
  {
    key: 'confirmed',
    label: 'Confirmed',
    hue: 'teal',
    icon: 'lucide-circle-check',
  },
  {
    key: 'travelling',
    label: 'Travelling',
    hue: 'orange',
    icon: 'lucide-plane',
  },
  { key: 'done', label: 'Done', hue: 'green', icon: 'lucide-flag' },
  {
    key: 'lost',
    label: 'Did not go ahead',
    hue: 'gray',
    icon: 'lucide-circle-x',
  },
]
export const stageOf = (key) => STAGES.find((stage) => stage.key === key)

/** What a trip is so far. `list` is the page with every column and bulk action. */
export const KINDS = [
  {
    key: 'enquiry',
    doctype: 'CRM Lead',
    label: 'Enquiries',
    list: 'Leads',
    stages: ['new', 'lost'],
  },
  {
    key: 'request',
    doctype: 'CRM Deal',
    label: 'Trip Requests',
    list: 'Deals',
    stages: ['planning', 'quote', 'lost'],
  },
  {
    key: 'trip',
    doctype: 'Trip',
    label: 'Booked trips',
    list: 'Trips',
    stages: ['confirmed', 'travelling', 'done', 'lost'],
  },
]
export const kindOf = (key) => KINDS.find((kind) => kind.key === key)

const TRIP_STAGES = {
  Planned: 'confirmed',
  'Under way': 'travelling',
  Completed: 'done',
  Cancelled: 'lost',
}
const DEAL_STAGES = { Open: 'planning', Ongoing: 'quote', Lost: 'lost' }
export const tripStage = (status) => TRIP_STAGES[status]
/** From the status's type; a won trip request has none, its Trip does. */
export const dealStage = (type) => DEAL_STAGES[type]

/** The nights between two dates, or null when one is missing. */
export function nights({ travel_from, travel_to }) {
  if (!travel_from || !travel_to) return null
  return Math.max(dayjs(travel_to).diff(dayjs(travel_from), 'day'), 0)
}

const card = (doctype, doc, stage, title, more) => ({
  key: `${doctype}/${doc.name}`,
  doctype,
  name: doc.name,
  stage,
  title: title || doc.name,
  destination: doc.destination || '',
  travel_from: doc.travel_from || '',
  travel_to: doc.travel_to || '',
  nights: nights(doc),
  adults: doc.adults || 0,
  children: doc.children || 0,
  source: doc.source || '',
  owner: '',
  phone: doc.mobile_no || '',
  budget: doc.budget || 0,
  quote: 0,
  modified: doc.modified,
  ...more,
})

/**
 * Every record as a card. `statuses` maps a status to its type (Open, Ongoing,
 * Won, Lost) for enquiries and trip requests. A won trip request is left out:
 * its Trip has taken its place.
 */
export function toCards(
  { leads, deals, trips, quotes, bookings, issues },
  statuses,
) {
  const latest = {}
  for (const quote of quotes) {
    const known = latest[quote.deal]
    if (!known || quote.version > known.version) latest[quote.deal] = quote
  }
  const booked = {}
  for (const { trip, status, late } of bookings) {
    const of = (booked[trip] ??= { confirmed: 0, total: 0, late: false })
    of.total++
    if (status === 'Confirmed') of.confirmed++
    // `late` stays ticked after the supplier answers
    if (late && status === 'Requested') of.late = true
  }
  const concerns = {}
  for (const { trip } of issues) concerns[trip] = (concerns[trip] || 0) + 1

  return [
    ...leads.map((lead) =>
      card(
        'CRM Lead',
        lead,
        statuses.lead[lead.status] === 'Lost' ? 'lost' : 'new',
        leadName(lead),
        {
          owner: lead.lead_owner,
          created: lead.creation,
          waiting: Boolean(lead.awaiting_reply_since),
        },
      ),
    ),
    ...deals
      .filter((deal) => DEAL_STAGES[statuses.deal[deal.status]])
      .map((deal) => {
        const quote = latest[deal.name]
        return card(
          'CRM Deal',
          deal,
          DEAL_STAGES[statuses.deal[deal.status]],
          dealName(deal),
          {
            owner: deal.deal_owner,
            quote: quote?.standard_sell || quote?.budget_sell || 0,
            validTill: quote?.valid_till || '',
            package: Boolean(quote?.package),
          },
        )
      }),
    ...trips.map((trip) =>
      card('Trip', trip, TRIP_STAGES[trip.status], tripName(trip), {
        owner: trip.deal_owner,
        quote: trip.quote_sell || 0,
        price: trip.selling_price || 0,
        package: Boolean(trip.package),
        bookings: booked[trip.name] || { confirmed: 0, total: 0, late: false },
        concerns: concerns[trip.name] || 0,
        itinerary: trip.itinerary_status || '',
        status: trip.status,
      }),
    ),
  ]
}

/** The cards of each stage, the last changed first. */
export function byStage(cards) {
  const columns = Object.fromEntries(STAGES.map(({ key }) => [key, []]))
  for (const item of cards) columns[item.stage]?.push(item)
  for (const column of Object.values(columns)) {
    column.sort((a, b) => b.modified.localeCompare(a.modified))
  }
  return columns
}

const DOWN = {
  'CRM Lead': { action: 'status', value: 'Unqualified', reason: true },
  'CRM Deal': { action: 'status', value: 'Lost', reason: true },
  Trip: { action: 'status', value: 'Cancelled', confirm: true },
}

/** What moving a card to a stage does, or null when it is not a move to make here. */
export function moveFor(item, to) {
  if (item.stage === to || item.stage === 'lost') return null
  if (to === 'lost') return DOWN[item.doctype]
  if (item.stage === 'new' && to === 'planning') return { action: 'convert' }
  if (item.stage === 'planning' && to === 'quote') {
    return { action: 'status', value: 'Quoted' }
  }
  if (item.stage === 'quote' && to === 'confirmed') {
    return { action: 'status', value: 'Won' }
  }
  return null
}

export const movesFrom = (item) =>
  STAGES.filter((stage) => moveFor(item, stage.key))

const digits = (text) => text.replace(/\D/g, '')
const month = (date) => date.slice(0, 7)

/** The cards that match the search, the chosen filters and, if given, the owner. */
export function filterCards(cards, { search = '', owner, ...chosen }) {
  const text = search.trim().toLowerCase()
  const number = digits(text)
  return cards.filter(
    (item) =>
      (!owner || item.owner === owner) &&
      (!chosen.stage || item.stage === chosen.stage) &&
      (!chosen.kind || item.doctype === kindOf(chosen.kind)?.doctype) &&
      (!chosen.destination || item.destination === chosen.destination) &&
      (!chosen.source || item.source === chosen.source) &&
      (!chosen.month || month(item.travel_from) === chosen.month) &&
      (!text ||
        item.title.toLowerCase().includes(text) ||
        item.destination.toLowerCase().includes(text) ||
        (number.length > 2 && digits(item.phone).includes(number))),
  )
}

/** What there is to choose from. A saved choice stays listed when no card has it. */
export function filterOptions(cards, chosen = {}) {
  const values = (value, now) =>
    [...new Set([...cards.map(value), now])].filter(Boolean).sort()
  return {
    destination: values((item) => item.destination, chosen.destination),
    source: values((item) => item.source, chosen.source),
    month: values((item) => month(item.travel_from), chosen.month),
  }
}

const SORT_VALUES = {
  stage: (item) => STAGES.findIndex((stage) => stage.key === item.stage),
}

/** Sorted copies; empty values come last whichever way it is sorted. */
export function sortCards(
  cards,
  { by, descending },
  valueOf = SORT_VALUES[by],
) {
  const value = valueOf || ((item) => item[by])
  const empty = (v) => v === '' || v == null
  return [...cards].sort((a, b) => {
    const [x, y] = [value(a), value(b)]
    if (empty(x) || empty(y)) return Number(empty(x)) - Number(empty(y))
    const order = typeof x === 'number' ? x - y : String(x).localeCompare(y)
    return descending ? -order : order
  })
}

/** The Monday of a date's week. */
function weekOf(date) {
  const day = dayjs(date)
  return day.subtract((day.day() + 6) % 7, 'day').format('YYYY-MM-DD')
}

/** "2 adults · 1 child" */
export function partySize({ adults, children }) {
  return [
    adults && (adults === 1 ? __('1 adult') : __('{0} adults', [adults])),
    children &&
      (children === 1 ? __('1 child') : __('{0} children', [children])),
  ]
    .filter(Boolean)
    .join(' · ')
}

/**
 * The trips that are planned or under way, by the week they leave: earlier
 * ones, this week, next week, the weeks after, then those without a date.
 */
export function departureWeeks(cards, today) {
  const thisWeek = weekOf(today)
  const nextWeek = dayjs(thisWeek).add(7, 'day').format('YYYY-MM-DD')
  const weeks = new Map()
  const leaving = cards.filter((item) =>
    ['Planned', 'Under way'].includes(item.status),
  )
  for (const item of sortCards(leaving, { by: 'travel_from' })) {
    let week = item.travel_from && weekOf(item.travel_from)
    if (week && week < thisWeek) week = 'earlier'
    if (!weeks.has(week)) weeks.set(week, [])
    weeks.get(week).push(item)
  }
  return [...weeks].map(([week, trips]) => ({
    key: week || 'none',
    kind:
      {
        '': 'none',
        earlier: 'earlier',
        [thisWeek]: 'this',
        [nextWeek]: 'next',
      }[week] || 'later',
    trips,
  }))
}
