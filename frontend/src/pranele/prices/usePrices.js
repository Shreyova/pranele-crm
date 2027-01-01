import { call } from 'frappe-ui'
import { list } from '../api'
import { dealName } from '../names'
import { useCard } from '../today/useToday'
import { saveQueue } from '../trip/saveQueue'
import { replacedValues, withCounts } from './prices'

const DOCTYPE = 'Price Request'
const API = 'pranele_travel.price_requests.'
const CLIENT = [
  'name',
  'first_name',
  'last_name',
  'lead_name',
  'organization',
  'destination',
  { contacts: ['full_name', 'is_primary'] },
]
const FIELDS = [
  'name',
  'deal',
  'service_type',
  'destination',
  'date_from',
  'date_to',
  'adults',
  'children',
  'reply_by',
  'status',
  'chosen_price',
]
const NEWEST = { order_by: 'creation desc' }

export async function loadRequests() {
  const [requests, suppliers, offers] = await Promise.all([
    list(DOCTYPE, FIELDS, {}, NEWEST),
    list('Price Request Supplier', ['parent'], {}, { parent: DOCTYPE }),
    list('Supplier Offer', ['price_request'], {}),
  ])
  const names = [...new Set(requests.map((row) => row.deal).filter(Boolean))]
  const deals = names.length
    ? await list('CRM Deal', CLIENT, { name: ['in', names] })
    : []
  return withCounts(requests, { deals, suppliers, offers })
}

export const loadTripRequests = (deal) =>
  list(DOCTYPE, FIELDS, { deal }, NEWEST)

/**
 * Creates the draft as typed: what the server replaced is saved once more. The
 * draft is there also when that fails; `asTyped` then says it differs.
 */
export async function createRequest({ suppliers, ...values }) {
  const saved = await call('frappe.client.insert', {
    doc: {
      doctype: DOCTYPE,
      ...values,
      suppliers: suppliers.map((supplier) => ({ supplier })),
    },
  })
  const typed = replacedValues(values, saved)
  if (!Object.keys(typed).length) return { name: saved.name, asTyped: true }
  try {
    await call('frappe.client.save', { doc: { ...saved, ...typed } })
    return { name: saved.name, asTyped: true }
  } catch (error) {
    console.error('A new price request differs from what was typed', error)
    return { name: saved.name, asTyped: false }
  }
}

/** One price request with its offers, its trip's client and its suppliers. */
export function useRequest(name) {
  const page = useCard(async () => {
    const [request, comparison] = await Promise.all([
      call('frappe.client.get', { doctype: DOCTYPE, name }),
      call(`${API}get_comparison`, { price_request: name }),
    ])
    const [deals, suppliers] = await Promise.all([
      request.deal ? list('CRM Deal', CLIENT, { name: request.deal }) : [],
      list('Travel Supplier', ['name', 'supplier_name', 'whatsapp', 'phone'], {
        name: ['in', request.suppliers.map((row) => row.supplier)],
      }),
    ])
    return {
      request,
      offers: comparison.offers,
      client: deals[0] ? dealName(deals[0]) : request.deal || '',
      suppliers: Object.fromEntries(suppliers.map((row) => [row.name, row])),
    }
  })

  const { saving, run, runIfSaved } = saveQueue()
  /** Saves run one after another, each on what the one before it left. */
  const save = (change) =>
    run(async () => {
      await call('frappe.client.save', { doc: change(page.data.request) })
      await page.reload()
    })
  const act = (method, args) => async () => {
    const answer = await call(method, args)
    await page.reload()
    return answer
  }
  return {
    page,
    saving,
    save,
    // suppliers must get every change, so not after one that failed
    send: () => runIfSaved(act(`${API}send_request`, { price_request: name })),
    pick: (offer) => act(`${API}pick_offer`, { price_request: name, offer })(),
    addOffer: (values) =>
      act('frappe.client.insert', {
        doc: { doctype: 'Supplier Offer', price_request: name, ...values },
      })(),
  }
}
