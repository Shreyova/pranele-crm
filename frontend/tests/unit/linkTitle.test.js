import { nextTick } from 'vue'

const call = vi.fn()
vi.mock('frappe-ui', () => ({ call: (...args) => call(...args) }))

const { hasLinkTitle, linkTitle, setLinkTitle } = await import(
  '@/utils/linkTitle'
)

const flush = () => new Promise((resolve) => setTimeout(resolve))

describe('linkTitle', () => {
  beforeEach(() => {
    call.mockReset()
    window.link_title_doctypes = ['Travel Supplier', 'Tour Package']
  })

  it('knows which doctypes show titles in links', () => {
    expect(hasLinkTitle('Travel Supplier')).toBe(true)
    expect(hasLinkTitle('CRM Deal')).toBe(false)
    expect(hasLinkTitle('')).toBe(false)
  })

  it('keeps the ID for other doctypes without asking the server', () => {
    expect(linkTitle('CRM Deal', 'CRM-DEAL-0001')).toBe('CRM-DEAL-0001')
    expect(linkTitle('Travel Supplier', '')).toBe('')
    expect(call).not.toHaveBeenCalled()
  })

  it('shows the ID first, then the title, asking the server once', async () => {
    call.mockResolvedValue('Coorg Hills Resort')
    expect(linkTitle('Travel Supplier', 'epemp6vu1o')).toBe('epemp6vu1o')
    expect(linkTitle('Travel Supplier', 'epemp6vu1o')).toBe('epemp6vu1o')
    await flush()
    await nextTick()
    expect(linkTitle('Travel Supplier', 'epemp6vu1o')).toBe(
      'Coorg Hills Resort',
    )
    expect(call).toHaveBeenCalledTimes(1)
    expect(call).toHaveBeenCalledWith('frappe.desk.search.get_link_title', {
      doctype: 'Travel Supplier',
      docname: 'epemp6vu1o',
    })
  })

  it('keeps the ID when the title cannot be read', async () => {
    call.mockRejectedValue(new Error('not permitted'))
    linkTitle('Tour Package', 'x1y2z3')
    await flush()
    expect(linkTitle('Tour Package', 'x1y2z3')).toBe('x1y2z3')
  })

  it('uses a title the search already returned', () => {
    setLinkTitle('Tour Package', 'p9q8', 'Coorg 3 nights')
    expect(linkTitle('Tour Package', 'p9q8')).toBe('Coorg 3 nights')
    expect(call).not.toHaveBeenCalled()
  })
})
