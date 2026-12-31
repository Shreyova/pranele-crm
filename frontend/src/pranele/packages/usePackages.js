import { call } from 'frappe-ui'
import { list } from '../api'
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
