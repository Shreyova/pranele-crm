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

export const statusWord = (doctype, status) =>
  __(WORDS[doctype]?.[status] || status || '')
