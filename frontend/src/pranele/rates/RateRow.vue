<!--
  One rate. Each field saves when it is left; a new rate (without a name) is
  saved with its button, all fields at once.
-->
<template>
  <tr>
    <td>
      <SavedField
        bare
        quiet
        type="select"
        :label="__('Service')"
        :options="serviceTypes"
        :value="row.service_type"
        :save="(service_type) => save({ service_type })"
      />
    </td>
    <td>
      <SavedField
        bare
        quiet
        :label="__('Room or vehicle type')"
        :value="row.description"
        :save="(description) => save({ description })"
      />
    </td>
    <td>
      <SavedField
        bare
        quiet
        type="select"
        :label="__('Meal plan')"
        :options="mealPlans"
        :value="row.meal_plan"
        :save="(meal_plan) => save({ meal_plan })"
      />
    </td>
    <td>
      <SavedField
        bare
        quiet
        :label="__('Season')"
        :placeholder="__('All year')"
        :value="row.season"
        :save="(season) => save({ season })"
      />
      <DatePair
        class="mt-1.5"
        optional
        :labels="[__('Season from'), __('Season to')]"
        :value="[row.season_from, row.season_to]"
        :save="
          (from, to) =>
            save({ season_from: from || null, season_to: to || null })
        "
      />
    </td>
    <td class="rate">
      <SavedField
        bare
        quiet
        type="number"
        :label="__('Rate')"
        :value="row.rate"
        :save="(rate) => save({ rate })"
      />
    </td>
    <td class="text-right"><slot /></td>
  </tr>
</template>

<script setup>
import SavedField from '../trip/SavedField.vue'
import DatePair from './DatePair.vue'
import { MEAL_PLANS } from './rates'

defineProps({
  row: { type: Object, required: true },
  serviceTypes: { type: Array, required: true },
  save: { type: Function, required: true },
})
const mealPlans = [
  { label: __('Not set'), value: '' },
  ...MEAL_PLANS.map((value) => ({ label: __(value), value })),
]
</script>

<style scoped>
td {
  padding: 6px 8px;
  vertical-align: top;
}
.rate :deep(input) {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
</style>
