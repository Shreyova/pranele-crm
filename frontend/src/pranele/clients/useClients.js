import { call } from 'frappe-ui'
import { list } from '../api'
import { toCards } from '../board/board'
import { FIELDS, types } from '../board/useBoard'
import {
  EXPIRY_DAYS,
  familiesOf,
  numberPattern,
  sameNumber,
  travellersOf,
  withTrips,
  withoutStaff,
} from './clients'

const loadContacts = (filters = {}) =>
  list(
    'Contact',
    [
      'name',
      'salutation',
      'first_name',
      'last_name',
      'mobile_no',
      'email_id',
      'company_name',
      'image',
      'consent_messages',
      'consent_id',
      'user',
    ],
    filters,
    { order_by: 'modified desc' },
  )
const loadDeals = (filters = {}) =>
  list('CRM Deal', ['name', 'travel_from', 'organization'], filters)

export async function loadClients(filters) {
  const [contacts, links, deals] = await Promise.all([
    loadContacts(filters),
    list(
      'CRM Contacts',
      ['parent', 'contact'],
      { parenttype: 'CRM Deal' },
      { parent: 'CRM Deal' },
    ),
    loadDeals(),
  ])
  return withoutStaff(withTrips(contacts, links, deals))
}

export async function loadFamilies() {
  const [organizations, contacts, deals] = await Promise.all([
    list(
      'CRM Organization',
      ['name', 'organization_name', 'website'],
      {},
      { order_by: 'modified desc' },
    ),
    loadContacts(),
    loadDeals(),
  ])
  return familiesOf(organizations, contacts, deals)
}

/** How long before an ID expires to say so. Only admins may read the setting. */
export const loadExpiryDays = () =>
  call('frappe.client.get_value', {
    doctype: 'Travel CRM Settings',
    fieldname: 'id_expiry_warning_days',
  })
    .then((found) => Number(found?.id_expiry_warning_days) || EXPIRY_DAYS)
    .catch(() => EXPIRY_DAYS)

/** Read through the clients: the server leaves ID details out of a list of rows. */
export async function loadTravellers() {
  const [contacts, days] = await Promise.all([
    list(
      'Contact',
      [
        'name',
        'salutation',
        'first_name',
        'last_name',
        {
          travellers: [
            'name',
            'traveller_name',
            'relation',
            'id_type',
            'id_number',
            'id_expiry',
          ],
        },
      ],
      [['Traveller', 'traveller_name', 'is', 'set']],
    ),
    loadExpiryDays(),
  ])
  return { days, travellers: travellersOf(contacts) }
}

const get = (doctype, name) => call('frappe.client.get', { doctype, name })
export const loadClient = (name) => get('Contact', name)
export const loadFamily = (name) => get('CRM Organization', name)
export const saveFields = (doctype, name, fieldname) =>
  call('frappe.client.set_value', { doctype, name, fieldname })

const unique = (records) => [
  ...new Map(records.map((record) => [record.name, record])).values(),
]

/** Trip requests with their trips, and enquiries, as the board's cards. */
async function cardsFor(deals, leads, trips = []) {
  const [lead, deal, own] = await Promise.all([
    types('CRM Lead Status'),
    types('CRM Deal Status'),
    deals.length
      ? list('Trip', FIELDS.Trip, {
          deal: ['in', deals.map(({ name }) => name)],
        })
      : [],
  ])
  return toCards(
    {
      leads,
      deals,
      trips: unique([...trips, ...own]),
      quotes: [],
      bookings: [],
      issues: [],
    },
    { lead, deal },
  ).sort((a, b) => b.modified.localeCompare(a.modified))
}

/**
 * A client's trips. An enquiry has no link to a client until it becomes a trip
 * request, so those are found by the client's mobile number or email.
 */
export async function loadClientTrips(contact) {
  const pattern = numberPattern(contact.mobile_no)
  const same = [
    pattern && ['mobile_no', 'like', pattern],
    contact.email_id && ['email', '=', contact.email_id],
  ].filter(Boolean)
  const [links, trips, leads] = await Promise.all([
    list(
      'CRM Contacts',
      ['parent'],
      { parenttype: 'CRM Deal', contact: contact.name },
      { parent: 'CRM Deal' },
    ),
    list('Trip', FIELDS.Trip, { client: contact.name }),
    same.length
      ? list(
          'CRM Lead',
          [...FIELDS['CRM Lead'], 'email'],
          { converted: 0 },
          { or_filters: same },
        )
      : [],
  ])
  const deals = links.length
    ? await list('CRM Deal', FIELDS['CRM Deal'], {
        name: ['in', links.map(({ parent }) => parent)],
      })
    : []
  const theirs = leads.filter(
    (lead) =>
      sameNumber(lead.mobile_no, contact.mobile_no) ||
      (contact.email_id && lead.email === contact.email_id),
  )
  return cardsFor(deals, theirs, trips)
}

export async function loadFamilyTrips(organization) {
  const [deals, leads] = await Promise.all([
    list('CRM Deal', FIELDS['CRM Deal'], { organization }),
    list('CRM Lead', FIELDS['CRM Lead'], { organization, converted: 0 }),
  ])
  return cardsFor(deals, leads)
}
