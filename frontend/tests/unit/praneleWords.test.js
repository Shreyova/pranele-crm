import { STAGES, stageOf, tripStage } from '@/pranele/board/board'
import { statusWord } from '@/pranele/words'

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
