/** The fields of a record as a form holds them: never null, numbers as numbers. */
export const formOf = (doc, fields) =>
  Object.fromEntries(
    Object.entries(fields).map(([field, blank]) => [
      field,
      typeof blank === 'number'
        ? Number(doc?.[field]) || 0
        : doc?.[field] ?? blank,
    ]),
  )

/** What a form would change in the record. */
export const changesOf = (form, doc, fields) => {
  const saved = formOf(doc, fields)
  return Object.fromEntries(
    Object.entries(form).filter(([field, value]) => value !== saved[field]),
  )
}

/** How the agency works, from the people it has and whether it sells packages. */
export function modeOf(people, activePackages) {
  if (people <= 1) return __('Solo')
  return activePackages
    ? __('Operator · {0} team', [people])
    : __('Agency · {0} advisors', [people])
}

export const hourOf = (hour) => `${String(hour).padStart(2, '0')}:00`

/** By position, then by name, as the pages that use them do. */
export const byPosition = (rows) =>
  [...rows].sort(
    (a, b) =>
      (a.position || 0) - (b.position || 0) || a.name.localeCompare(b.name),
  )
