/** "5N / 6D" */
export const lengthOf = (nights) => `${nights || 0}N / ${(nights || 0) + 1}D`

export const isFixed = (item) => item.pricing === 'Fixed price'

export function filterPackages(rows, { search = '', active = '' }) {
  const words = search.trim().toLowerCase()
  return rows.filter(
    (row) =>
      (!active || Boolean(row.active) === (active === 'active')) &&
      [row.package_name, row.destination].some((text) =>
        (text || '').toLowerCase().includes(words),
      ),
  )
}

/** Each package with how many quotes use it and how many days it has. */
export const withCounts = (packages, quotes, days) =>
  packages.map((row) => ({
    ...row,
    quotes: quotes.filter((quote) => quote.package === row.name).length,
    days: days.filter((day) => day.parent === row.name).length,
  }))

export const emptyDay = () => ({ doctype: 'Package Day' })

/** The days of a new package. The server counts nights as one less than days. */
export const daysFor = (nights) =>
  Array.from({ length: nights + 1 }, (_, index) => ({
    ...emptyDay(),
    day_number: index + 1,
  }))

const inOrder = (rows) => rows.map((row, index) => ({ ...row, idx: index + 1 }))
const numbered = (days) =>
  inOrder(days).map((day) => ({ ...day, day_number: day.idx }))

export const addDay = (doc) => ({
  ...doc,
  days: numbered([...(doc.days || []), emptyDay()]),
})
export const setDay = (doc, name, values) => ({
  ...doc,
  days: doc.days.map((day) =>
    day.name === name ? { ...day, ...values } : day,
  ),
})

/** What is included on a day moves with the day. */
export function moveDay(doc, name, step) {
  const from = doc.days.findIndex((day) => day.name === name)
  const to = from + step
  if (from < 0 || to < 0 || to >= doc.days.length) return doc
  const days = [...doc.days]
  days.splice(to, 0, ...days.splice(from, 1))
  const swapped = { [from + 1]: to + 1, [to + 1]: from + 1 }
  return {
    ...doc,
    days: numbered(days),
    inclusions: (doc.inclusions || []).map((row) => ({
      ...row,
      day: swapped[row.day] || row.day,
    })),
  }
}

export const includedOn = (doc, name) => {
  const number = doc.days.findIndex((day) => day.name === name) + 1
  return (doc.inclusions || []).filter((row) => row.day === number)
}
export function removeDay(doc, name) {
  const number = doc.days.findIndex((day) => day.name === name) + 1
  return {
    ...doc,
    days: numbered(doc.days.filter((day) => day.name !== name)),
    inclusions: (doc.inclusions || []).map((row) => ({
      ...row,
      day: row.day > number ? row.day - 1 : row.day,
    })),
  }
}

/** One inclusion added (no name), changed or (`values` null) removed. */
export function withInclusion(doc, name, values) {
  const rows = doc.inclusions || []
  const next = !name
    ? [...rows, { doctype: 'Package Inclusion', ...values }]
    : rows.flatMap((row) => {
        if (row.name !== name) return [row]
        return values ? [{ ...row, ...values }] : []
      })
  return { ...doc, inclusions: inOrder(next) }
}

/** What is included, by day; what is for the whole trip (day 0) comes first. */
export function byDay(inclusions = []) {
  const days = [...new Set(inclusions.map((row) => row.day || 0))]
  return days
    .sort((a, b) => a - b)
    .map((day) => ({
      day,
      rows: inclusions.filter((row) => (row.day || 0) === day),
    }))
}
