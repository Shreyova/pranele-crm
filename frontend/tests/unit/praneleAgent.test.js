import { beforeEach, describe, expect, it, vi } from 'vitest'

const call = vi.fn()
vi.mock('frappe-ui', () => ({ call: (...args) => call(...args) }))

const { agentTasks, pageRecord } = await import('@/pranele/agent/agent')
const { plainError } = await import('@/pranele/agent/errors')
const { startTravelChat } = await import('@/pranele/agent/startTravelChat')

describe('pageRecord', () => {
  it('knows the trip on the page, whichever kind of page it is', () => {
    expect(
      pageRecord({
        name: 'Trip Page',
        params: { kind: 'request', name: 'D-1' },
      }),
    ).toEqual({ doctype: 'CRM Deal', name: 'D-1' })
    expect(pageRecord({ name: 'Lead', params: { leadId: 'L-1' } })).toEqual({
      doctype: 'CRM Lead',
      name: 'L-1',
    })
  })
  it('is null where no record is open', () => {
    expect(pageRecord({ name: 'Home', params: {} })).toBeNull()
    expect(pageRecord(undefined)).toBeNull()
  })
})

describe('agentTasks', () => {
  const labels = (doctype) =>
    agentTasks(doctype && { doctype, name: 'X' }).map((t) => t.label)
  it('offers the work that fits the page', () => {
    expect(labels('CRM Deal')).toContain('Build a quote')
    expect(labels('CRM Deal')).toContain('Ask suppliers for prices')
    expect(labels('CRM Lead')).toContain('Write a reply')
    expect(labels('Trip')).toContain('Check the bookings')
    expect(labels(null)).toContain('Plan my day')
    expect(labels('Travel Supplier')).toEqual(labels(null))
  })
})

describe('startTravelChat', () => {
  beforeEach(() => call.mockReset())
  it('starts the travel agent, which asks before it changes anything', async () => {
    call.mockResolvedValueOnce({ name: 'S-1' }).mockResolvedValueOnce({})
    expect(await startTravelChat('Hi')).toEqual({ session: 'S-1' })
    expect(call.mock.calls).toEqual([
      [
        'frappe.flow.api.create_session',
        { agent: 'Pranele Travel', approval_mode: 'Ask' },
      ],
      ['frappe.flow.api.run', { session: 'S-1', message: 'Hi' }],
    ])
  })
  it('uses the default agent only where the travel agent is missing', async () => {
    call
      .mockRejectedValueOnce({ exc_type: 'DoesNotExistError' })
      .mockResolvedValueOnce({ name: 'S-2' })
      .mockResolvedValueOnce({})
    expect(await startTravelChat('Hi')).toEqual({ session: 'S-2' })
    call.mockRejectedValueOnce({ exc_type: 'PermissionError' })
    await expect(startTravelChat('Hi')).rejects.toEqual({
      exc_type: 'PermissionError',
    })
  })
})

describe('plainError', () => {
  beforeEach(() => vi.stubGlobal('__', (text) => text))

  it('says what to do when the AI service refuses the key', () => {
    const { message, details } = plainError(
      'OpenAI API (403): invalid_api_key_error: Invalid or missing authentication credentials',
    )
    expect(message).toMatch(/check the AI key/)
    expect(details).toMatch(/403/)
  })
  it.each([
    ['API error 429: rate_limit_error', /busy/],
    ['OpenAI API (429): insufficient_quota', /credit/],
    ['API (503): upstream', /could not be reached/],
    [
      'The Flow agent is missing. Create a Flow Model first to auto-provision it.',
      /not set up yet/,
    ],
    ['KeyError: {x}', /could not answer/],
    ['', /could not answer/],
  ])('hides the technical words of "%s"', (error, message) => {
    expect(plainError(error).message).toMatch(message)
  })
  it('keeps a sentence that is already plain', () => {
    expect(plainError('You have used all your questions today.')).toEqual({
      message: 'You have used all your questions today.',
      details: '',
    })
  })
})
