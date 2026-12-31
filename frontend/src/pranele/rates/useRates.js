import { call } from 'frappe-ui'
import { list } from '../api'
import { withCounts } from './rates'

const DOCTYPE = 'Rate Contract'

export async function loadContracts() {
  const rows = (doctype) => list(doctype, ['parent'], {}, { parent: DOCTYPE })
  const [contracts, rates, blackouts] = await Promise.all([
    list(
      DOCTYPE,
      [
        'name',
        'supplier',
        'supplier_name',
        'supplier_type',
        'valid_from',
        'valid_to',
      ],
      {},
      { order_by: 'valid_to asc' },
    ),
    rows('Rate Line'),
    rows('Blackout Date'),
  ])
  return withCounts(contracts, rates, blackouts)
}

export const createContract = (values) =>
  call('frappe.client.insert', { doc: { doctype: DOCTYPE, ...values } })

export const loadSupplierType = async (name) =>
  (
    await call('frappe.client.get_value', {
      doctype: 'Travel Supplier',
      filters: name,
      fieldname: 'supplier_type',
    })
  )?.supplier_type
