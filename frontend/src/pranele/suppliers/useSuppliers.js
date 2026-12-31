import { call } from 'frappe-ui'
import { computed, shallowRef } from 'vue'
import { count, list } from '../api'
import { systemNow } from '../today/today'
import { useCard } from '../today/useToday'
import { PAYMENT_FIELDS, documentCounts } from './suppliers'

const DOCTYPE = 'Travel Supplier'

async function loadSuppliers() {
  const [rows, documents] = await Promise.all([
    list(
      DOCTYPE,
      [
        'name',
        'supplier_name',
        'supplier_type',
        'active',
        'city',
        'district',
        'state',
        'contact_person',
        'phone',
        'whatsapp',
        'email',
      ],
      {},
      { order_by: 'supplier_name asc' },
    ),
    list(
      'Supplier Document',
      ['parent', 'valid_till'],
      {},
      { parent: DOCTYPE },
    ),
  ])
  const counts = documentCounts(documents, systemNow().format('YYYY-MM-DD'))
  return rows.map((row) => ({
    ...row,
    documents: counts[row.name] || { count: 0, expired: false },
  }))
}

// One list for the menu, which counts the types, and the page.
const card = shallowRef(null)
export const supplierRows = computed(() => card.value?.data || [])

/** The agency's suppliers: what is known at once, and then what is new. */
export function useSuppliers() {
  if (card.value) card.value.reload()
  else card.value = useCard(loadSuppliers)
  return card.value
}
/** For the menu: asked for once, and again only when a page does. */
export function ensureSuppliers() {
  if (!card.value) useSuppliers()
}

/**
 * One supplier. `payment` is null for people who may not read those fields: the
 * server leaves them out of a list, while a record has them empty.
 */
export async function loadSupplier(name) {
  const [supplier, [payment]] = await Promise.all([
    call('frappe.client.get', { doctype: DOCTYPE, name }),
    list(
      DOCTYPE,
      PAYMENT_FIELDS.map(([field]) => field),
      { name },
    ),
  ])
  return {
    supplier: { ...supplier, ...payment },
    payment: mayReadPayment(payment),
  }
}
const mayReadPayment = (row) =>
  Boolean(row && PAYMENT_FIELDS.every(([field]) => field in row))

export const saveSupplier = (name, values) =>
  name
    ? call('frappe.client.set_value', {
        doctype: DOCTYPE,
        name,
        fieldname: values,
      })
    : call('frappe.client.insert', { doc: { doctype: DOCTYPE, ...values } })

export const loadSupplierBookings = (supplier) =>
  list(
    'Booking Request',
    [
      'name',
      'trip',
      'trip.client_name as client_name',
      'service_type',
      'date_from',
      'date_to',
      'quantity',
      'status',
      'late',
    ],
    { supplier },
    { order_by: 'creation desc' },
  )

export const loadSupplierOffers = (supplier) =>
  list(
    'Supplier Offer',
    ['name', 'price_request', 'price', 'valid_till', 'received_via', 'status'],
    { supplier },
    { order_by: 'creation desc' },
  )

export async function loadContracts(supplier) {
  const contracts = await list(
    'Rate Contract',
    ['name', 'valid_from', 'valid_to'],
    { supplier },
    { order_by: 'valid_from desc' },
  )
  if (!contracts.length) return []
  const lines = await list(
    'Rate Line',
    ['parent'],
    { parent: ['in', contracts.map((contract) => contract.name)] },
    { parent: 'Rate Contract' },
  )
  return contracts.map((contract) => ({
    ...contract,
    lines: lines.filter((line) => line.parent === contract.name).length,
  }))
}

/** An agency that sells its own packages is an operator. */
export const hasPackages = async () =>
  (await count('Tour Package', { active: 1 })) > 0
