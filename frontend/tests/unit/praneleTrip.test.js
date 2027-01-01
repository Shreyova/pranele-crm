import { saveQueue } from '@/pranele/trip/saveQueue'
import {
  copyLine,
  dateRange,
  dayCards,
  emptyLine,
  isTravelling,
  lineErrors,
  nextDay,
  optionTotals,
  optionsInUse,
  recordFor,
  toNumber,
  tripFacts,
  tripRoute,
  withLine,
  withPlan,
  followsTrip,
  quoteChanges,
  withOwnSending,
  mainClient,
  unreachable,
} from '@/pranele/trip/trip'

const statuses = {
  lead: { New: 'Open', Junk: 'Lost' },
  deal: { New: 'Open', Quoted: 'Ongoing', Won: 'Won', Lost: 'Lost' },
}

describe('unreachable', () => {
  const contacts = [
    { name: 'C2', full_name: 'Mira', mobile_no: '1', email: 'm@x.in' },
    { name: 'C1', full_name: 'Anil', is_primary: 1 },
  ]
  const client = mainClient({ deal: {}, contacts })

  it('says what is missing from the client the quote is for', () => {
    expect(client.contact).toBe('C1')
    const why = unreachable({ client: 'C1' }, client)
    expect(why.contact).toBe('C1')
    expect(why.email).toMatch(/no email/)
    expect(why.whatsapp).toMatch(/no mobile/)
    expect(
      unreachable({ client: 'C1' }, { ...client, mobile: '1' }).whatsapp,
    ).toBe('')
  })

  it('can use WhatsApp with only a phone number, as the server does', () => {
    const only = { ...contacts[1], phone_nos: [{ name: 'P1', phone: '2' }] }
    const own = mainClient({ deal: {}, contacts: [only] })
    expect(own.mobile).toBe('2')
    expect(unreachable({ client: 'C1' }, own).whatsapp).toBe('')
  })

  it('leaves it to the server for anyone else, and for a full contact', () => {
    expect(unreachable({ client: 'C9' }, client)).toBe(null)
    expect(
      unreachable({ client: 'C1' }, { ...client, mobile: '1', email: 'a' }),
    ).toBe(null)
  })
})

describe('tripRoute', () => {
  it('has one page for the three records', () => {
    expect(tripRoute('CRM Lead', 'L1').params).toEqual({
      kind: 'enquiry',
      name: 'L1',
    })
    expect(tripRoute('CRM Deal', 'D1').params.kind).toBe('request')
    expect(tripRoute('Trip', 'T1').params.kind).toBe('trip')
  })
})

describe('dateRange', () => {
  it('names the month once when it is the same', () => {
    expect(dateRange('2027-01-12', '2027-01-18')).toBe('12–18 Jan')
    expect(dateRange('2027-01-28', '2027-02-03')).toBe('28 Jan – 3 Feb')
    expect(dateRange('2026-01-12', '2027-01-18')).toBe('12 Jan – 18 Jan')
  })
  it('shows the one date there is', () => {
    expect(dateRange('2027-01-12', '')).toBe('12 Jan')
    expect(dateRange(null, null)).toBe('')
  })
})

describe('tripFacts', () => {
  const lead = { name: 'L', lead_name: 'Asha', status: 'New', budget: 5 }
  const deal = {
    name: 'D',
    first_name: 'Asha',
    last_name: 'Rao',
    status: 'Quoted',
    destination: 'Goa',
    budget: 9,
    deal_owner: 'me',
  }
  it('reads an enquiry', () => {
    expect(tripFacts({ lead }, statuses)).toMatchObject({
      title: 'Asha',
      stage: 'new',
      budget: 5,
    })
    const junk = { lead: { ...lead, status: 'Junk' } }
    expect(tripFacts(junk, statuses).stage).toBe('lost')
  })
  it('reads a trip request, also a won one without a trip', () => {
    expect(tripFacts({ lead, deal }, statuses)).toMatchObject({
      title: 'Asha Rao',
      stage: 'quote',
      owner: 'me',
    })
    const won = { deal: { ...deal, status: 'Won' } }
    expect(tripFacts(won, statuses).stage).toBe('confirmed')
  })
  it('takes the place from the trip and the budget from its request', () => {
    const trip = { name: 'T', status: 'Under way', destination: 'Kerala' }
    expect(tripFacts({ deal, trip }, statuses)).toMatchObject({
      title: 'Asha Rao',
      stage: 'travelling',
      destination: 'Kerala',
      budget: 9,
    })
    expect(recordFor({ deal, trip }, 'destination')).toBe(trip)
    expect(recordFor({ deal, trip }, 'budget')).toBe(deal)
  })
})

