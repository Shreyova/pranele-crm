import {
  bookingDates,
  bookingTotals,
  emptyRequest,
  lookOf,
  outsideTrip,
  requestErrors,
  sortBookings,
  telLink,
  whatsappLink,
  toSend,
} from '@/pranele/trip/bookings/bookings'

const booking = (status, more) => ({
  status,
  service_type: 'Room',
  date_from: '2027-01-12',
  ...more,
})
const trip = { travel_from: '2027-01-12', travel_to: '2027-01-15' }

describe('booking requests', () => {
  it('counts each one once', () => {
    const all = [
      booking('Confirmed', { late: 1 }), // answered late: no longer late
      booking('Requested', { late: 1 }),
      booking('Requested'),
      booking('Declined'),
    ]
    expect(bookingTotals(all)).toEqual({
      total: 4,
      confirmed: 1,
      waiting: 1,
      late: 1,
      declined: 1,
    })
    expect(all.map((row) => lookOf(row).hue)).toEqual([
      'green',
      'red',
      'amber',
      'pink',
    ])
  })
  it('sorts by date, then by what is booked', () => {
    const rows = [
      booking('Requested', { name: 'none', date_from: null }),
      booking('Requested', { name: 'taxi', service_type: 'Taxi' }),
      booking('Requested', { name: 'room' }),
      booking('Requested', { name: 'early', date_from: '2027-01-11' }),
    ]
    expect(sortBookings(rows).map((row) => row.name)).toEqual([
      'early',
      'room',
      'taxi',
      'none',
    ])
  })
  it('shows one date when both are the same', () => {
    expect(bookingDates(booking('Requested', { date_to: '2027-01-12' }))).toBe(
      '12 Jan',
    )
  })
})

describe('a new request', () => {
  it('starts with the dates of the trip and needs a supplier', () => {
    const form = emptyRequest(trip)
    expect(form).toMatchObject({ date_from: '2027-01-12', quantity: 1 })
    expect(Object.keys(requestErrors(form))).toEqual(['supplier'])
    const wrong = { ...form, supplier: 'S', date_to: '2027-01-11' }
    expect(Object.keys(requestErrors(wrong))).toEqual(['date_to'])
  })
  it('says when it is outside the trip', () => {
    const form = emptyRequest(trip)
    expect(outsideTrip(form, trip)).toBe(false)
    expect(outsideTrip({ ...form, date_from: '2027-01-11' }, trip)).toBe(true)
    expect(outsideTrip(form, {})).toBe(false)
  })
})

describe('reaching the supplier', () => {
  it('makes links only from what there is', () => {
    const asked = booking('Requested', {
      reply_link: 'https://x.example/r?a=1',
    })
    expect(whatsappLink(asked, { whatsapp: '+91 98450 11111' })).toMatch(
      /^https:\/\/wa\.me\/919845011111\?text=.*a%3D1$/,
    )
    expect(whatsappLink(asked, {})).toBe('')
    expect(telLink('+91 80-000 11')).toBe('tel:+918000011')
    expect(telLink('')).toBe('')
  })
})

describe('toSend', () => {
  it('asks for one day when there is no end date', () => {
    const form = { supplier: 'a', date_from: '2027-01-05', date_to: '' }
    expect(toSend(form).date_to).toBe('2027-01-05')
    expect(toSend({ ...form, date_to: '2027-01-07' }).date_to).toBe(
      '2027-01-07',
    )
  })
})
