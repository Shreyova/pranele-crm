import { describe, expect, it } from 'vitest'
import { paintSection, sectionHue } from '@/pranele/shell/sectionColour'

describe('sectionHue', () => {
  it('is the colour of the section a list or record belongs to', () => {
    expect(sectionHue('Suppliers')).toBe('teal')
    expect(sectionHue('Supplier')).toBe('teal')
    expect(sectionHue('Trip Page')).toBe('blue')
    expect(sectionHue('Package')).toBe('violet')
    expect(sectionHue('Team')).toBe('gray')
  })

  it('is empty outside the menu', () => {
    expect(sectionHue('Login')).toBe(null)
  })
})

describe('paintSection', () => {
  it('sets both colours, and takes them away again', () => {
    const root = document.createElement('div')
    paintSection('Contacts', root)
    expect(root.style.getPropertyValue('--pranele-section')).toBe(
      'var(--pranele-status-pink)',
    )
    expect(root.style.getPropertyValue('--pranele-section-soft')).toBe(
      'var(--pranele-status-pink-soft)',
    )
    paintSection('Login', root)
    expect(root.style.getPropertyValue('--pranele-section')).toBe('')
  })
})
