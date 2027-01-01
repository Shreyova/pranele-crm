// One colour per step of a trip, on the board, in every list and on every page:
// blue is new, violet is planning, amber waits for an answer, teal is confirmed,
// orange is travelling, green is finished, grey is closed without going ahead.
const HUES = {
  // enquiries
  New: 'blue',
  Contacted: 'violet',
  Nurture: 'violet',
  Qualified: 'violet',
  Converted: 'green',
  Unqualified: 'gray',
  Junk: 'gray',
  // trip requests
  Quoted: 'amber',
  Negotiating: 'amber',
  Won: 'teal',
  Lost: 'gray',
  // quotes
  Draft: 'gray',
  Sent: 'amber',
  Accepted: 'teal',
  Replaced: 'gray',
  // trips
  Planned: 'teal',
  'Under way': 'orange',
  Completed: 'green',
  Cancelled: 'gray',
  // price and booking requests
  'Waiting for offers': 'amber',
  Closed: 'green',
  Requested: 'amber',
  Confirmed: 'teal',
  Declined: 'pink',
  // the rest
  Open: 'amber',
  Pending: 'amber',
  Resolved: 'green',
  Active: 'green',
  Approved: 'green',
  Rejected: 'pink',
}
// A new trip request is already being planned.
const BY_DOCTYPE = { 'CRM Deal': { New: 'violet' } }
// For the stages an agency adds itself, which have a type.
const BY_TYPE = {
  Open: 'violet',
  Ongoing: 'amber',
  'On Hold': 'gray',
  Won: 'teal',
  Lost: 'gray',
}

/** The colour of a status: a --pranele-status-… name. */
export const statusHue = (status, { doctype, type } = {}) =>
  BY_DOCTYPE[doctype]?.[status] || HUES[status] || BY_TYPE[type] || 'gray'
