import { call } from 'frappe-ui'
import { computed, shallowRef } from 'vue'
import { list } from '../../api'
import { useCard } from '../../today/useToday'
import { byUrgency, sortBookings } from './bookings'

const FIELDS = [
  'name',
  'supplier',
  'supplier_name',
  'service_type',
  'quantity',
  'date_from',
  'date_to',
  'details',
  'status',
  'confirmation_number',
  'reply_notes',
  'requested_on',
  'reply_by',
  'replied_on',
  'late',
]

/** The records of a doctype that `rows` point at, by name. */
async function linked(doctype, fields, rows, link) {
  const names = [...new Set(rows.map((row) => row[link]).filter(Boolean))]
  const found = names.length
    ? await list(doctype, ['name', ...fields], { name: ['in', names] })
    : []
  return Object.fromEntries(found.map((row) => [row.name, row]))
}
const suppliersOf = (bookings) =>
  linked(
    'Travel Supplier',
    ['phone', 'whatsapp', 'email'],
    bookings,
    'supplier',
  )

/** A trip's booking requests with the contact details of their suppliers. */
export async function loadBookings(trip) {
  const bookings = await list('Booking Request', FIELDS, { trip })
  return {
    bookings: sortBookings(bookings),
    suppliers: await suppliersOf(bookings),
  }
}

/** Every request that waits for a reply, with its trip and who has the trip. */
async function loadOpenBookings() {
  const bookings = await list(
    'Booking Request',
    [
      ...FIELDS,
      'trip',
      'trip.client_name as client',
      'trip.destination as destination',
      'trip.travel_from as travel_from',
      'trip.deal as deal',
    ],
    { status: 'Requested' },
  )
  const [suppliers, deals] = await Promise.all([
    suppliersOf(bookings),
    linked('CRM Deal', ['deal_owner'], bookings, 'deal'),
  ])
  return {
    bookings: byUrgency(
      bookings.map((booking) => ({
        ...booking,
        deal_owner: deals[booking.deal]?.deal_owner || '',
      })),
    ),
    suppliers,
  }
}

// One list for the menu, which counts it, and the page.
const card = shallowRef(null)
export const openBookings = computed(() => card.value?.data?.bookings || [])

/** The open requests: what is known at once, and then what is new. */
export function useOpenBookings() {
  if (card.value) card.value.reload()
  else card.value = useCard(loadOpenBookings)
  return card.value
}
/** For the menu: asked for once, and again only when something changed. */
export function ensureOpenBookings() {
  if (!card.value) useOpenBookings()
}
export const refreshOpenBookings = () => card.value?.reload()

/** The whole record: the reply link is made when it is opened, not stored. */
export const loadBooking = (name) =>
  call('frappe.client.get', { doctype: 'Booking Request', name })

export const loadSupplier = (name) =>
  call('frappe.client.get_value', {
    doctype: 'Travel Supplier',
    filters: name,
    fieldname: ['supplier_type', 'city'],
  })

export const requestBooking = (trip, form) =>
  call('pranele_travel.bookings.request_booking', { trip, ...form })

export const sendBooking = (name) =>
  call('pranele_travel.bookings.send_booking_request', {
    booking_request: name,
  })
