import { getMeta } from '@/stores/meta'
import { computed } from 'vue'

/** The kinds of service a doctype has, as choices; `known` until they load. */
export function useServiceTypes(doctype, known) {
  const { doctypeMeta } = getMeta(doctype)
  return computed(() => {
    const field = doctypeMeta.value?.fields?.find(
      ({ fieldname }) => fieldname === 'service_type',
    )
    const options = field?.options
    const values = (
      typeof options === 'string'
        ? options.split('\n')
        : (options || []).map((option) => option.value ?? option)
    ).filter(Boolean)
    return (values.length ? values : [known]).map((value) => ({
      label: __(value),
      value,
    }))
  })
}
