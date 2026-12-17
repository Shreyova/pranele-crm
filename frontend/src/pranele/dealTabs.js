import Icon from '@/components/Icon.vue'
import { dealTabs } from './pages'
import { h, markRaw } from 'vue'

// The trip request page's extra tabs, in the shape Deal.vue's tabs take.
export const dealTravelTabs = dealTabs.map((tab) => ({
  name: tab.name,
  value: tab.name.toLowerCase().replace(/\s+/g, '-'),
  label: __(tab.name),
  iconLeft: markRaw({
    render: () => h(Icon, { icon: tab.icon, class: 'size-4' }),
  }),
}))
