import {
  amountText,
  dialCodes,
  emptyEnquiry,
  errorsIn,
  fullNumber,
  looksLikeEmail,
  looksLikeNumber,
  nightsBetween,
  serverMessage,
  toLead,
  warningsIn,
} from '@/pranele/enquiry/enquiry'

const form = (fields) => ({ ...emptyEnquiry(), ...fields })
const context = { code: '+91', today: '2026-12-31' }

describe('dialCodes', () => {
  it('lists the countries that have a code, by name', () => {
    const countries = { India: { isd: '+91' }, Austria: { isd: '+43' }, X: {} }
    expect(dialCodes(countries)).toEqual([
      { name: 'Austria', code: '+43' },
      { name: 'India', code: '+91' },
    ])
    expect(dialCodes(undefined)).toEqual([])
  })
})

describe('fullNumber', () => {
  it('adds the country code, without the leading 0', () => {
    expect(fullNumber('98450 12345', '+91')).toBe('+91 98450 12345')
    expect(fullNumber('098450 12345', '+91')).toBe('+91 98450 12345')
  })
  it('keeps a code that was typed or pasted', () => {
    expect(fullNumber('+44 20 7946 0018', '+91')).toBe('+44 20 7946 0018')
    expect(fullNumber('0044 20 7946 0018', '+91')).toBe('+44 20 7946 0018')
  })
  it('is empty when nothing was typed', () => {
    expect(fullNumber('  ', '+91')).toBe('')
  })
})

describe('looksLikeNumber', () => {
  it.each([
    ['+91 98450 12345', true],
    ['+91 98450 1234', false],
    ['+44 20 7946 0018', true],
    ['+44 123', false],
    ['+91 98450 abcde', false],
  ])('%s: %s', (number, expected) => {
    expect(looksLikeNumber(number)).toBe(expected)
  })
})

it('looksLikeEmail', () => {
  expect(looksLikeEmail('asha@check.example')).toBe(true)
  expect(looksLikeEmail('asha@check')).toBe(false)
})

describe('errorsIn', () => {
  it('only a missing first name stops a save', () => {
    expect(errorsIn(form({ first_name: ' ' }))).toHaveProperty('first_name')
    expect(errorsIn(form({ first_name: 'Asha' }))).toEqual({})
  })
})

describe('warningsIn', () => {
  const fields = (changes) => Object.keys(warningsIn(form(changes), context))

  it('asks for a number or an email', () => {
    expect(fields({})).toEqual(['mobile_no'])
    expect(fields({ email: 'a@b.example' })).toEqual([])
    expect(fields({ mobile_no: '9845012345' })).toEqual([])
  })
  it('points at a number or email that looks wrong', () => {
    expect(fields({ mobile_no: '98', email: 'a@b' })).toEqual([
      'mobile_no',
      'email',
    ])
  })
  it('checks the dates', () => {
    const mobile_no = '9845012345'
    expect(fields({ mobile_no, travel_from: '2026-12-30' })).toEqual([
      'travel_from',
    ])
    const travel_from = '2027-01-10'
    expect(fields({ mobile_no, travel_from, travel_to: '2027-01-09' })).toEqual(
      ['travel_to'],
    )
    expect(fields({ mobile_no, travel_from, travel_to: travel_from })).toEqual(
      [],
    )
  })
})

it('nightsBetween', () => {
  expect(nightsBetween('2026-12-29', '2027-01-04')).toBe(6)
  expect(nightsBetween('2027-01-04', '2026-12-29')).toBe(0)
  expect(nightsBetween('2027-01-04', '')).toBe(0)
})

it('amountText keeps digits and separators', () => {
  expect(amountText('₹ 1,50,000 pp')).toBe('1,50,000')
})

describe('toLead', () => {
  it('keeps what the list started it with, such as a stage', () => {
    const lead = toLead(
      form({ first_name: 'Asha', status: 'Contacted' }),
      '+91',
    )
    expect(lead.status).toBe('Contacted')
  })

  it('leaves out empty fields and the country', () => {
    expect(toLead(form({ first_name: ' Asha ' }), '+91')).toEqual({
      doctype: 'CRM Lead',
      first_name: 'Asha',
      adults: 2,
      children: 0,
    })
  })
  it('sends the full number and a plain amount', () => {
    const lead = toLead(
      form({ mobile_no: '98450 12345', budget: '1,50,000' }),
      '+91',
    )
    expect(lead).toMatchObject({
      mobile_no: '+91 98450 12345',
      budget: 150000,
    })
  })
})

describe('serverMessage', () => {
  it('shows the server text without markup', () => {
    const messages = ['Email <strong>a@b</strong> already exists', 'Second']
    expect(serverMessage({ messages })).toBe('Email a@b already exists\nSecond')
  })
  it('always says something', () => {
    expect(serverMessage({})).not.toBe('')
  })
})
