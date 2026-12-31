import {
  copyRate,
  filterContracts,
  groupRates,
  pairError,
  periodOf,
  withCounts,
  withRow,
} from '@/pranele/rates/rates'

describe('the list of rate contracts', () => {
  it('tells where today is in the dates', () => {
    const contract = { valid_from: '2027-01-01', valid_to: '2027-03-31' }
    expect(periodOf(contract, '2026-12-31')).toBe('later')
    expect(periodOf(contract, '2027-01-01')).toBe('current')
    expect(periodOf(contract, '2027-03-31')).toBe('current')
    expect(periodOf(contract, '2027-04-01')).toBe('ended')
  })
  it('counts rates and blackouts, and filters', () => {
    const rows = withCounts(
      [
        { name: 'a', supplier_name: 'Blue Lake', supplier_type: 'Resort' },
        { name: 'b', supplier_name: 'City Cabs', supplier_type: 'Taxi' },
      ],
      [{ parent: 'a' }, { parent: 'a' }],
      [{ parent: 'b' }],
    )
    expect(rows.map((row) => [row.rates, row.blackouts])).toEqual([
      [2, 0],
      [0, 1],
    ])
    const found = (filters) => filterContracts(rows, filters).map((r) => r.name)
    expect(found({ search: 'lake' })).toEqual(['a'])
    expect(found({ type: 'Taxi' })).toEqual(['b'])
    expect(found({ search: 'lake', type: 'Taxi' })).toEqual([])
  })
})

describe('the rates of a contract', () => {
  const rates = [
    { name: '1', service_type: 'Child' },
    { name: '2', service_type: 'Room', description: 'Suite' },
    {
      name: '3',
      service_type: 'Room',
      description: 'Deluxe',
      season_from: '2027-05-01',
    },
    { name: '4', service_type: 'Room', description: 'Deluxe' },
  ]
  it('groups by service, then type and season', () => {
    expect(
      groupRates(rates, ['Room', 'Child']).map(({ service, rows }) => [
        service,
        rows.map((row) => row.name).join(''),
      ]),
    ).toEqual([
      ['Room', '432'],
      ['Child', '1'],
    ])
  })
  it('copies values without the identity', () => {
    const copy = copyRate({ ...rates[1], rate: 900, idx: 2 })
    expect(copy).toMatchObject({ description: 'Suite', rate: 900 })
    expect(copy).not.toHaveProperty('name')
  })
  it('adds, changes and removes a row', () => {
    const doc = { rates }
    const change = (name, values) =>
      withRow(doc, 'rates', 'Rate Line', name, values).rates
    expect(change('', { rate: 5 }).at(-1)).toMatchObject({ idx: 5, rate: 5 })
    expect(change('2', { rate: 7 })[1]).toMatchObject({ name: '2', rate: 7 })
    expect(change('1', null).map((row) => row.idx)).toEqual([1, 2, 3])
  })
  it('saves two dates only when they fit', () => {
    expect(pairError('', '', true)).toBe('')
    expect(pairError('', '')).not.toBe('')
    expect(pairError('2027-01-02', '', true)).not.toBe('')
    expect(pairError('2027-01-02', '2027-01-01')).not.toBe('')
    expect(pairError('2027-01-02', '2027-01-02')).toBe('')
  })
})
