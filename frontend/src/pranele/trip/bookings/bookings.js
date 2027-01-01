import { dateRange } from '../trip'

export const SERVICES = ['Room', 'Taxi', 'Guide', 'Activity', 'Meal', 'Other']

/** `late` stays ticked after the supplier answers, so only an open one counts. */
export const isLate = (booking) =>
  Boolean(booking.late && booking.status === 'Requested')

export const LOOKS = {
  requested: { icon: 'lucide-circle-dashed', hue: 'amber', label: 'Requested' },
  late: { icon: 'lucide-clock-alert', hue: 'red', label: 'Late reply' },
  confirmed: {
    icon: 'lucide-circle-check',
    hue: 'teal',
    label: 'Confirmed',
  },
  declined: { icon: 'lucide-circle-x', hue: 'pink', label: 'Declined' },
}
export const lookOf = (booking) =>
  LOOKS[isLate(booking) ? 'late' : booking.status.toLowerCase()]

/** By start date, then by what is booked; without a date comes last. */
export function sortBookings(bookings) {
  const key = (booking) => booking.date_from || '9'
  return [...bookings].sort(
    (a, b) =>
      key(a).localeCompare(key(b)) ||
      (a.service_type || '').localeCompare(b.service_type || ''),
  )
}

/** Late ones first, then by when the reply is due; without a time comes last. */
export function byUrgency(bookings) {
  const key = (booking) => booking.reply_by || '9'
  return [...bookings].sort(
    (a, b) => isLate(b) - isLate(a) || key(a).localeCompare(key(b)),
  )
}

/** `show` is 'late', 'soon' (the trip starts by `inAWeek`) or '' for all. */
export function filterOpen(
  bookings,
  { search = '', show = '', owner = '' },
  { today, inAWeek },
) {
  const words = search.trim().toLowerCase()
  return bookings.filter(
    (booking) =>
      (!owner || booking.deal_owner === owner) &&
      (show !== 'late' || isLate(booking)) &&
      (show !== 'soon' ||
        (booking.travel_from >= today && booking.travel_from <= inAWeek)) &&
      `${booking.supplier_name}\n${booking.client || ''}`
        .toLowerCase()
        .includes(words),
  )
}

/** The menu's groups with how many requests wait, marked when one is late. */
export const withOpenBookings = (groups, bookings) =>
  groups.map((group) => ({
    ...group,
    items: group.items.map((item) =>
      item.key === 'Booking Requests'
        ? { ...item, count: bookings.length, alert: bookings.some(isLate) }
        : item,
    ),
  }))

/** A late request is counted as late and not also as waiting. */
export function bookingTotals(bookings) {
  const having = (status) =>
    bookings.filter((booking) => booking.status === status).length
  const late = bookings.filter(isLate).length
  return {
    total: bookings.length,
    confirmed: having('Confirmed'),
    waiting: having('Requested') - late,
    late,
    declined: having('Declined'),
  }
}

export const bookingDates = (booking) =>
  dateRange(booking.date_from, booking.date_to)

export const emptyRequest = (trip) => ({
  supplier: '',
  service_type: 'Room',
  date_from: trip.travel_from || '',
  date_to: trip.travel_to || '',
  quantity: 1,
  details: '',
})

/**
 * What the server gets. It reads an empty end date as the end of the trip, so
 * without one the request says that it is for its first day only.
 */
export const toSend = (form) => ({
  ...form,
  date_to: form.date_to || form.date_from,
})

/** What stops a request from being sent, by field. */
export function requestErrors(form) {
  const errors = {}
  if (!form.supplier) errors.supplier = __('Choose a supplier')
  if (!form.date_from) errors.date_from = __('Choose a date')
  if (form.date_from && form.date_to && form.date_to < form.date_from) {
    errors.date_to = __('This is before the start date')
  }
  return errors
}

/** Dates outside the trip can be right (a night before), so it is only said. */
export function outsideTrip(form, trip) {
  const { travel_from: first, travel_to: last } = trip
  return [form.date_from, form.date_to].some(
    (date) => date && ((first && date < first) || (last && date > last)),
  )
}

const digits = (number) => (number || '').replace(/\D/g, '')

/** A chat with the supplier that has their reply link ready to send. */
export function whatsappLink(booking, supplier) {
  // the phone number, as the server does when there is no WhatsApp number
  const number = digits(supplier?.whatsapp || supplier?.phone)
  if (!number || !booking.reply_link) return ''
  const text = __(
    'Hello, please confirm or decline our booking request ({0}, {1}) here: {2}',
    [__(booking.service_type), bookingDates(booking), booking.reply_link],
  )
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`
}

export const telLink = (phone) => {
  const number = (phone || '').replace(/[^\d+]/g, '')
  return number ? `tel:${number}` : ''
}
