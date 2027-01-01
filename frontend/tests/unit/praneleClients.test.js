import {
  ageOn,
  contactForm,
  contactValues,
  expiryOf,
  familiesOf,
  nameOf,
  numberPattern,
  sameNumber,
  searchClients,
  travellersOf,
  withTraveller,
  withTrips,
  withoutStaff,
} from '@/pranele/clients/clients'

const nair = {
  name: 'c1',
  first_name: 'Asha',
  last_name: 'Nair',
  mobile_no: '+91 98450 22222',
  email_id: 'asha@check.example',
  company_name: 'Nair family',
}

describe('the list of clients', () => {
  it('counts the trip requests a person can open, and finds the last trip', () => {
    const links = [
      { contact: 'c1', parent: 'd1' },
      { contact: 'c1', parent: 'd1' },
      { contact: 'c1', parent: 'd2' },
      { contact: 'c1', parent: 'hidden' },
    ]
    const deals = [
      { name: 'd1', travel_from: '2027-02-01' },
      { name: 'd2', travel_from: null },
    ]
    const [row, none] = withTrips(
      [nair, { name: 'c2', first_name: 'Tom' }],
      links,
      deals,
    )
    expect([row.title, row.trips, row.lastTrip]).toEqual([
      'Asha Nair',
      2,
      '2027-02-01',
    ])
    expect([none.trips, none.lastTrip]).toEqual([0, ''])
  })
  it('leaves out staff, whose login made them a contact', () => {
    const rows = [
      { name: 'client', trips: 0 },
      { name: 'staff', user: 'a@x.in', trips: 0 },
      { name: 'staff on holiday', user: 'b@x.in', trips: 1 },
    ]
    expect(withoutStaff(rows).map(({ name }) => name)).toEqual([
      'client',
      'staff on holiday',
    ])
  })
  it('finds by name, number and email', () => {
    const rows = [{ ...nair, title: nameOf(nair) }]
    for (const text of ['nair', '9845022', 'ASHA@', '']) {
      expect(searchClients(rows, text)).toHaveLength(1)
    }
    expect(searchClients(rows, '777')).toHaveLength(0)
    expect(searchClients(rows, '-')).toHaveLength(0)
  })
  it('counts the clients and trips of a family', () => {
    const [family] = familiesOf(
      [{ name: 'Nair family' }],
      [nair],
      [{ organization: 'Nair family' }, { organization: null }],
    )
    expect([family.clients, family.trips]).toEqual([1, 1])
  })
  it('knows a number however it was typed', () => {
    expect(sameNumber('+91 98450 22222', '9845022222')).toBe(true)
    expect(sameNumber('', '')).toBe(false)
    expect(numberPattern('+91 98450 22222')).toBe('%9%8%4%5%0%2%2%2%2%2')
    expect(numberPattern('123')).toBe('')
  })
})

describe('travellers', () => {
  it('lists those of all clients once, by name', () => {
    const client = { ...nair, travellers: [{ name: 't', traveller_name: 'Z' }] }
    const other = {
      name: 'c2',
      first_name: 'Tom',
      travellers: [{ name: 'u', traveller_name: 'B' }],
    }
    expect(
      travellersOf([client, client, other]).map((row) => [
        row.traveller_name,
        row.client,
        row.parent,
      ]),
    ).toEqual([
      ['B', 'Tom', 'c2'],
      ['Z', 'Asha Nair', 'c1'],
    ])
  })
  it('keeps them when the server repeats a client without its travellers', () => {
    const travellers = ['A', 'B', 'C'].map((name) => ({
      name,
      traveller_name: name,
    }))
    const first = { ...nair, travellers }
    const copy = { ...nair, travellers: [] }
    for (const contacts of [
      [first, copy, copy],
      [copy, copy, first],
      [first, nair],
    ]) {
      expect(travellersOf(contacts).map((row) => row.name)).toEqual([
        'A',
        'B',
        'C',
      ])
    }
  })
  it('says when an ID has run out or will soon', () => {
    const today = '2026-12-31'
    expect(expiryOf('2026-12-30', today)).toBe('expired')
    expect(expiryOf('2026-12-31', today)).toBe('soon')
    expect(expiryOf('2027-03-31', today)).toBe('soon')
    expect(expiryOf('2027-04-01', today)).toBe('')
    expect(expiryOf('2027-04-01', today, 120)).toBe('soon')
    expect(expiryOf('', today)).toBe('')
  })
  it('tells an age', () => {
    expect(ageOn('2020-12-31', '2026-12-31')).toBe(6)
    expect(ageOn('2021-01-01', '2026-12-31')).toBe(5)
    expect(ageOn('2027-01-01', '2026-12-31')).toBeNull()
  })
  it('adds, changes and removes one row, and keeps the rest', () => {
    const rows = [
      { name: 'a', traveller_name: 'A', id_number: '1' },
      { name: 'b', traveller_name: 'B' },
    ]
    expect(withTraveller(rows, '', { traveller_name: 'C' })).toHaveLength(3)
    expect(withTraveller(rows, 'a', { traveller_name: 'X' })[0]).toEqual({
      name: 'a',
      traveller_name: 'X',
      id_number: '1',
    })
    expect(withTraveller(rows, 'a', null)).toEqual([rows[1]])
  })
})

describe('editing a client', () => {
  const contact = {
    first_name: 'Asha',
    phone_nos: [
      { name: 'p1', phone: '1', is_primary_mobile_no: 1, is_primary_phone: 1 },
      { name: 'p2', phone: '2', is_primary_mobile_no: 0 },
    ],
    email_ids: [],
  }
  it('keeps one primary number and drops empty rows', () => {
    const form = contactForm(contact)
    form.phones[0].value = ' '
    form.emails.push({ value: ' a@b.co ', primary: false })
    const values = contactValues(form, contact)
    expect(values.phone_nos).toEqual([
      { name: 'p2', phone: '2', is_primary_mobile_no: 1 },
    ])
    expect(values.email_ids).toEqual([{ email_id: 'a@b.co', is_primary: 1 }])
  })
  it('leaves what the form does not show as it was', () => {
    const [first] = contactValues(contactForm(contact), contact).phone_nos
    expect(first.is_primary_phone).toBe(1)
  })
})
