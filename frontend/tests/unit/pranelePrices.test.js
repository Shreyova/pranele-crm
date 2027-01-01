import { dayjs } from 'frappe-ui'
import {
  canSend,
  filterRequests,
  offerLine,
  partyOf,
  replacedValues,
  replyTimePassed,
  requestValues,
  titleOf,
  whatsappLink,
  withCounts,
  withSupplier,
  withoutOffer,
} from '@/pranele/prices/prices'

const request = {
  name: 'PRQ-1',
  deal: 'D1',
  service_type: 'Room',
  destination: 'Ubud',
  date_from: '2027-01-12',
  date_to: '2027-01-15',
  status: 'Draft',
  suppliers: [
    { supplier: 'a', status: 'Not sent' },
    { supplier: 'b', status: 'Not sent' },
  ],
}

describe('the list of price requests', () => {
  const rows = withCounts(
    [request, { name: 'PRQ-2', status: 'Closed', service_type: 'Child' }],
    {
      deals: [{ name: 'D1', first_name: 'Asha', last_name: 'Rao' }],
      suppliers: [{ parent: 'PRQ-1' }, { parent: 'PRQ-1' }],
      offers: [{ price_request: 'PRQ-1' }],
    },
  )
  it('names the client and counts suppliers and offers', () => {
    expect(rows[0]).toMatchObject({
      client: 'Asha Rao',
      suppliers: 2,
      offers: 1,
    })
    expect(rows[1]).toMatchObject({ client: '', suppliers: 0, offers: 0 })
  })
  it('filters by status and by what is typed', () => {
    const found = (filters) => filterRequests(rows, filters).map((r) => r.name)
    expect(found({})).toEqual(['PRQ-1', 'PRQ-2'])
    expect(found({ status: 'Closed' })).toEqual(['PRQ-2'])
    expect(found({ search: 'asha' })).toEqual(['PRQ-1'])
    expect(found({ search: 'ubud', status: 'Closed' })).toEqual([])
  })
})

describe('one price request', () => {
  it('is named by service, place and dates', () => {
    expect(titleOf(request)).toBe('Room · Ubud · 12–15 Jan')
    expect(partyOf({ adults: 1 })).toBe('1 adult')
    expect(partyOf({ adults: 2, children: 1 })).toBe('2 adults, 1 child')
  })
  it('can be sent while someone was not asked yet', () => {
    expect(canSend(request)).toBe(true)
    expect(canSend({ ...request, status: 'Closed' })).toBe(false)
    expect(canSend({ ...request, suppliers: [{ status: 'Sent' }] })).toBe(false)
  })
  it('takes an offer by phone only from who has none', () => {
    expect(
      withoutOffer(request.suppliers, [{ supplier: 'a' }]).map(
        (row) => row.supplier,
      ),
    ).toEqual(['b'])
  })
  it('adds and removes a supplier', () => {
    const more = withSupplier(request, 'c')
    expect(more.suppliers.map((row) => row.supplier)).toEqual(['a', 'b', 'c'])
    expect(withSupplier(more, 'a', true).suppliers).toMatchObject([
      { supplier: 'b', idx: 1 },
      { supplier: 'c', idx: 2 },
    ])
  })
  it('puts the reply link in a chat, when there is a number', () => {
    const row = { reply_link: 'https://x.example/o?token=1' }
    const link = whatsappLink(request, row, { whatsapp: '+91 98450 11111' })
    expect(link).toContain('https://wa.me/919845011111?text=')
    expect(decodeURIComponent(link)).toContain(row.reply_link)
    expect(whatsappLink(request, row, { phone: '98450' })).toBe('')
    expect(whatsappLink(request, {}, { whatsapp: '98450' })).toBe('')
  })
})

describe('a new price request', () => {
  it('is for its first day without an end date', () => {
    const form = { deal: '', date_from: '2027-03-10', date_to: '', adults: 1 }
    expect(requestValues(form)).toEqual({
      deal: null,
      date_from: '2027-03-10',
      date_to: '2027-03-10',
      reply_by: null,
      adults: 1,
    })
    expect(requestValues({ ...form, date_to: '2027-03-12' }).date_to).toBe(
      '2027-03-12',
    )
  })
  it('keeps what was typed over what the server filled in', () => {
    const typed = { destination: '', adults: 1, children: 0, details: 'x' }
    expect(
      replacedValues(typed, { destination: 'Goa', adults: 3, children: 2 }),
    ).toEqual({ destination: '', adults: 1, children: 0 })
    expect(
      replacedValues(typed, { destination: null, adults: 1, children: 0 }),
    ).toEqual({})
  })
  it('can’t be answered once the time to reply by has passed', () => {
    const now = dayjs('2027-01-05 10:00:00')
    expect(replyTimePassed('2027-01-05 09:59:00', now)).toBe(true)
    expect(replyTimePassed('2027-01-05 10:01:00', now)).toBe(false)
    expect(replyTimePassed('', now)).toBe(false)
  })
  it('makes a quote line from an offer', () => {
    const offer = { name: 'OFF-1', supplier: 'S1', price: 21000 }
    expect(
      offerLine({ ...request, details: ' Two rooms\nwith breakfast' }, offer),
    ).toMatchObject({
      option: 'All',
      service_type: 'Room',
      description: 'Two rooms',
      price_source: 'Supplier offer',
      supplier: 'S1',
      supplier_offer: 'OFF-1',
      qty: 1,
    })
    // a request without details is named by what and where it is for
    expect(offerLine({ ...request, details: '' }, offer).description).toBe(
      titleOf(request),
    )
  })
})
