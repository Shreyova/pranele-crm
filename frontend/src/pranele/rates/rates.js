export const MEAL_PLANS = [
  'EP (room only)',
  'CP (breakfast)',
  'MAP (breakfast and dinner)',
  'AP (all meals)',
]

export const PERIODS = {
  current: { hue: 'green', label: 'Current' },
  later: { hue: 'gray', label: 'Starts later' },
  ended: { hue: 'red', label: 'Ended' },
}
/** Where today is in the contract's dates; both ends count. */
export function periodOf({ valid_from, valid_to }, today) {
  if (today < valid_from) return 'later'
  return today > valid_to ? 'ended' : 'current'
}

export const withCounts = (contracts, rates, blackouts) =>
  contracts.map((row) => ({
    ...row,
    rates: rates.filter(({ parent }) => parent === row.name).length,
    blackouts: blackouts.filter(({ parent }) => parent === row.name).length,
  }))

export function filterContracts(rows, { search = '', type = '' }) {
  const words = search.trim().toLowerCase()
  return rows.filter(
    (row) =>
      (!type || row.supplier_type === type) &&
      (row.supplier_name || row.supplier || '').toLowerCase().includes(words),
  )
}

/** The rates by service, in the order `services` has; then by type and season. */
export function groupRates(rates = [], services = []) {
  const place = (service) => {
    const index = services.indexOf(service)
    return index < 0 ? services.length : index
  }
  const text = (value) => value || ''
  const names = [...new Set(rates.map((row) => row.service_type))]
  return names
    .sort((a, b) => place(a) - place(b))
    .map((service) => ({
      service,
      rows: rates
        .filter((row) => row.service_type === service)
        .sort(
          (a, b) =>
            text(a.description).localeCompare(text(b.description)) ||
            text(a.season_from).localeCompare(text(b.season_from)),
        ),
    }))
}

export const emptyRate = () => ({
  service_type: 'Room',
  description: '',
  meal_plan: '',
  season: '',
  season_from: '',
  season_to: '',
  rate: '',
})
/** A new rate with another one's values, but none of its identity. */
export const copyRate = (row) =>
  Object.fromEntries(
    Object.entries(emptyRate()).map(([field, blank]) => [
      field,
      row[field] || blank,
    ]),
  )

/** The contract with a row of one of its tables added, changed or removed. */
export function withRow(doc, table, doctype, name, values) {
  const rows = doc[table] || []
  let next
  if (!name) next = [...rows, { doctype, ...values }]
  else if (!values) next = rows.filter((row) => row.name !== name)
  else {
    next = rows.map((row) => (row.name === name ? { ...row, ...values } : row))
  }
  return { ...doc, [table]: next.map((row, i) => ({ ...row, idx: i + 1 })) }
}

/** What is wrong with a pair of dates, or '' when it can be saved. */
export function pairError(from, to, optional) {
  if (!from && !to && optional) return ''
  if (!from || !to) return __('Add both dates')
  return to < from ? __('The end is before the start') : ''
}