describe('dayCards', () => {
  const lines = [
    { name: 'a', service_date: '2027-01-13' },
    { name: 'b', service_date: null },
    { name: 'c', service_date: '2027-01-11' },
  ]
  it('numbers days from the start and ends with the whole trip', () => {
    const cards = dayCards({
      lines,
      itinerary: [{ name: 'p', day_date: '2027-01-12' }, { name: 'q' }],
      added: ['2027-01-14'],
      travel_from: '2027-01-12',
    })
    expect(cards.map(({ date, number }) => [date, number])).toEqual([
      ['2027-01-11', null],
      ['2027-01-12', 1],
      ['2027-01-13', 2],
      ['2027-01-14', 3],
      ['', 2],
      ['', null],
    ])
    expect(cards[1].plans[0].name).toBe('p')
    expect(cards.at(-1)).toMatchObject({ whole: true, lines: [lines[1]] })
  })
  it('loses no line and no plan', () => {
    const itinerary = [
      { name: 'p', day_date: '2027-01-12' },
      { name: 'q', day_date: '2027-01-12' },
    ]
    const cards = dayCards({ lines, itinerary })
    expect(cards.flatMap((card) => card.lines)).toHaveLength(3)
    expect(cards.flatMap((card) => card.plans)).toHaveLength(2)
  })
  it('has a place for the first line of an empty quote', () => {
    expect(dayCards({})).toMatchObject([{ whole: true, lines: [] }])
  })
})

describe('nextDay', () => {
  const trip = { travel_from: '2027-01-12', travel_to: '2027-01-13' }
  it('starts at the first day and stops at the last', () => {
    expect(nextDay([], trip)).toEqual({ date: '2027-01-12' })
    expect(nextDay([{ date: '2027-01-11' }], trip).date).toBe('2027-01-12')
    expect(nextDay([{ date: '2027-01-12' }], trip).date).toBe('2027-01-13')
    expect(nextDay([{ date: '2027-01-13' }], trip).error).toBe(
      'This date is after the trip ends',
    )
  })
  it('needs a date to start from', () => {
    expect(nextDay([{ date: '' }], {}).error).toBeTruthy()
  })
})

describe('quote lines', () => {
  const quote = { name: 'Q', lines: [{ name: 'a', qty: 1 }, { name: 'b' }] }
  it('adds, changes and deletes without touching the original', () => {
    expect(withLine(quote, null, { qty: 3 }).lines.at(-1)).toEqual({
      doctype: 'Quote Line',
      qty: 3,
      idx: 3,
    })
    expect(withLine(quote, 'a', { qty: 2 }).lines[0].qty).toBe(2)
    expect(withLine(quote, 'a', null).lines).toEqual([{ name: 'b', idx: 1 }])
    expect(quote.lines[0].qty).toBe(1)
  })
  it('copies the values of a line, not its identity', () => {
    const copy = copyLine({ name: 'a', idx: 4, qty: 2, sell_price: 9 })
    expect(copy).toEqual({ ...emptyLine(), qty: 2 })
  })
  it('asks for what the price needs', () => {
    const line = emptyLine()
    expect(lineErrors(line)).toEqual({})
    expect(
      lineErrors({ ...line, price_source: 'Supplier offer' }),
    ).toHaveProperty('supplier_offer')
    expect(
      lineErrors({ ...line, price_source: 'Rate contract' }),
    ).toHaveProperty('supplier')
    expect(lineErrors({ ...line, unit_cost: -1 })).toHaveProperty('unit_cost')
  })
  it('reads typed amounts', () => {
    expect(toNumber('₹1,50,000')).toBe(150000)
    expect(toNumber('-5')).toBe(-5)
    expect(toNumber('')).toBe(0)
  })
  it('marks the option the client took', () => {
    const totals = optionTotals({ budget_sell: 5, accepted_option: 'Premium' })
    expect(totals.map((option) => option.sell)).toEqual([5, 0, 0])
    expect(totals.map((option) => option.accepted)).toEqual([
      false,
      false,
      true,
    ])
  })
})

