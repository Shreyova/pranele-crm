import { describe, expect, it } from 'vitest'
import { nextStep, progressSteps } from '@/pranele/trip/progress'

describe('progressSteps', () => {
  const states = (stage) => progressSteps(stage).map(({ state }) => state)
  it('marks what is done, where it is and what comes later', () => {
    expect(states('quote')).toEqual([
      'done',
      'done',
      'now',
      'later',
      'later',
      'later',
    ])
    expect(new Set(states('done'))).toEqual(new Set(['done']))
  })
})

describe('nextStep', () => {
  const label = (trip) => nextStep(trip)?.label
  const draft = { status: 'Draft' }
  const sent = { status: 'Sent', standard_sell: 100 }

  it('goes from the enquiry to the quote', () => {
    expect(nextStep({ stage: 'new' }).convert).toBe(true)
    expect(label({ stage: 'planning' })).toBe('Create quote')
    expect(label({ stage: 'planning', quote: draft })).toBe('Price the trip')
    expect(
      label({ stage: 'planning', quote: { ...draft, budget_sell: 5 } }),
    ).toBe('Send quote')
    expect(nextStep({ stage: 'quote', quote: sent }).note).toMatch(/Waiting/)
  })

  it('confirms the trip when its quote is already accepted', () => {
    const quote = { status: 'Accepted', standard_sell: 100 }
    for (const stage of ['planning', 'quote']) {
      const step = nextStep({ stage, quote })
      expect(step.label).toBe('Confirm trip')
      expect(step.confirm).toBe(true)
    }
    expect(nextStep({ stage: 'lost', quote })).toBe(null)
  })

  it('goes from the bookings to the itinerary', () => {
    const trip = {}
    const at = (bookings, more) =>
      nextStep({ stage: 'confirmed', trip, bookings, ...more })
    expect(at([]).label).toBe('Request bookings')
    expect(at([{ status: 'Requested' }]).note).toBe('1 booking not confirmed')
    expect(at([{ status: 'Confirmed' }]).label).toBe('Send itinerary')
    expect(at([{ status: 'Confirmed' }], { trip: { sent_on: 'x' } })).toEqual({
      note: 'Ready to travel',
    })
  })

  it('puts an open concern first, and has nothing for a finished trip', () => {
    const concerns = [{ status: 'Open' }]
    expect(label({ stage: 'travelling', trip: {}, concerns })).toBe(
      'Answer the concern',
    )
    expect(nextStep({ stage: 'done', trip: {} })).toBe(null)
    expect(nextStep({ stage: 'lost' })).toBe(null)
  })

  it('waits for the bookings to load before asking for them', () => {
    expect(nextStep({ stage: 'confirmed', trip: {} })).toBe(null)
  })
})
