// One set of stage names. A status keeps its own name on the server, and is
// shown as the board names that stage. One an agency added is shown as it is.
const WORDS = {
  'CRM Lead': { New: 'New enquiry' },
  'CRM Deal': {
    New: 'Planning',
    Quoted: 'Quote sent',
    Won: 'Confirmed',
    Lost: 'Did not go ahead',
  },
  Trip: { Planned: 'Confirmed', 'Under way': 'Travelling', Completed: 'Done' },
}

// The lists a status is picked from, and the records they are for.
const STATUS_LISTS = {
  'CRM Lead Status': 'CRM Lead',
  'CRM Deal Status': 'CRM Deal',
}
export const isStatusList = (doctype) => doctype in STATUS_LISTS

/** What to show for an option of a link field; only statuses have a word. */
export const optionWord = (linkedDoctype, label) =>
  isStatusList(linkedDoctype)
    ? statusWord(STATUS_LISTS[linkedDoctype], label)
    : label

/** A Select's options as { label, value }, a status by its word. */
export const selectWords = (doctype, fieldname, options) =>
  (options || []).map((option) => {
    const { label, value } =
      typeof option === 'object' ? option : { label: option, value: option }
    return {
      label: fieldname === 'status' ? statusWord(doctype, value) : label,
      value,
    }
  })

export const statusWord = (doctype, status) =>
  __(WORDS[doctype]?.[status] || status || '')
