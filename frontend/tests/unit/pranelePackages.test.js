import {
  addDay,
  byDay,
  daysFor,
  filterPackages,
  includedOn,
  lengthOf,
  moveDay,
  removeDay,
  setDay,
  withCounts,
  withInclusion,
} from '@/pranele/packages/packages'

const doc = {
  name: 'p',
  days: [
    { name: 'a', title: 'A', day_number: 1 },
    { name: 'b', title: 'B', day_number: 2 },
    { name: 'c', title: 'C', day_number: 3 },
  ],
  inclusions: [
    { name: 'i', day: 2 },
    { name: 'j', day: 3 },
    { name: 'k', day: 0 },
  ],
}
const order = ({ days }) => days.map((day) => day.title)
const used = ({ inclusions }) => inclusions.map((row) => row.day)

describe('the list of packages', () => {
  it('finds by name, destination and active', () => {
    const rows = [
      { name: 'a', package_name: 'Hills', destination: 'Coorg', active: 1 },
      { name: 'b', package_name: 'Beach', active: 0 },
    ]
    const found = (filters) => filterPackages(rows, filters).map((r) => r.name)
    expect(found({})).toEqual(['a', 'b'])
    expect(found({ search: 'coorg' })).toEqual(['a'])
    expect(found({ active: 'inactive' })).toEqual(['b'])
  })
  it('counts quotes and days, and names the length', () => {
    const [row] = withCounts(
      [{ name: 'p' }],
      [{ package: 'p' }, { package: 'q' }],
      [{ parent: 'p' }, { parent: 'p' }],
    )
    expect([row.quotes, row.days]).toEqual([1, 2])
    expect(lengthOf(5)).toBe('5N / 6D')
  })
})

describe('the days of a package', () => {
  it('starts with one more day than nights', () => {
    expect(daysFor(2).map((day) => day.day_number)).toEqual([1, 2, 3])
  })
  it('adds a day at the end and changes one', () => {
    expect(addDay(doc).days.at(-1).day_number).toBe(4)
    expect(order(setDay(doc, 'b', { title: 'X' }))).toEqual(['A', 'X', 'C'])
  })
  it('moves a day with what is included on it', () => {
    const moved = moveDay(doc, 'b', 1)
    expect(order(moved)).toEqual(['A', 'C', 'B'])
    expect(moved.days.map((day) => day.day_number)).toEqual([1, 2, 3])
    expect(used(moved)).toEqual([3, 2, 0])
    expect(moveDay(doc, 'a', -1)).toBe(doc)
    expect(moveDay(doc, 'c', 1)).toBe(doc)
  })
  it('keeps later inclusions on their day when one is deleted', () => {
    expect(includedOn(doc, 'b')).toHaveLength(1)
    expect(includedOn(doc, 'a')).toHaveLength(0)
    const left = removeDay(doc, 'a')
    expect(order(left)).toEqual(['B', 'C'])
    expect(used(left)).toEqual([1, 2, 0])
  })
})

describe('what a package includes', () => {
  it('adds, changes and removes one', () => {
    expect(withInclusion(doc, '', { day: 1 }).inclusions).toHaveLength(4)
    expect(used(withInclusion(doc, 'i', { day: 1 }))).toEqual([1, 3, 0])
    expect(used(withInclusion(doc, 'i', null))).toEqual([3, 0])
  })
  it('groups by day, the whole trip first', () => {
    expect(
      byDay([...doc.inclusions, { name: 'l', day: null }]).map((group) => [
        group.day,
        group.rows.length,
      ]),
    ).toEqual([
      [0, 2],
      [2, 1],
      [3, 1],
    ])
  })
})
