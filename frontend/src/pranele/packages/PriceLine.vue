<template>
  <span>
    {{
      isFixed(item)
        ? __('{0} per person', [
            fullMoney(item.price_per_person || 0, currency),
          ])
        : __('From supplier rates')
    }}
  </span>
</template>

<script setup>
import { fullMoney } from '../today/today'
import { isFixed } from './packages'

defineProps({ item: { type: Object, required: true } })
const currency = window.sysdefaults?.currency || 'INR'
</script>
