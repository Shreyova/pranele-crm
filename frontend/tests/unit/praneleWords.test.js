import { STAGES, stageOf, tripStage } from '@/pranele/board/board'
import { optionWord, selectWords, statusWord } from '@/pranele/words'

describe('statusWord', () => {
  it('names a status as the board names its stage', () => {
    expect(statusWord('CRM Lead', 'New')).toBe(stageOf('new').label)
    expect(statusWord('CRM Deal', 'Quoted')).toBe(stageOf('quote').label)
    expect(statusWord('CRM Deal', 'Lost')).toBe(stageOf('lost').label)
    for (const status of ['Planned', 'Under way', 'Completed']) {
      expect(statusWord('Trip', status)).toBe(stageOf(tripStage(status)).label)
    }
    expect(STAGES.map(({ label }) => label)).toContain(
      statusWord('CRM Deal', 'Won'),
    )
  })
  it('keeps the name of any other status', () => {
    expect(statusWord('CRM Deal', 'Waiting for visa')).toBe('Waiting for visa')
    expect(statusWord('Travel Quote', 'Sent')).toBe('Sent')
    expect(statusWord('Trip', undefined)).toBe('')
  })
})

describe('the options of a filter', () => {
  it('name a linked status as the lists do', () => {
    expect(optionWord('CRM Deal Status', 'Won')).toBe('Confirmed')
    expect(optionWord('CRM Lead Status', 'New')).toBe('New enquiry')
    expect(optionWord('Contact', 'Won')).toBe('Won')
  })
  it('keep the value a status is filtered by', () => {
    expect(selectWords('Trip', 'status', ['', 'Completed'])).toEqual([
      { label: '', value: '' },
      { label: 'Done', value: 'Completed' },
    ])
    expect(
      selectWords('Trip', 'itinerary_status', [{ label: 'A', value: 'A' }]),
    ).toEqual([{ label: 'A', value: 'A' }])
  })
})
