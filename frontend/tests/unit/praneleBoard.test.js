import {
  byStage,
  departureWeeks,
  KINDS,
  filterCards,
  filterOptions,
  kindOf,
  moveFor,
  movesFrom,
  nights,
  partySize,
  sortCards,
  toCards,
} from '@/pranele/board/board'

const statuses = {
  lead: { New: 'Open', Nurture: 'Ongoing', Junk: 'Lost', Qualified: 'Won' },
  deal: { New: 'Open', Quoted: 'Ongoing', Won: 'Won', Lost: 'Lost' },
}
const none = {
  leads: [],
  deals: [],
  trips: [],
  quotes: [],
  bookings: [],
  issues: [],
}
const cardsOf = (records) => toCards({ ...none, ...records }, statuses)
const stages = (records) => cardsOf(records).map((item) => item.stage)

describe('toCards', () => {
  it('puts each record in its stage', () => {
    const named = (status, i) => ({ name: `${i}`, status })
    expect(
      stages({ leads: ['New', 'Nurture', 'Qualified', 'Junk'].map(named) }),
    ).toEqual(['new', 'new', 'new', 'lost'])
    expect(
      stages({
        trips: ['Planned', 'Under way', 'Completed', 'Cancelled'].map(named),
      }),
    ).toEqual(['confirmed', 'travelling', 'done', 'lost'])
  })

  it('leaves out a won trip request, which its trip replaces', () => {
    const named = (status, i) => ({ name: `${i}`, status })
    expect(
      stages({ deals: ['New', 'Quoted', 'Won', 'Lost'].map(named) }),
    ).toEqual(['planning', 'quote', 'lost'])
  })

  it('shows the latest quote', () => {
    const [item] = cardsOf({
      deals: [{ name: 'D', status: 'Quoted', first_name: 'A', last_name: 'B' }],
      quotes: [
        { deal: 'D', version: 1, standard_sell: 10, valid_till: '2027-01-01' },
        { deal: 'D', version: 2, budget_sell: 7, valid_till: '2027-02-01' },
      ],
    })
    expect(item).toMatchObject({
      title: 'A B',
      quote: 7,
      validTill: '2027-02-01',
    })
  })

  it('counts bookings and concerns; an answered booking is not late', () => {
    const [one, two] = cardsOf({
      trips: [
        { name: 'T1', status: 'Planned' },
        { name: 'T2', status: 'Planned' },
      ],
      bookings: [
        { trip: 'T1', status: 'Confirmed', late: 1 },
        { trip: 'T1', status: 'Requested', late: 0 },
        { trip: 'T2', status: 'Requested', late: 1 },
      ],
      issues: [{ trip: 'T1' }, { trip: 'T1' }],
    })
    expect(one.bookings).toEqual({ confirmed: 1, total: 2, late: false })
    expect(one.concerns).toBe(2)
    expect(two.bookings.late).toBe(true)
  })
})

it('nights', () => {
  expect(nights({ travel_from: '2026-12-29', travel_to: '2027-01-02' })).toBe(4)
  expect(nights({ travel_from: '2026-12-29' })).toBe(null)
})

it('byStage puts the last changed first', () => {
  const { new: column, done } = byStage([
    { stage: 'new', name: 'old', modified: '2026-12-01' },
    { stage: 'new', name: 'fresh', modified: '2026-12-31' },
  ])
  expect(column.map((item) => item.name)).toEqual(['fresh', 'old'])
  expect(done).toEqual([])
})

