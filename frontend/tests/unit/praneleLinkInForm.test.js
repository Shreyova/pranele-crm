import Autocomplete from '@/components/frappe-ui/Autocomplete.vue'
import { createApp, h, nextTick } from 'vue'

// A button without a type submits its form: opening the list of suppliers
// again sent the booking request.
it('opening a list inside a form does not submit it', async () => {
  const submitted = vi.fn((event) => event.preventDefault())
  const app = createApp({
    render: () =>
      h('form', { onSubmit: submitted }, [
        h(Autocomplete, { buttonId: 'supplier', options: [] }),
      ]),
  })
  app.config.globalProperties.__ = globalThis.__
  const root = document.body.appendChild(document.createElement('div'))
  app.mount(root)
  root.querySelector('#supplier').click()
  await nextTick()
  expect(submitted).not.toHaveBeenCalled()
  for (const button of document.querySelectorAll('button')) {
    expect(button.type).toBe('button')
  }
  app.unmount()
  root.remove()
})
