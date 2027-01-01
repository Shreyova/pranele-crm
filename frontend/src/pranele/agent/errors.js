// What the AI service says when it fails, and what to tell a person instead.
const KNOWN = [
  {
    signs: /flow (agent|model)/i,
    says: () =>
      __(
        'Ask Pranele is not set up yet. Please ask your admin to connect an AI model.',
      ),
  },
  {
    signs: /api[_ ]?key|authenticat|unauthori[sz]ed|\b40[13]\b|permission/i,
    says: () =>
      __(
        'Ask Pranele is not connected to its AI service. Please ask your admin to check the AI key.',
      ),
  },
  {
    signs: /quota|billing|credit|\b402\b/i,
    says: () =>
      __(
        'Ask Pranele has used up its AI credit. Please ask your admin to check the AI account.',
      ),
  },
  {
    signs: /rate.?limit|too many requests|overloaded|\b429\b|\b529\b/i,
    says: () =>
      __('Ask Pranele is busy right now. Please try again in a minute.'),
  },
  {
    signs: /time.?out|timed out|network|connection|fetch|\b50[0234]\b/i,
    says: () =>
      __('Ask Pranele could not be reached. Please try again in a minute.'),
  },
]
// how a message written by a program looks
const TECHNICAL =
  /\bFlow\b|\bAPI\b|\b[45]\d\d\b|_error\b|Error:|Exception|Traceback|[{}]/

/**
 * The message to show for a failed answer, with the service's own words as
 * `details` when they were replaced. A plain sentence is shown as it is.
 */
export function plainError(error) {
  const details = (error || '').trim()
  if (details && !TECHNICAL.test(details)) {
    return { message: details, details: '' }
  }
  const known = KNOWN.find(({ signs }) => signs.test(details))
  return {
    message: known
      ? known.says()
      : __('Ask Pranele could not answer that. Please try again.'),
    details,
  }
}
