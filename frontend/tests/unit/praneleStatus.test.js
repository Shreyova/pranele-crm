import { describe, expect, it, vi } from 'vitest'
import { STAGES } from '@/pranele/board/board'
import { statusHue } from '@/pranele/status'

vi.mock('@/utils', () => ({ formatDate: (value) => value }))
vi.mock('@/stores/meta', () => ({ getMeta: () => ({}) }))
vi.mock('@/composables/useTimelinePreferences', () => ({
  timestampCell: (value) => value,
}))
const { getTravelCell } = await import('@/pranele/cells')

describe('a status cell', () => {
  it("has the board's word and the colour of the real status", () => {
    expect(getTravelCell('Trip', 'status', { status: 'Under way' })).toEqual({
      name: 'Under way',
      label: 'Travelling',
      color: 'orange',
    })
  })
})

describe('statusHue', () => {
  it('matches the board, step by step', () => {
    const stage = (key) => STAGES.find((item) => item.key === key).hue
    expect(statusHue('New', { doctype: 'CRM Lead' })).toBe(stage('new'))
    expect(statusHue('New', { doctype: 'CRM Deal' })).toBe(stage('planning'))
    expect(statusHue('Quoted')).toBe(stage('quote'))
    expect(statusHue('Won')).toBe(stage('confirmed'))
    expect(statusHue('Planned')).toBe(stage('confirmed'))
    expect(statusHue('Under way')).toBe(stage('travelling'))
    expect(statusHue('Completed')).toBe(stage('done'))
    expect(statusHue('Lost')).toBe(stage('lost'))
  })

  it("uses the type for an agency's own stage", () => {
    expect(statusHue('Waiting for visa', { type: 'Ongoing' })).toBe('amber')
    expect(statusHue('Something else')).toBe('gray')
  })
})
