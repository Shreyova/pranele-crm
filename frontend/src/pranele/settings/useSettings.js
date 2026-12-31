import { call } from 'frappe-ui'
import { computed, reactive, ref, watch } from 'vue'
import { list } from '../api'
import { serverMessage } from '../enquiry/enquiry'
import { useCard } from '../today/useToday'
import { notify } from '../trip/notify'
import { changesOf, formOf } from './settings'

const AGENCY = 'Travel Agency'

/**
 * The person's own agency. A Pranele admin sees all of them: with more than one
 * there is no own agency, and the page points at the list.
 */
export const useAgency = () =>
  useCard(async () => {
    const found = await list(AGENCY, ['name'])
    if (found.length !== 1) return { doctype: AGENCY, name: '' }
    return call('frappe.client.get', { doctype: AGENCY, name: found[0].name })
  })

export const useTripSettings = () =>
  useCard(() =>
    call('frappe.client.get', {
      doctype: 'Travel CRM Settings',
      name: 'Travel CRM Settings',
    }),
  )

/** A form over a loaded record, whose changes are saved with one button. */
export function useSettingsForm(page, fields) {
  const form = reactive(formOf(page.data, fields))
  watch(
    () => page.data,
    (doc) => Object.assign(form, formOf(doc, fields)),
  )
  const changes = computed(() => changesOf(form, page.data, fields))
  const changed = computed(
    () => Boolean(page.data) && Object.keys(changes.value).length > 0,
  )
  const saving = ref(false)
  const failure = ref('')
  async function save() {
    if (saving.value || !changed.value) return
    saving.value = true
    failure.value = ''
    const { doctype, name } = page.data
    try {
      await call('frappe.client.set_value', {
        doctype,
        name,
        fieldname: { ...changes.value },
      })
      page.data = { ...page.data, ...changes.value }
      notify.success(__('Saved'))
    } catch (error) {
      failure.value = serverMessage(
        error,
        __('The changes could not be saved.'),
      )
    } finally {
      saving.value = false
    }
  }
  return { form, changed, saving, failure, save }
}

const people = (method, args) =>
  call(`pranele_travel.agency_people.${method}`, args)
export const addPerson = (args) => people('add_person', args)
export const changeRole = (args) => people('change_role', args)
export const removePerson = (args) => people('remove_person', args)
