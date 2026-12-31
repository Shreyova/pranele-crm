import {
  changesIn,
  chatLink,
  documentCounts,
  errorsIn,
  fileLink,
  filterSuppliers,
  formOf,
  masked,
  typeKeyOf,
  valuesOf,
  warningsIn,
  withTypes,
} from '@/pranele/suppliers/suppliers'

const rows = [
  {
    name: 'a',
    supplier_name: 'Lake Resort',
    supplier_type: 'Resort',
    active: 1,
    city: 'Kochi',
    district: 'Ernakulam',
    phone: '+91 98450 11111',
  },
  { name: 'b', supplier_name: 'City Cabs', supplier_type: 'Taxi', active: 1 },
  { name: 'c', supplier_name: 'Old Cabs', supplier_type: 'Taxi', active: 0 },
]
const names = (filters) => filterSuppliers(rows, filters).map((r) => r.name)

describe('the list of suppliers', () => {
  it('finds by name, place and phone, however the number is typed', () => {
    expect(names({ search: 'cabs' })).toEqual(['b', 'c'])
    expect(names({ search: 'kochi' })).toEqual(['a'])
    expect(names({ search: '9845011' })).toEqual(['a'])
    expect(names({ search: '-' })).toEqual([])
  })
  it('filters by type, active and place', () => {
    expect(names({ type: 'Taxi', active: 'active' })).toEqual(['b'])
    expect(names({ active: 'inactive' })).toEqual(['c'])
    expect(names({ district: 'Ernakulam' })).toEqual(['a'])
    expect(valuesOf(rows, 'district')).toEqual(['Ernakulam'])
  })
  it('puts the types that have active suppliers under the list', () => {
    const [group] = withTypes(
      [{ items: [{ key: 'Suppliers' }, { key: 'Rate Contracts' }] }],
      rows,
    )
    expect(group.items.map(({ key, count }) => [key, count])).toEqual([
      ['Suppliers', undefined],
      ['Suppliers:Resort', 1],
      ['Suppliers:Taxi', 1],
      ['Rate Contracts', undefined],
    ])
    expect(typeKeyOf({ name: 'Suppliers', query: { type: 'Taxi' } })).toBe(
      'Suppliers:Taxi',
    )
    expect(typeKeyOf({ name: 'Suppliers', query: { type: 'x' } })).toBe('')
    expect(typeKeyOf({ name: 'Trips', query: { type: 'Taxi' } })).toBe('')
  })
  it('counts documents and says if one is out of date', () => {
    expect(
      documentCounts(
        [
          { parent: 'a', valid_till: '2026-12-30' },
          { parent: 'a', valid_till: null },
          { parent: 'b', valid_till: '2026-12-31' },
        ],
        '2026-12-31',
      ),
    ).toEqual({
      a: { count: 2, expired: true },
      b: { count: 1, expired: false },
    })
  })
})

describe('one supplier', () => {
  it('hides all but the last four of an account number', () => {
    expect(masked('123456789')).toBe('•••••6789')
    expect(masked('')).toBe('')
  })
  it('makes links only from what can be one', () => {
    expect(chatLink('+91 98450-11111')).toBe('https://wa.me/919845011111')
    expect(chatLink('')).toBe('')
    expect(fileLink('/private/files/a.pdf')).toBe('/private/files/a.pdf')
    expect(fileLink('javascript:alert(1)')).toBe('')
  })
  it('is active when new, and saves only what changed', () => {
    const before = formOf(null)
    expect(before.active).toBe(true)
    expect(
      changesIn({ ...before, city: ' Kochi ', active: false }, before),
    ).toEqual({ city: 'Kochi', active: 0 })
  })
  it('stops only for a name and a type, and warns about the rest', () => {
    const form = {
      ...formOf(null),
      phone: '12',
      whatsapp: '9845011111',
      email: 'x',
      bank_ifsc: 'HDFC',
    }
    expect(Object.keys(errorsIn(form))).toEqual([
      'supplier_name',
      'supplier_type',
    ])
    expect(Object.keys(warningsIn(form))).toEqual([
      'phone',
      'whatsapp',
      'email',
      'bank_ifsc',
    ])
    expect(warningsIn(formOf(null))).toEqual({})
  })
})
