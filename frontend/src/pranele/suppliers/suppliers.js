import { looksLikeEmail, looksLikeNumber } from '../enquiry/enquiry'

/** The supplier types, each with its colour. */
export const TYPES = {
  Hotel: 'blue',
  Homestay: 'teal',
  Resort: 'violet',
  Taxi: 'amber',
  Guide: 'green',
  Activity: 'orange',
  Restaurant: 'pink',
  Other: 'gray',
}
export const DOCUMENT_TYPES = [
  'Trade licence',
  'GST certificate',
  'FSSAI licence',
  'Vehicle RC',
  'Vehicle insurance',
  'Driving licence',
  'Guide licence',
  'ID proof',
  'Other',
]

// Labels are translated where they are shown: this file loads with the menu,
// before the translations do.
export const CONTACT_FIELDS = [
  ['contact_person', 'Contact person'],
  ['phone', 'Phone'],
  ['whatsapp', 'WhatsApp number'],
  ['email', 'Email'],
  ['address', 'Address'],
  ['city', 'Place'],
  ['district', 'District'],
  ['state', 'State'],
]
/** Only agency owners may read these; GST is open to all. */
export const PAYMENT_FIELDS = [
  ['bank_account_name', 'Account name'],
  ['bank_account_number', 'Account number'],
  ['bank_ifsc', 'IFSC'],
  ['upi_id', 'UPI ID'],
]

const typeKey = (type) => `Suppliers:${type}`

/**
 * The menu's groups with the types under "All suppliers", each with how many
 * active suppliers it has. A type without any is left out.
 */
export function withTypes(groups, suppliers) {
  const items = Object.keys(TYPES)
    .map((type) => ({
      key: typeKey(type),
      label: type,
      indent: true,
      count: suppliers.filter((row) => row.active && row.supplier_type === type)
        .length,
      to: { name: 'Suppliers', query: { type } },
    }))
    .filter((item) => item.count)
  return groups.map((group) => ({
    ...group,
    items: group.items.flatMap((item) =>
      item.key === 'Suppliers' ? [item, ...items] : [item],
    ),
  }))
}

/** The type item a page belongs to, or '' when it is not a list of one type. */
export const typeKeyOf = (route) =>
  route.name === 'Suppliers' && TYPES[route.query.type]
    ? typeKey(route.query.type)
    : ''

const digits = (text) => (text || '').replace(/\D/g, '')

export function filterSuppliers(
  rows,
  { type, active, district, state, search },
) {
  const words = (search || '').trim().toLowerCase()
  const number = /^[+\d\s\-()]+$/.test(words) ? digits(words) : ''
  const found = (row) =>
    !words ||
    [row.supplier_name, row.city].some((text) =>
      (text || '').toLowerCase().includes(words),
    ) ||
    Boolean(
      number &&
        [row.phone, row.whatsapp].some((phone) =>
          digits(phone).includes(number),
        ),
    )
  return rows.filter(
    (row) =>
      (!type || row.supplier_type === type) &&
      (!active || Boolean(row.active) === (active === 'active')) &&
      (!district || row.district === district) &&
      (!state || row.state === state) &&
      found(row),
  )
}

/** Each value of a field once, in order, for a filter. */
export const valuesOf = (rows, field) =>
  [...new Set(rows.map((row) => row[field]).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b),
  )

export const isExpired = (document, today) =>
  Boolean(document.valid_till && document.valid_till < today)

/** How many documents each supplier has, and if one is out of date. */
export function documentCounts(documents, today) {
  const counts = {}
  for (const document of documents) {
    const own = (counts[document.parent] ??= { count: 0, expired: false })
    own.count += 1
    own.expired ||= isExpired(document, today)
  }
  return counts
}

export const chatLink = (whatsapp) =>
  digits(whatsapp) ? `https://wa.me/${digits(whatsapp)}` : ''

/** All but the last four, so an account can be told apart but not read. */
export function masked(number) {
  const text = number || ''
  return text.length > 4 ? '•'.repeat(text.length - 4) + text.slice(-4) : text
}

/** An attachment can only be opened from here if it is a file or a web page. */
export const fileLink = (url) =>
  /^(\/(private\/)?files\/|https?:\/\/)/.test(url || '') ? url : ''

export const FORM_FIELDS = [
  'supplier_name',
  'supplier_type',
  'active',
  ...CONTACT_FIELDS.map(([field]) => field),
  'gst_number',
  ...PAYMENT_FIELDS.map(([field]) => field),
  'notes',
]
export const formOf = (supplier) =>
  Object.fromEntries(
    FORM_FIELDS.map((field) => [
      field,
      field === 'active'
        ? Boolean(supplier?.active ?? 1)
        : supplier?.[field] || '',
    ]),
  )

/** What the form changed, as the server wants it. */
export function changesIn(form, before) {
  const clean = (value) =>
    typeof value === 'boolean' ? Number(value) : value.trim()
  return Object.fromEntries(
    FORM_FIELDS.filter(
      (field) => clean(form[field]) !== clean(before[field]),
    ).map((field) => [field, clean(form[field])]),
  )
}

/** What stops a save. */
export function errorsIn(form) {
  const errors = {}
  if (!form.supplier_name.trim()) errors.supplier_name = __('Enter a name')
  if (!form.supplier_type) errors.supplier_type = __('Choose a type')
  return errors
}

/** What looks wrong but can still be saved. */
export function warningsIn(form) {
  const warnings = {}
  for (const field of ['phone', 'whatsapp']) {
    const number = form[field].trim()
    if (number && !looksLikeNumber(number)) {
      warnings[field] = __('Check the number')
    }
  }
  if (
    !warnings.whatsapp &&
    form.whatsapp.trim() &&
    !/^\+/.test(form.whatsapp.trim())
  ) {
    warnings.whatsapp = __('Start with the country code, such as +91')
  }
  if (form.email.trim() && !looksLikeEmail(form.email)) {
    warnings.email = __('Check the email')
  }
  if (form.bank_ifsc.trim() && form.bank_ifsc.trim().length !== 11) {
    warnings.bank_ifsc = __('An IFSC has 11 characters')
  }
  return warnings
}
