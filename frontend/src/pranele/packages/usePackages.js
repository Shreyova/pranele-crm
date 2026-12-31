import { call } from 'frappe-ui'
import { ref } from 'vue'
import { list } from '../api'
import { useCard } from '../today/useToday'
import { withCounts } from './packages'

const DOCTYPE = 'Tour Package'

export async function loadPackageList() {
  const [packages, quotes, days] = await Promise.all([
    list(
      DOCTYPE,
      [
        'name',
        'package_name',
        'destination',
        'nights',
        'pricing',
        'price_per_person',
        'active',
      ],
      {},
      { order_by: 'package_name asc' },
    ),
    list('Travel Quote', ['package'], { package: ['is', 'set'] }),
    list('Package Day', ['parent'], {}, { parent: DOCTYPE }),
  ])
  return withCounts(packages, quotes, days)
}

export const createPackage = (values) =>
  call('frappe.client.insert', { doc: { doctype: DOCTYPE, ...values } })

/**
 * One package and its saves, which run one after another: `change` gets the
 * record as the save before it left it.
 */
export function usePackage(name) {
  const page = useCard(() =>
    call('frappe.client.get', { doctype: DOCTYPE, name }),
  )
  const saving = ref(0)
  let queue = Promise.resolve()
  function save(change) {
    saving.value++
    const mine = queue
      .then(async () => {
        page.data = await call('frappe.client.save', {
          doc: change(page.data),
        })
      })
      .finally(() => saving.value--)
    queue = mine.catch(() => {})
    return mine
  }
  return { page, saving, save }
}
