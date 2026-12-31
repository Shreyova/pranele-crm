import { call } from 'frappe-ui'
import { ref } from 'vue'
import { INDIA, dialCodes } from './enquiry'

export const newEnquiryOpen = ref(false)

/** What the next new enquiry starts with, such as a client's name and number. */
export const enquiryStart = ref({})

export function openNewEnquiry(start = {}) {
  enquiryStart.value = start
  newEnquiryOpen.value = true
}

/** Goes up by one with each saved enquiry: watch it to load a list again. */
export const enquiriesSaved = ref(0)

export const codes = ref([INDIA])

let loading = null
/** Frappe's own list of countries, read once. */
export function loadCodes() {
  loading ??= call('frappe.geo.country_info.get_country_timezone_info')
    .then(({ country_info }) => {
      const found = dialCodes(country_info)
      if (found.length) codes.value = found
    })
    .catch((error) => {
      console.error('Country codes failed to load', error)
      loading = null // try again the next time the sheet opens
    })
}
