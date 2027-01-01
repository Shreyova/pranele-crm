import { dealName, leadName, tripName } from '@/pranele/names'

describe('what a trip is called', () => {
  it('has the name of its main client', () => {
    const contacts = [
      { full_name: 'Sara' },
      { full_name: 'Anil', is_primary: 1 },
    ]
    expect(dealName({ name: 'D1', first_name: 'Asha', contacts })).toBe('Asha')
    expect(dealName({ name: 'D1', destination: 'Goa', contacts })).toBe('Anil')
    expect(dealName({ name: 'D1' }, contacts)).toBe('Anil')
  })
  it('falls back to the family, then the place, and its code last', () => {
    const deal = { name: 'D1', organization: 'Khan family', destination: 'Goa' }
    expect(dealName(deal)).toBe('Khan family')
    expect(dealName({ name: 'D1', destination: 'Goa' })).toBe('Goa')
    expect(dealName({ name: 'D1' })).toBe('D1')
    expect(leadName({ name: 'L1', destination: 'Goa' })).toBe('Goa')
    expect(tripName({ name: 'T1', destination: 'Goa' })).toBe('Goa')
  })
})
