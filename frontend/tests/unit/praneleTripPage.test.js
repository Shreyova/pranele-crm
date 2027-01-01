import { describe, expect, it } from 'vitest'
import { recordRoute } from '@/pranele/trip/trip'
import { tripPageFor } from '@/pranele/trip/tripPage'

const to = (name, params, { hash = '', query = {} } = {}) => ({
  name,
  params,
  hash,
  query,
})
const deal = (more) => to('Deal', { dealId: 'D1' }, more)
const list = { name: 'Deals', params: {} }

describe('tripPageFor', () => {
  it('opens the Trip page for each of the three records', () => {
    const kind = (route) => tripPageFor(route, list).params
    expect(kind(to('Lead', { leadId: 'L1' }))).toEqual({
      kind: 'enquiry',
      name: 'L1',
    })
    expect(kind(deal())).toEqual({ kind: 'request', name: 'D1' })
    expect(kind(to('Trip', { name: 'T1' }))).toEqual({
      kind: 'trip',
      name: 'T1',
    })
  })

  it('leaves other pages alone', () => {
    expect(tripPageFor(to('Deals', {}), list)).toBe(null)
    expect(tripPageFor(to('Quote', { name: 'Q1' }), list)).toBe(null)
  })

  it('opens the full record when asked', () => {
    const route = recordRoute('CRM Deal', 'D1')
    expect(tripPageFor({ ...route, hash: '' }, list)).toBe(null)
  })

  it('does not leave a full record between its tabs', () => {
    expect(tripPageFor(deal({ hash: '#activity' }), deal())).toBe(null)
    const other = to('Deal', { dealId: 'D2' })
    expect(tripPageFor(deal(), other)).not.toBe(null)
  })

  it('keeps links to what only the full record has', () => {
    expect(tripPageFor(deal({ hash: '#whatsapp' }), list)).toBe(null)
    expect(tripPageFor(deal({ hash: '#notes/N1' }), list)).toBe(null)
  })

  it('opens the right place on the Trip page', () => {
    const hash = (value) => tripPageFor(deal({ hash: value }), list).hash
    expect(hash('#quotes')).toBe('#plan')
    expect(hash('#comments/C1')).toBe('#comments/C1')
    expect(hash('#emails')).toBeUndefined()
    expect(hash('#activity')).toBeUndefined()
  })
})
