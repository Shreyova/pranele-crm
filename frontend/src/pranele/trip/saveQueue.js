import { ref } from 'vue'

/**
 * Runs saves one after another, so two fields left quickly can't overtake each
 * other. `run` rejects when its own work fails; the ones after it still run.
 * `runIfSaved` waits like the others, but gives up when one before it failed:
 * what goes to the client must have every change in it.
 */
export function saveQueue() {
  const saving = ref(0)
  let queue = Promise.resolve()
  let failed = false

  function run(work) {
    if (!saving.value) failed = false
    saving.value++
    const mine = queue
      .then(work)
      .catch((error) => {
        failed = true
        throw error
      })
      .finally(() => saving.value--)
    queue = mine.catch(() => {})
    return mine
  }
  const runIfSaved = (work) =>
    run(() => {
      if (failed) {
        throw new Error(
          __('A change was not saved, so this was not done. Try again.'),
        )
      }
      return work()
    })
  return { saving, run, runIfSaved }
}
