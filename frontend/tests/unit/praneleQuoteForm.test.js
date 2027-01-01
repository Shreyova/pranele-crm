import { withoutEditing } from '@/pranele/trip/trip'

describe('withoutEditing', () => {
  it('makes every field read only and keeps the layout', () => {
    const columns = [{ name: 'c', fields: [{ fieldname: 'title' }] }]
    const tabs = [{ name: 't', sections: [{ name: 's', columns }] }]
    const [tab] = withoutEditing(tabs)
    expect(tab.sections[0].name).toBe('s')
    expect(tab.sections[0].columns[0].fields).toEqual([
      { fieldname: 'title', read_only: 1 },
    ])
    expect(columns[0].fields[0].read_only).toBeUndefined()
  })
})
