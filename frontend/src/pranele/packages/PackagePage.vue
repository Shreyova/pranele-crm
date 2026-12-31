<!-- One package: its days, what is included and the text around it. -->
<template>
  <RecordFrame
    :page="page"
    :back="{ label: __('Packages'), route: 'Packages' }"
  >
    <template #actions>
      <span role="status" class="hidden text-sm text-ink-gray-6 sm:inline">
        {{ saving ? __('Saving…') : '' }}
      </span>
      <Button
        iconLeft="lucide-pencil"
        :label="__('Edit')"
        @click="editing = true"
      />
    </template>
    <div class="flex flex-wrap items-center gap-x-3 gap-y-2 text-base">
      <h1 class="text-2xl-semibold text-ink-gray-9">
        {{ page.data.package_name }}
      </h1>
      <span v-if="page.data.destination" class="text-ink-gray-7">
        {{ page.data.destination }}
      </span>
      <span class="text-ink-gray-7">{{ page.data.nights || 0 }}N</span>
      <PriceLine class="text-ink-gray-9" :item="page.data" />
      <Switch
        :modelValue="Boolean(page.data.active)"
        :label="__('Active')"
        @update:modelValue="setActive"
      />
    </div>
    <TabButtons
      class="self-start"
      :modelValue="tab"
      :options="[
        { label: __('Days'), value: 'days' },
        { label: __('Inclusions'), value: 'inclusions' },
        { label: __('Details'), value: 'details' },
      ]"
      @update:modelValue="(value) => router.replace({ hash: `#${value}` })"
    />
    <DaysTab v-if="tab === 'days'" :item="page.data" :save="save" />
    <InclusionsTab
      v-else-if="tab === 'inclusions'"
      :item="page.data"
      :save="save"
    />
    <TripCardBox v-else :title="__('Details')">
      <div class="grid gap-4 lg:grid-cols-2">
        <SavedField
          type="textarea"
          :label="__('Description')"
          :value="page.data.description"
          :save="(description) => save((doc) => ({ ...doc, description }))"
        />
        <SavedField
          type="textarea"
          :label="__('Not included')"
          :value="page.data.exclusions"
          :save="(exclusions) => save((doc) => ({ ...doc, exclusions }))"
        />
      </div>
    </TripCardBox>
  </RecordFrame>
  <PackageSheet
    v-if="editing"
    :item="page.data"
    :save="save"
    @close="editing = false"
  />
</template>

<script setup>
import { Button, Switch, TabButtons } from 'frappe-ui'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import RecordFrame from '../clients/RecordFrame.vue'
import { serverMessage } from '../enquiry/enquiry'
import { notify } from '../trip/notify'
import SavedField from '../trip/SavedField.vue'
import TripCardBox from '../trip/TripCardBox.vue'
import { useSavedDoc } from '../useSavedDoc'
import DaysTab from './DaysTab.vue'
import InclusionsTab from './InclusionsTab.vue'
import PackageSheet from './PackageSheet.vue'
import PriceLine from './PriceLine.vue'

const props = defineProps({ name: { type: String, required: true } })

const route = useRoute()
const router = useRouter()
const { page, saving, save } = useSavedDoc('Tour Package', props.name)

const tab = computed(() => {
  const asked = route.hash.slice(1)
  return ['inclusions', 'details'].includes(asked) ? asked : 'days'
})

const editing = ref(false)
async function setActive(on) {
  try {
    await save((doc) => ({ ...doc, active: on ? 1 : 0 }))
  } catch (error) {
    notify.error(serverMessage(error, __('The change could not be saved.')))
  }
}
</script>
