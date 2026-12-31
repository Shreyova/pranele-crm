import { dayjs } from 'frappe-ui'
import {
  concernsByTrip,
  followUpRows,
  isLate,
  namesToLoad,
  openEnquiries,
  quoteTotals,
  shortMoney,
  todayDates,
  todayFilters,
  tripDay,
  wonTotals,
} from '@/pranele/today/today'

const now = dayjs('2026-12-31 15:00:00')
const dates = todayDates(now)
const plain = (text) => text.replace(/\s/g, '')

describe('todayDates', () => {
  it('works across the end of a month and a year', () => {
    expect(dates).toEqual({
      today: '2026-12-31',
      endOfToday: '2026-12-31 23:59:59',
      startOfYesterday: '2026-12-30 00:00:00',
      inAWeek: '2027-01-07',
      monthStart: '2026-12-01',
      monthEnd: '2026-12-31',
    })
  })
})

describe('todayFilters', () => {
  it('leaves out converted enquiries', () => {
    expect(openEnquiries(['New'])).toEqual({
      converted: 0,
      status: ['in', ['New']],
    })
  })

  it('adds the person only when one is given', () => {
    expect(todayFilters.dueTasks(dates)).not.toHaveProperty('assigned_to')
    expect(todayFilters.dueTasks(dates, 'a@x.example').assigned_to).toBe(
      'a@x.example',
    )
    expect(todayFilters.lateBookings('a@x.example').owner).toBe('a@x.example')
    expect(todayFilters.unanswered(['New'], 'a@x.example').lead_owner).toBe(
      'a@x.example',
    )
  })

  it('lists every open enquiry without a reply, with or without an SLA', () => {
    expect(todayFilters.unanswered(['New'])).toEqual({
      converted: 0,
      status: ['in', ['New']],
      communication_status: 'Open',
    })
  })

  it('places an enquiry without a time to reply by when it came in', () => {
    const lead = (name, more) => ({ name, lead_name: name, ...more })
    const rows = followUpRows({
      tasks: [],
      bookings: [],
      leads: [
        lead('new', { creation: '2026-12-31 14:00:00' }),
        lead('due', { response_by: '2026-12-31 11:00:00' }),
        lead('old', { creation: '2026-12-28 09:00:00' }),
      ],
    })
    expect(rows.map((row) => row.name)).toEqual(['old', 'due', 'new'])
    expect(isLate(rows[0], now)).toBe(false)
  })

  it('asks for late bookings only while the supplier has not answered', () => {
    expect(todayFilters.lateBookings()).toEqual({
      late: 1,
      status: 'Requested',
    })
  })
})

describe('quoteTotals', () => {
  it('falls back to the budget price and counts what expires in a week', () => {
    const quotes = [
      { standard_sell: 100, budget_sell: 60, valid_till: '2026-12-31' },
      { standard_sell: 0, budget_sell: 50, valid_till: '2027-01-07' },
      { standard_sell: 10, valid_till: '2027-01-08' },
      { standard_sell: 10, valid_till: '2026-12-30' },
      { standard_sell: null, budget_sell: null, valid_till: null },
    ]
    expect(quoteTotals(quotes, dates)).toEqual({
      count: 5,
      value: 170,
      expiring: 2,
    })
  })
})

describe('wonTotals', () => {
  it('adds up in the currency of the site', () => {
    const deals = [
      { deal_value: 100, exchange_rate: 83 },
      { deal_value: 50, exchange_rate: 0 },
      { deal_value: null },
    ]
    expect(wonTotals(deals)).toEqual({ count: 3, value: 8350 })
  })
})

describe('tripDay', () => {
  const trip = { travel_from: '2026-12-30', travel_to: '2027-01-04' }

  it('counts the first and the last day', () => {
    expect(tripDay(trip, '2026-12-30')).toEqual({ day: 1, days: 6 })
    expect(tripDay(trip, '2027-01-04')).toEqual({ day: 6, days: 6 })
  })

  it('says nothing outside the dates or without them', () => {
    expect(tripDay(trip, '2027-01-05')).toBeNull()
    expect(tripDay({ travel_from: '2026-12-30' }, '2026-12-31')).toBeNull()
  })
})

describe('shortMoney', () => {
  it('shortens lakhs and crores, and writes out smaller rupees', () => {
    expect(plain(shortMoney(1420000))).toBe('₹14.2L')
    expect(plain(shortMoney(23000000))).toBe('₹2.3Cr')
    expect(plain(shortMoney(45500))).toBe('₹45,500')
    expect(plain(shortMoney(0))).toBe('₹0')
  })

  it('uses the short form of other currencies', () => {
    expect(plain(shortMoney(1420000, 'USD'))).toBe('$1.4M')
  })
})

describe('followUpRows', () => {
  const found = {
    tasks: [
      {
        name: 7,
        title: 'Call',
        due_date: '2026-12-31 00:00:00',
        all_day: 1,
        reference_doctype: 'CRM Lead',
        reference_docname: 'L1',
      },
    ],
    bookings: [
      {
        name: 'B1',
        supplier: 'S1',
        supplier_name: 'Lake Resort',
        trip: 'T1',
        reply_by: '2026-12-30 09:00:00',
      },
    ],
    leads: [
      { name: 'L2', lead_name: 'Rao', response_by: '2026-12-31 11:00:00' },
      { name: 'L3', lead_name: 'Das', response_by: null },
    ],
  }
  const names = {
    'CRM Lead': { L1: { title: 'Gupta', phone: '1' } },
    Trip: { T1: { title: 'Menon' } },
    'Travel Supplier': { S1: { title: 'Lake Resort', phone: '2' } },
  }
  const rows = followUpRows(found, names)

  it('puts the oldest first, and those without a time last', () => {
    expect(rows.map((row) => row.key)).toEqual([
      'booking-B1',
      'enquiry-L2',
      'task-7',
      'enquiry-L3',
    ])
  })

  it('names the client and finds the phone number', () => {
    expect(rows[0]).toMatchObject({ about: 'Menon', phone: '2' })
    expect(rows[2]).toMatchObject({ about: 'Gupta', phone: '1' })
  })

  it('still lists a record whose names could not be read', () => {
    expect(followUpRows(found)[0]).toMatchObject({ about: '', phone: '' })
  })

  it('is late once the time has passed; an all-day task once its day has', () => {
    expect(rows.map((row) => isLate(row, now))).toEqual([
      true,
      true,
      false,
      false,
    ])
  })

  it('asks for each name once', () => {
    const twice = { ...found, bookings: [...found.bookings, found.bookings[0]] }
    expect(namesToLoad(twice)).toEqual({
      'CRM Lead': ['L1'],
      Trip: ['T1'],
      'Travel Supplier': ['S1'],
    })
  })
})

describe('concernsByTrip', () => {
  it('counts per trip', () => {
    expect(
      concernsByTrip([{ trip: 'A' }, { trip: 'B' }, { trip: 'A' }]),
    ).toEqual({ A: 2, B: 1 })
  })
})