describe('day plan', () => {
  const day = (name, day_date) => ({ name, day_date })
  it('puts a new day where its date belongs', () => {
    const trip = { itinerary: [day('a', '2027-01-12'), day('c', '2027-01-14')] }
    const next = withPlan(trip, undefined, { day_date: '2027-01-13' })
    expect(next.itinerary.map(({ day_date, idx }) => [day_date, idx])).toEqual([
      ['2027-01-12', 1],
      ['2027-01-13', 2],
      ['2027-01-14', 3],
    ])
    expect(withPlan(trip, 'c', { title: 'x' }).itinerary[1].title).toBe('x')
  })
  it('knows when a change can message the client', () => {
    const trip = {
      trip_updates: 1,
      status: 'Under way',
      travel_from: '2027-01-12',
      travel_to: '2027-01-14',
    }
    expect(isTravelling(trip, '2027-01-14')).toBe(true)
    expect(isTravelling(trip, '2027-01-15')).toBe(false)
    expect(isTravelling({ ...trip, trip_updates: 0 }, '2027-01-13')).toBe(false)
    expect(isTravelling(null, '2027-01-13')).toBe(false)
  })
})

describe('a quote and its trip', () => {
  const quote = {
    status: 'Draft',
    destination: 'Munnar',
    travel_from: '2027-01-03',
    travel_to: '2027-01-06',
    adults: 1,
    children: 2,
  }
  it('finds what the quote has wrong', () => {
    expect(quoteChanges(quote, { ...quote })).toEqual({})
    expect(quoteChanges(quote, { ...quote, adults: 3, children: 0 })).toEqual({
      adults: 3,
      children: 0,
    })
    expect(quoteChanges(quote, { travel_to: '2027-01-08' })).toEqual({
      travel_to: '2027-01-08',
    })
  })
  it('leaves what the trip has empty or was not asked about', () => {
    expect(quoteChanges(quote, { destination: '', adults: 0 })).toEqual({})
    expect(quoteChanges({ ...quote, children: null }, { children: 0 })).toEqual(
      {},
    )
  })
  it('changes a draft only, and not one that went out', () => {
    expect(followsTrip(quote)).toBe(true)
    expect(followsTrip({ ...quote, sent_status: 'Failed' })).toBe(true)
    expect(followsTrip({ ...quote, sent_status: 'Queued' })).toBe(false)
    expect(followsTrip({ ...quote, status: 'Sent' })).toBe(false)
  })
})

describe('withOwnSending', () => {
  const sent = { sent_status: 'Sent', sent_on: '2027-01-02 10:00:00' }
  it('forgets what the version before was sent', () => {
    const copy = { ...sent, creation: '2027-01-03 09:00:00' }
    expect(withOwnSending(copy).sent_status).toBe('')
    const own = { ...sent, creation: '2027-01-01 09:00:00' }
    expect(withOwnSending(own)).toBe(own)
  })
})

describe('saveQueue', () => {
  const later = (done, value) =>
    new Promise((resolve, reject) =>
      setTimeout(() => {
        done.push(value)
        if (value === 'bad') reject(new Error('refused'))
        else resolve(value)
      }, 5),
    )
  it('sends only after the saves before it', async () => {
    const done = []
    const { saving, run, runIfSaved } = saveQueue()
    run(() => later(done, 'margin'))
    const sent = runIfSaved(() => later(done, 'send'))
    expect(saving.value).toBe(2)
    await sent
    expect(done).toEqual(['margin', 'send'])
    expect(saving.value).toBe(0)
  })
  it('does not send when one of them failed, until the next try', async () => {
    const done = []
    const { run, runIfSaved } = saveQueue()
    const save = run(() => later(done, 'bad'))
    const sent = runIfSaved(() => later(done, 'send'))
    await expect(save).rejects.toThrow('refused')
    await expect(sent).rejects.toThrow('not saved')
    expect(done).toEqual(['bad'])
    await runIfSaved(() => later(done, 'send'))
    expect(done).toEqual(['bad', 'send'])
  })
})

describe('optionsInUse', () => {
  const quote = (...options) => ({
    lines: options.map((option) => ({ option })),
  })
  it('lists what the lines name, in the order shown', () => {
    expect(optionsInUse(quote('Premium', 'Budget'))).toEqual([
      'Budget',
      'Premium',
    ])
  })
  it('adds Standard when some lines are in every option', () => {
    expect(optionsInUse(quote('All', 'Premium'))).toEqual([
      'Standard',
      'Premium',
    ])
    expect(optionsInUse(quote('', null))).toEqual(['Standard'])
    expect(optionsInUse({})).toEqual(['Standard'])
  })
})
