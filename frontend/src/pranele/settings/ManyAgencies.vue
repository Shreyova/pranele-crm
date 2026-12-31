<!-- For a Pranele admin: no agency is their own. -->
<template>
  <div class="flex flex-col items-start gap-3 text-base text-ink-gray-7">
    {{ __('You look after several agencies. Open one from the list.') }}
    <Button :label="__('All agencies')" :route="{ name: 'Agencies' }" />
  </div>
</template>

<script setup>
import { Button } from 'frappe-ui'
</script>
