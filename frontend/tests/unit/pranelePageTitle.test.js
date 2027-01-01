import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  brandTabTitle,
  nameTab,
  withBrand,
  withoutBrand,
} from '@/pranele/shell/pageTitle'

describe('the browser tab title', () => {
  beforeEach(() => {
    vi.stubGlobal('__', (text) => text)
    document.head.innerHTML = '<title>Pranele</title>'
  })

  it('ends with the product, once', () => {
    expect(withBrand('Trips')).toBe('Trips · Pranele')
    expect(withBrand('Trips · Pranele')).toBe('Trips · Pranele')
    expect(withBrand('')).toBe('Pranele')
    expect(withoutBrand('Anil Khan · Pranele')).toBe('Anil Khan')
    expect(withoutBrand('Pranele')).toBe('')
  })

  it('is the name of the page that opens', () => {
    nameTab({ name: 'Deals' }, { name: 'Today' })
    expect(document.title).toBe('Trip Requests · Pranele')
    nameTab({ name: 'Leads' }, { name: 'Deals' })
    expect(document.title).toBe('Enquiries · Pranele')
  })

  it('stays when only the tab on a page changes', () => {
    document.title = 'Anil Khan · Pranele'
    nameTab({ name: 'Trip Page' }, { name: 'Trip Page' })
    expect(document.title).toBe('Anil Khan · Pranele')
  })

  it('gets the product’s name when a page sets its own title', async () => {
    brandTabTitle()
    document.title = 'Anil Khan'
    await vi.waitFor(() => expect(document.title).toBe('Anil Khan · Pranele'))
  })
})