describe('moveFor', () => {
  const lead = { doctype: 'CRM Lead', stage: 'new' }
  const deal = (stage) => ({ doctype: 'CRM Deal', stage })
  const trip = (stage) => ({ doctype: 'Trip', stage })

  it('goes one step on, up to Confirmed', () => {
    expect(moveFor(lead, 'planning')).toEqual({ action: 'convert' })
    expect(moveFor(deal('planning'), 'quote').value).toBe('Quoted')
    expect(moveFor(deal('quote'), 'confirmed').value).toBe('Won')
    expect(moveFor(lead, 'quote')).toBe(null)
    expect(moveFor(deal('quote'), 'planning')).toBe(null)
    expect(moveFor(trip('confirmed'), 'travelling')).toBe(null)
    expect(moveFor(trip('travelling'), 'done')).toBe(null)
  })

  it('ends anything that has not ended, and asks first', () => {
    expect(moveFor(lead, 'lost')).toMatchObject({
      value: 'Unqualified',
      reason: true,
    })
    expect(moveFor(deal('quote'), 'lost')).toMatchObject({
      value: 'Lost',
      reason: true,
    })
    expect(moveFor(trip('confirmed'), 'lost')).toMatchObject({
      value: 'Cancelled',
      confirm: true,
    })
    expect(movesFrom({ doctype: 'CRM Lead', stage: 'lost' })).toEqual([])
  })
})

describe('filters', () => {
  const cards = [
    {
      title: 'Asha Rao',
      destination: 'Kerala',
      source: 'Phone',
      phone: '+91 98450-12345',
      travel_from: '2027-01-10',
      owner: 'a',
    },
    {
      title: 'Tom',
      destination: 'Goa',
      source: '',
      phone: '',
      travel_from: '',
      owner: 'b',
    },
  ]
  const found = (by) => filterCards(cards, by).map((item) => item.title)

  it('searches name, destination and mobile number', () => {
    expect(found({ search: 'rao' })).toEqual(['Asha Rao'])
    expect(found({ search: ' GOA' })).toEqual(['Tom'])
    expect(found({ search: '98450 123' })).toEqual(['Asha Rao'])
    expect(found({ search: '' })).toHaveLength(2)
  })
  it('shows one kind: enquiries, trip requests or booked trips', () => {
    const shown = (kind) =>
      filterCards(cards, { kind }).every(
        ({ doctype }) => doctype === kindOf(kind).doctype,
      )
    for (const { key } of KINDS) expect(shown(key)).toBe(true)
    expect(filterCards(cards, { kind: '' })).toHaveLength(cards.length)
  })
  it('combines the chosen filters and the owner', () => {
    expect(found({ month: '2027-01', destination: 'Kerala' })).toEqual([
      'Asha Rao',
    ])
    expect(found({ source: 'Phone', owner: 'b' })).toEqual([])
  })
  it('lists what there is, and a saved choice that no card has', () => {
    expect(filterOptions(cards, { destination: 'Ooty' })).toEqual({
      destination: ['Goa', 'Kerala', 'Ooty'],
      source: ['Phone'],
      month: ['2027-01'],
    })
  })
})

it('sortCards keeps empty values last both ways', () => {
  const cards = [{ d: '' }, { d: 'b' }, { d: 'a' }]
  const sorted = (descending) =>
    sortCards(cards, { by: 'd', descending }).map((item) => item.d)
  expect(sorted(false)).toEqual(['a', 'b', ''])
  expect(sorted(true)).toEqual(['b', 'a', ''])
  const steps = [{ stage: 'done' }, { stage: 'new' }]
  expect(sortCards(steps, { by: 'stage' })[0].stage).toBe('new')
})

it('partySize counts adults and children', () => {
  expect(partySize({ adults: 1, children: 0 })).toBe('1 adult')
  expect(partySize({ adults: 2, children: 1 })).toBe('2 adults · 1 child')
  expect(partySize({ adults: 0, children: 0 })).toBe('')
})

it('departureWeeks groups by the Monday of the week', () => {
  const trip = (travel_from, status = 'Planned') => ({ travel_from, status })
  // 31 December 2026 is a Thursday
  const weeks = departureWeeks(
    [
      trip(''),
      trip('2027-01-12'),
      trip('2027-01-03'),
      trip('2027-01-04'),
      trip('2026-12-27', 'Under way'),
      trip('2027-01-05', 'Completed'),
    ],
    '2026-12-31',
  )
  expect(weeks.map((week) => [week.kind, week.trips.length])).toEqual([
    ['earlier', 1],
    ['this', 1],
    ['next', 1],
    ['later', 1],
    ['none', 1],
  ])
  expect(weeks[3].key).toBe('2027-01-11')
})
