import { call } from 'frappe-ui'
import { ref } from 'vue'
import { list } from '../api'
import { useCard } from '../today/useToday'
import { KINDS } from './trip'

const get = (doctype, name) => call('frappe.client.get', { doctype, name })
const first = async (doctype, filters, order_by) =>
  (
    await list(doctype, ['name'], filters, { limit_page_length: 1, order_by })
  )[0]?.name

async function loadTypes() {
  const types = async (doctype) =>
    Object.fromEntries(
      (
        await list(doctype, ['name', 'type'], {}, { order_by: 'position asc' })
      ).map(({ name, type }) => [name, type]),
    )
  const [lead, deal] = await Promise.all([
    types('CRM Lead Status'),
    types('CRM Deal Status'),
  ])
  return { lead, deal }
}

/** The trip request's latest quote: the highest version that was not replaced. */
async function loadQuote(deal) {
  const name = await first(
    'Travel Quote',
    { deal, status: ['!=', 'Replaced'] },
    'version desc, creation desc',
  )
  if (!name) return null
  const quote = await get('Travel Quote', name)
  if (quote.sent_status !== 'Queued') return quote
  // the email may have gone out since; the quote learns it when someone looks
  const status = await call('pranele_travel.sending.refresh_sent_status', {
    doctype: 'Travel Quote',
    name,
  }).catch(() => 'Queued')
  return status === 'Queued' ? quote : get('Travel Quote', name)
}

async function loadTrip(kind, name) {
  const statuses = loadTypes()
  const record = await get(KINDS[kind], name)
  let [lead, deal, trip] = [null, null, null]
  if (kind === 'enquiry') {
    lead = record
    const next = record.converted && (await first('CRM Deal', { lead: name }))
    if (next) deal = await get('CRM Deal', next)
  } else if (kind === 'request') deal = record
  else {
    trip = record
    deal = await get('CRM Deal', record.deal)
  }
  if (deal && !trip) {
    const next = await first('Trip', { deal: deal.name }, 'creation desc')
    if (next) trip = await get('Trip', next)
  }
  const [contacts, quote] = deal
    ? await Promise.all([
        call('crm.fcrm.doctype.crm_deal.api.get_deal_contacts', {
          name: deal.name,
        }),
        loadQuote(deal.name),
      ])
    : [[], null]
  return { lead, deal, trip, quote, contacts, statuses: await statuses }
}

const KEYS = {
  'CRM Lead': 'lead',
  'CRM Deal': 'deal',
  Trip: 'trip',
  'Travel Quote': 'quote',
}

/**
 * One trip with its records, and the saves the page makes. Saves run one after
 * another, so two fields left quickly can't overtake each other. A save rejects
 * when the server refuses it.
 */
export function useTrip(kind, name) {
  const page = useCard(() => loadTrip(kind, name))
  const saving = ref(0)
  let queue = Promise.resolve()

  function run(work) {
    saving.value++
    const mine = queue.then(work).finally(() => saving.value--)
    queue = mine.catch(() => {})
    return mine
  }
  const keep = (doc) => {
    page.data = { ...page.data, [KEYS[doc.doctype]]: doc }
    return doc
  }

  return {
    page,
    saving,
    run,
    setFields: (doc, fieldname) =>
      run(async () =>
        keep(
          await call('frappe.client.set_value', {
            doctype: doc.doctype,
            name: doc.name,
            fieldname,
          }),
        ),
      ),
    /** `change` gets the record as it is when its turn comes. */
    saveDoc: (key, change) =>
      run(async () =>
        keep(await call('frappe.client.save', { doc: change(page.data[key]) })),
      ),
    reloadTrip: () =>
      run(async () => keep(await get('Trip', page.data.trip.name))),
    reloadQuote: () =>
      run(async () => {
        const quote = await loadQuote(page.data.deal.name)
        page.data = { ...page.data, quote }
      }),
  }
}

export const convertLead = (lead) =>
  call('crm.fcrm.doctype.crm_lead.crm_lead.convert_to_deal', {
    lead,
    deal: {},
  })

const about = (quote) => ({ doctype: 'Travel Quote', name: quote.name })
export const sendQuote = (quote) =>
  call('pranele_travel.sending.send_to_client', about(quote))
export const newVersion = (quote) =>
  call(
    'pranele_travel.pranele_travel.doctype.travel_quote.travel_quote.new_version',
    { quote: quote.name },
  )
export const fillFromPackage = (quote, chosen) =>
  call('pranele_travel.packages.fill_quote', {
    quote: quote.name,
    package: chosen,
  })

export const loadPackages = () =>
  list(
    'Tour Package',
    [
      'name',
      'package_name',
      'destination',
      'nights',
      'pricing',
      'price_per_person',
    ],
    { active: 1 },
    { order_by: 'package_name asc' },
  )

/** The names of the suppliers on a quote's lines. */
export async function loadSuppliers(lines) {
  const names = [...new Set(lines.map((line) => line.supplier).filter(Boolean))]
  if (!names.length) return {}
  const rows = await list('Travel Supplier', ['name', 'supplier_name'], {
    name: ['in', names],
  })
  return Object.fromEntries(rows.map((row) => [row.name, row.supplier_name]))
}
