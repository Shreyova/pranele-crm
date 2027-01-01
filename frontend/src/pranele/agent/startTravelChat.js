import { call } from 'frappe-ui'

const AGENT = 'Pranele Travel'
const open = (args) =>
  call('frappe.flow.api.create_session', { ...args, approval_mode: 'Ask' })

/** Starts a chat with the travel agent, or with Flow's own assistant on a site
 * where the travel agent is missing. Every change is asked about first. */
export async function startTravelChat(message) {
  const { name: session } = await open({ agent: AGENT }).catch((error) => {
    if (error?.exc_type !== 'DoesNotExistError') throw error
    return open({})
  })
  await call('frappe.flow.api.run', { session, message })
  return { session }
}
