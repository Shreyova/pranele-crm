// What a trip is called where it has no title of its own. Never its code while
// anything else is known.
const person = ({ first_name, last_name }) =>
  [first_name, last_name].filter(Boolean).join(' ')

/** The main one of a trip request's clients. */
export const mainClient = (contacts = []) =>
  contacts.find(({ is_primary }) => is_primary) || contacts[0]

export const dealName = (deal, contacts = deal.contacts) =>
  person(deal) ||
  mainClient(contacts)?.full_name ||
  deal.lead_name ||
  deal.organization ||
  deal.destination ||
  deal.name
export const leadName = (lead) =>
  lead.lead_name || lead.organization || lead.destination || lead.name
export const tripName = (trip) =>
  trip.client_name || trip.destination || trip.name
