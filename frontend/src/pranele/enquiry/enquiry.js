import { dayjs } from 'frappe-ui'

// Used until the list of countries has loaded, or if it can't be.
export const INDIA = { name: 'India', code: '+91' }

export const emptyEnquiry = ({ country = INDIA.name, owner = '' } = {}) => ({
  country,
  mobile_no: '',
  first_name: '',
  last_name: '',
  destination: '',
  travel_from: '',
  travel_to: '',
  adults: 2,
  children: 0,
  budget: '',
  source: '',
  organization: '',
  email: '',
  lead_owner: owner,
  lead_temperature: '',
})

/** The countries that have a dialling code, by name. */
export function dialCodes(countries) {
  return Object.entries(countries || {})
    .filter(([, country]) => country.isd)
    .map(([name, country]) => ({
      name,
      code: country.isd.replace(/\s/g, ''), // Frappe has "+ 345"
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export const codeOf = (codes, country) =>
  codes.find((entry) => entry.name === country)?.code || ''

/** The number with its country code. One typed with its own code keeps that. */
export function fullNumber(typed, code) {
  const number = typed.trim()
  if (!number) return ''
  if (number.startsWith('+')) return number
  if (number.startsWith('00')) return `+${number.slice(2)}`
  return `${code} ${number.replace(/^0/, '')}`.trim()
}

const digits = (text) => text.replace(/\D/g, '')

/** A likely phone number: Indian ones have 10 digits, no country's has over 15. */
export function looksLikeNumber(number) {
  if (!/^[+\d][\d\s\-().]*$/.test(number)) return false
  const all = digits(number)
  if (number.startsWith(INDIA.code)) return all.length === 12
  return all.length >= 7 && all.length <= 15
}

export const looksLikeEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

/** The one problem that stops a save. */
export const errorsIn = (form) =>
  form.first_name.trim() ? {} : { first_name: __('Enter a first name') }

/** What looks wrong but can still be saved. */
export function warningsIn(form, { code, today }) {
  const warnings = {}
  const number = fullNumber(form.mobile_no, code)
  const email = form.email.trim()

  if (!number && !email) {
    warnings.mobile_no = __('Add a mobile number or email')
  } else if (number && !looksLikeNumber(number)) {
    warnings.mobile_no = __('Check the number')
  }
  if (email && !looksLikeEmail(email)) warnings.email = __('Check the email')
  if (form.travel_from && form.travel_from < today) {
    warnings.travel_from = __('Start date is in the past')
  }
  if (form.travel_from && form.travel_to && form.travel_to < form.travel_from) {
    warnings.travel_to = __('End date must be after start date')
  }
  return warnings
}

/** The nights between two dates, or 0 when there are none to show. */
export function nightsBetween(from, to) {
  if (!from || !to) return 0
  return Math.max(dayjs(to).diff(dayjs(from), 'day'), 0)
}

/** Keeps what can be part of an amount, so "1,50,000" can be typed as it is said. */
export const amountText = (text) => String(text ?? '').replace(/[^\d.,]/g, '')

/** The CRM Lead to create. Empty fields are left out, so the server's defaults apply. */
export function toLead(form, code) {
  const lead = {
    ...form,
    country: '', // only says which code the number gets
    mobile_no: fullNumber(form.mobile_no, code),
    budget: parseFloat(form.budget.replace(/,/g, '')) || '',
  }
  const filled = Object.entries(lead)
    .map(([key, value]) => [
      key,
      typeof value === 'string' ? value.trim() : value,
    ])
    .filter(([, value]) => value !== '' && value != null)
  return { doctype: 'CRM Lead', ...Object.fromEntries(filled) }
}

/** The server's own words, without the markup it puts around names. */
export function serverMessage(
  error,
  otherwise = __('The enquiry could not be saved. Try again.'),
) {
  const messages = error?.messages?.length ? error.messages : [error?.message]
  const text = messages
    .filter(Boolean)
    .map((message) => String(message).replace(/<[^>]*>/g, ''))
    .join('\n')
  return text || otherwise
}
