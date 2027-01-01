import { dayjs } from 'frappe-ui'
import { looksLikeEmail, looksLikeNumber } from '../enquiry/enquiry'

export const RELATIONS = [
  'Self',
  'Spouse',
  'Child',
  'Parent',
  'Friend',
  'Other',
]
export const ID_TYPES = [
  'Passport',
  'Aadhaar',
  'Driving licence',
  'Voter ID',
  'Other',
]
/** The server's own number for when the setting is empty or may not be read. */
export const EXPIRY_DAYS = 90

const digits = (text) => (text || '').replace(/\D/g, '')
const has = (text, words) => (text || '').toLowerCase().includes(words)

export const nameOf = (contact) =>
  [contact.salutation, contact.first_name, contact.last_name]
    .filter(Boolean)
    .join(' ') || contact.name

/**
 * Frappe makes a contact for every login, so staff are among the contacts. One
 * with a login is a client only when there is a trip for them.
 */
export const withoutStaff = (clients) =>
  clients.filter(({ user, trips }) => !user || trips)

/** Each client with how many trip requests they have and when they last travel. */
export function withTrips(contacts, links, deals) {
  const from = Object.fromEntries(
    deals.map((deal) => [deal.name, deal.travel_from || '']),
  )
  const own = {}
  for (const { contact, parent } of links) {
    // the link of a trip request this person can't open is not theirs to count
    if (parent in from) (own[contact] ??= new Set()).add(parent)
  }
  return contacts.map((contact) => {
    const trips = [...(own[contact.name] || [])]
    return {
      ...contact,
      title: nameOf(contact),
      trips: trips.length,
      lastTrip:
        trips
          .map((name) => from[name])
          .sort()
          .at(-1) || '',
    }
  })
}

export function searchClients(rows, search) {
  const words = search.trim().toLowerCase()
  const number = /^[+\d\s\-()]+$/.test(words) ? digits(words) : ''
  return rows.filter(
    (row) =>
      has(row.title, words) ||
      has(row.email_id, words) ||
      Boolean(number && digits(row.mobile_no).includes(number)),
  )
}

export const familiesOf = (organizations, contacts, deals) =>
  organizations.map((row) => ({
    ...row,
    clients: contacts.filter((contact) => contact.company_name === row.name)
      .length,
    trips: deals.filter((deal) => deal.organization === row.name).length,
  }))

/**
 * Every client's travellers in one list. The server lists a client once for
 * each traveller, and puts the travellers in only one of those copies.
 */
export function travellersOf(contacts) {
  const rows = contacts.flatMap((contact) =>
    (contact.travellers || []).map((row) => ({
      ...row,
      parent: contact.name,
      client: nameOf(contact),
    })),
  )
  return [...new Map(rows.map((row) => [row.name, row])).values()].sort(
    (a, b) => a.traveller_name.localeCompare(b.traveller_name),
  )
}

/** 'expired', 'soon' (within the warning days, today included) or ''. */
export function expiryOf(date, today, days = EXPIRY_DAYS) {
  if (!date) return ''
  if (date < today) return 'expired'
  const until = dayjs(today).add(days, 'day').format('YYYY-MM-DD')
  return date <= until ? 'soon' : ''
}

export function ageOn(birth, today) {
  if (!birth || birth > today) return null
  return dayjs(today).diff(dayjs(birth), 'year')
}

/**
 * Finds a number however it was typed: "+91 98450 22222" and "9845022222" have
 * their last digits in the same order, with anything between them.
 */
export function numberPattern(phone) {
  const last = digits(phone).slice(-10)
  return last.length < 7 ? '' : `%${[...last].join('%')}`
}
export function sameNumber(a, b) {
  const [x, y] = [digits(a).slice(-10), digits(b).slice(-10)]
  return x.length >= 7 && x === y
}

export const TRAVELLER_FIELDS = [
  'traveller_name',
  'relation',
  'date_of_birth',
  'id_type',
  'id_number',
  'id_expiry',
  'id_photo',
]
export const travellerForm = (row) =>
  Object.fromEntries(
    TRAVELLER_FIELDS.map((field) => [field, row?.[field] || '']),
  )

/** The whole table with one row added, changed or (values null) taken out. */
export function withTraveller(rows, name, values) {
  if (!name) return [...rows, values]
  return rows.flatMap((row) => {
    if (row.name !== name) return [row]
    return values ? [{ ...row, ...values }] : []
  })
}

export const isImage = (url) => /\.(png|jpe?g|gif|webp)$/i.test(url || '')

/** What the edit form holds: the basics, and the numbers and emails as rows. */
export const contactForm = (contact) => ({
  salutation: contact.salutation || '',
  first_name: contact.first_name || '',
  last_name: contact.last_name || '',
  company_name: contact.company_name || '',
  phones: (contact.phone_nos || []).map((row) => ({
    name: row.name,
    value: row.phone,
    primary: Boolean(row.is_primary_mobile_no),
  })),
  emails: (contact.email_ids || []).map((row) => ({
    name: row.name,
    value: row.email_id,
    primary: Boolean(row.is_primary),
  })),
})

/** The values to save. Rows left empty are dropped; one of the rest is primary. */
export function contactValues(form, contact) {
  const filled = (rows) => {
    const kept = rows.filter((row) => row.value.trim())
    const main = kept.find((row) => row.primary) || kept[0]
    return kept.map((row) => ({ ...row, primary: Number(row === main) }))
  }
  const known = (table, name) =>
    (contact[table] || []).find((row) => row.name === name) || {}
  return {
    salutation: form.salutation,
    first_name: form.first_name.trim(),
    last_name: form.last_name.trim(),
    company_name: form.company_name.trim(),
    phone_nos: filled(form.phones).map(({ name, value, primary }) => ({
      ...known('phone_nos', name),
      phone: value.trim(),
      is_primary_mobile_no: primary,
    })),
    email_ids: filled(form.emails).map(({ name, value, primary }) => ({
      ...known('email_ids', name),
      email_id: value.trim(),
      is_primary: primary,
    })),
  }
}

export const phoneWarning = (value) =>
  value.trim() && !looksLikeNumber(value.trim()) ? __('Check the number') : ''
export const emailWarning = (value) =>
  value.trim() && !looksLikeEmail(value) ? __('Check the email') : ''

/** What a new enquiry already knows when it starts from a client. */
export const enquiryFor = (contact) => ({
  first_name: contact.first_name || '',
  last_name: contact.last_name || '',
  mobile_no: contact.mobile_no || '',
  email: contact.email_id || '',
  organization: contact.company_name || '',
})
