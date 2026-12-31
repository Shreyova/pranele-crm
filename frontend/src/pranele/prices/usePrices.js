import { call } from 'frappe-ui'
import { ref } from 'vue'
import { list } from '../api'
import { useCard } from '../today/useToday'
import { clientOf, withCounts } from './prices'

const DOCTYPE = 'Price Request'
const API = 'pranele_travel.price_requests.'
const CLIENT = ['name', 'first_name', 'last_name', 'lead_name']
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

export const createRequest = ({ suppliers, ...values }) =>
  call('frappe.client.insert', {
    doc: {
      doctype: DOCTYPE,
      ...values,
      suppliers: suppliers.map((supplier) => ({ supplier })),
    },
  })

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
      client: deals[0] ? clientOf(deals[0]) : request.deal || '',
      suppliers: Object.fromEntries(suppliers.map((row) => [row.name, row])),
    }
  })

  const saving = ref(0)
  let queue = Promise.resolve()
  /** Saves run one after another, each on what the one before it left. */
  function save(change) {
    saving.value++
    const mine = queue
      .then(async () => {
        await call('frappe.client.save', { doc: change(page.data.request) })
        await page.reload()
      })
      .finally(() => saving.value--)
    queue = mine.catch(() => {})
    return mine
  }
  const act = (method, args) => async () => {
    const answer = await call(method, args)
    await page.reload()
    return answer
  }
  return {
    page,
    saving,
    save,
    send: () => queue.then(act(`${API}send_request`, { price_request: name })),
    pick: (offer) => act(`${API}pick_offer`, { price_request: name, offer })(),
    addOffer: (values) =>
      act('frappe.client.insert', {
        doc: { doctype: 'Supplier Offer', price_request: name, ...values },
      })(),
  }
}
