<!-- The period and the person the reports are about, with CRM's own choices. -->
<template>
  <div class="flex flex-wrap items-center gap-2">
    <Dropdown
      v-if="!custom"
      :options="options"
      :button="{
        label: __(preset),
        variant: 'outline',
        iconLeft: 'lucide-calendar',
        iconRight: 'lucide-chevron-down',
        'aria-label': `${__('Period')}: ${__(preset)}`,
      }"
    />
    <DateRangePicker
      v-else
      ref="picker"
      class="!w-60"
      variant="outline"
      :modelValue="filters.period ? parseDateRange(filters.period) : []"
      :placeholder="__('Period')"
      :formatter="formatRange"
      @change="pickRange"
    />
    <Link
      v-if="people.length > 1"
      class="w-44"
      variant="outline"
      doctype="User"
      :value="filters.user && getUser(filters.user).full_name"
      :filters="{ name: ['in', people], ignore_user_type: 1 }"
      :placeholder="__('Sales User')"
      :hideMe="true"
      @change="(user) => $emit('change', { user: user || null })"
    >
      <template #prefix>
        <UserAvatar
          v-if="filters.user"
          class="mr-2"
          :user="filters.user"
          size="sm"
        />
      </template>
      <template #item-prefix="{ option }">
        <UserAvatar class="mr-2" :user="option.value" size="sm" />
      </template>
      <template #item-label="{ option }">
        {{ getUser(option.value).full_name }}
      </template>
    </Link>
  </div>
</template>

<script setup>
import Link from '@/components/Controls/Link.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { usersStore } from '@/stores/users'
import {
  formatRange,
  formatter,
  getLastXDays,
  parseDateRange,
} from '@/utils/dashboard'
import { DateRangePicker, Dropdown } from 'frappe-ui'
import { nextTick, ref } from 'vue'

defineProps({
  filters: { type: Object, required: true }, // { period, user }
  people: { type: Array, required: true }, // whose numbers can be picked
})
const emit = defineEmits(['change'])

const { getUser } = usersStore()
const preset = ref('Last 30 Days')
const custom = ref(false)
const picker = ref(null)

const options = [
  ...[7, 30, 60, 90].map((days) => ({
    label: __(`Last ${days} Days`),
    onClick: () => pickDays(days),
  })),
  {
    label: __('Custom Range'),
    onClick: async () => {
      custom.value = true
      await nextTick()
      picker.value?.open()
    },
  },
]

function pickDays(days) {
  preset.value = `Last ${days} Days`
  emit('change', { period: getLastXDays(days) })
}

function pickRange(range) {
  custom.value = false
  if (!parseDateRange(range)[1]) return pickDays(30)
  preset.value = formatter(range)
  emit('change', { period: range })
}
</script>
