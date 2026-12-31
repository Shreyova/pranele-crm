import {
  byPosition,
  changesOf,
  formOf,
  hourOf,
  modeOf,
} from '@/pranele/settings/settings'

describe('a settings form', () => {
  const fields = { agency_name: '', phone: '', hour: 0 }
  const doc = { agency_name: 'Blue', phone: null, hour: '7', other: 1 }
  it('holds the fields without nulls', () => {
    expect(formOf(doc, fields)).toEqual({
      agency_name: 'Blue',
      phone: '',
      hour: 7,
    })
    expect(formOf(null, fields)).toEqual(fields)
  })
  it('tells only what changed', () => {
    const form = formOf(doc, fields)
    expect(changesOf(form, doc, fields)).toEqual({})
    expect(changesOf({ ...form, hour: 8 }, doc, fields)).toEqual({ hour: 8 })
  })
})

it('says how the agency works', () => {
  expect(modeOf(1, 3)).toBe('Solo')
  expect(modeOf(4, 0)).toContain('Agency')
  expect(modeOf(4, 1)).toContain('Operator')
})

it('shows an hour as a time', () => {
  expect([hourOf(7), hourOf(19)]).toEqual(['07:00', '19:00'])
})

it('sorts stages by position', () => {
  const rows = [{ name: 'b' }, { name: 'c', position: 1 }, { name: 'a' }]
  expect(byPosition(rows).map((row) => row.name)).toEqual(['a', 'b', 'c'])
})
