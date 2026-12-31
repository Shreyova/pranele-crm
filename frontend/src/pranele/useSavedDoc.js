import { call } from 'frappe-ui'
import { useCard } from './today/useToday'
import { saveQueue } from './trip/saveQueue'

/**
 * One record and its saves, which run one after another: `change` gets the
 * record as the save before it left it, and returns it changed.
 */
export function useSavedDoc(doctype, name) {
  const page = useCard(() => call('frappe.client.get', { doctype, name }))
  const { saving, run } = saveQueue()
  const save = (change) =>
    run(async () => {
      page.data = await call('frappe.client.save', { doc: change(page.data) })
    })
  return { page, saving, save }
}
