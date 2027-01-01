<!-- Back to the page someone came from, or to the list this record is in. -->
<template>
  <Button
    variant="ghost"
    iconLeft="lucide-chevron-left"
    :label="back.label"
    @click="back.history ? router.back() : router.push({ name: back.route })"
  />
</template>

<script setup>
import { Button } from 'frappe-ui'
import { useRouter } from 'vue-router'
import { backTo } from './linked'

const props = defineProps({
  list: { type: Object, required: true }, // { label, route }
})
const router = useRouter()
const before = window.history.state?.back
const back = backTo(before ? router.resolve(before) : null, props.list)
</script>
