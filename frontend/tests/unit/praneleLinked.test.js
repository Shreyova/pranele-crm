import { backTo, requestLinks, tripLinks } from '@/pranele/linked'

const list = { label: 'Trips', route: 'All Trips' }

describe('tripLinks', () => {
  const data = {
    deal: { name: 'D1', organization: 'Khan family' },
    quote: { version: 2, status: 'Sent' },
    contacts: [
      { name: 'C1', full_name: 'Sara' },
      { name: 'C2', full_name: 'Anil', is_primary: 1 },
    ],
  }
  it('has the main client, the family, the quote and what is counted', () => {
    const links = tripLinks(data, { requests: 2, bookings: 1 })
    expect(links.map(({ kind }) => kind)).toEqual([
      'client',
      'family',
      'quote',
      'prices',
      'bookings',
    ])
    expect(links[0].label).toBe('Anil')
    expect(links[0].to.params).toEqual({ contactId: 'C2' })
    expect(links[2].to).toEqual({ hash: '#plan' })
  })
  it('leaves out what an enquiry does not have yet', () => {
    expect(tripLinks({ contacts: [] }, {})).toEqual([])
  })
})

describe('requestLinks', () => {
  it('goes to the trip and the supplier that was chosen', () => {
    const links = requestLinks({
      request: { deal: 'D1' },
      client: 'Anil',
      chosen: { supplier: 'S1', supplier_name: 'Hill View' },
    })
    expect(links.map(({ label }) => label)).toEqual([
      'Anil',
      expect.any(String),
      'Hill View',
    ])
    expect(links[1].to).toMatchObject({ name: 'Trip Page', hash: '#plan' })
    expect(requestLinks({ request: {} })).toEqual([])
  })
})

describe('backTo', () => {
  it('goes back to the page someone came from, by its name', () => {
    expect(backTo({ name: 'Contact' }, list)).toMatchObject({ history: true })
    // the plain lists keep their filters too
    expect(backTo({ name: 'Deals' }, list)).toEqual({
      label: 'Trip Requests',
      history: true,
    })
    expect(backTo({ name: 'All Trips' }, list)).toEqual({
      ...list,
      history: true,
    })
  })
  it('goes to the list from a link, a reload or an unknown page', () => {
    expect(backTo(null, list)).toBe(list)
    expect(backTo({ name: 'Notifications' }, list)).toBe(list)
  })
})
