import { call } from 'frappe-ui'
import { list } from '../../api'
import { sortBookings } from './bookings'

/** A trip's booking requests with the contact details of their suppliers. */
export async function loadBookings(trip) {
  const bookings = await list(
    'Booking Request',
    [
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
    ],
    { trip },
  )
  const names = [...new Set(bookings.map((booking) => booking.supplier))]
  const suppliers = names.length
    ? await list('Travel Supplier', ['name', 'phone', 'whatsapp', 'email'], {
        name: ['in', names],
      })
    : []
  return {
    bookings: sortBookings(bookings),
    suppliers: Object.fromEntries(suppliers.map((row) => [row.name, row])),
  }
}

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
