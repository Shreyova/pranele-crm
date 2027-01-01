// The records next to the one on the page, and the way back to where one came
// from. Every page of a record shows both in the same place.
import { dateRange, tripRoute } from './trip/trip'

const of = (kind, label, to) => ({ kind, label, to })
export const clientLink = (name, label) =>
  of('client', label || name, { name: 'Contact', params: { contactId: name } })
export const familyLink = (name, label) =>
  of('family', label || name, {
    name: 'Organization',
    params: { organizationId: name },
  })
export const supplierLink = (name, label) =>
  of('supplier', label || name, { name: 'Supplier', params: { name } })

/** One of the board's cards, as a link to its trip. */
export const tripLink = (card) =>
  of(
    'trip',
    [
      card.destination || card.title,
      dateRange(card.travel_from, card.travel_to),
    ]
      .filter(Boolean)
      .join(' · '),
    tripRoute(card.doctype, card.name),
  )

const counted = (kind, label, count, hash) =>
  count ? of(kind, __('{0} ({1})', [label, count]), { hash }) : null

/** What a trip is linked to. The last three are on its own tabs. */
export function tripLinks({ deal, quote, contacts }, { requests, bookings }) {
  const main = contacts.find(({ is_primary }) => is_primary) || contacts[0]
  return [
    main && clientLink(main.name, main.full_name),
    deal?.organization && familyLink(deal.organization),
    quote &&
      of(
        'quote',
        __('Quote v{0}: {1}', [quote.version || 1, __(quote.status)]),
        { hash: '#plan' },
      ),
    counted('prices', __('Price requests'), requests, '#plan'),
    counted('bookings', __('Bookings'), bookings, '#bookings'),
  ].filter(Boolean)
}

/** What a price request is linked to. */
export function requestLinks({ request, client, chosen }) {
  if (!request.deal) return []
  const trip = tripRoute('CRM Deal', request.deal)
  return [
    of('trip', client || request.deal, trip),
    of('quote', __('Quote'), { ...trip, hash: '#plan' }),
    chosen && supplierLink(chosen.supplier, chosen.supplier_name),
  ].filter(Boolean)
}

// what the back button calls the page it goes back to
const PLACES = {
  Today: 'Today',
  'All Trips': 'Trips',
  'My Trips': 'Trips',
  Departures: 'Trips',
  Leads: 'Enquiries',
  Deals: 'Trip Requests',
  Trips: 'Trips',
  Quotes: 'Quotes',
  'Trip Page': 'Trip',
  Contact: 'Client',
  Organization: 'Family / Company',
  'Price Request': 'Price request',
  Supplier: 'Supplier',
  'Booking Requests': 'Bookings to confirm',
}

/**
 * Where the back button goes: the page someone came from when it is one of ours,
 * as it was left; otherwise the list this record is in.
 */
export function backTo(cameFrom, list) {
  if (cameFrom?.name === list.route) return { ...list, history: true }
  const label = PLACES[cameFrom?.name]
  return label ? { label: __(label), history: true } : list
}
