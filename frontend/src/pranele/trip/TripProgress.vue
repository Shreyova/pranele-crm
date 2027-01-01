<!-- Where the trip is between the first enquiry and the journey home, and the
     one thing to do next. -->
<template>
  <section
    class="progress flex flex-wrap items-center gap-x-4 gap-y-3 rounded-6 px-4 py-3"
    :style="{ background: `var(--pranele-status-${now.hue}-soft)` }"
    :aria-label="__('Progress')"
  >
    <p v-if="stage === 'lost'" class="text-base text-ink-gray-7">
      <StageLabel name="lost" />
    </p>
    <ol v-else class="steps flex min-w-0 flex-1 items-center">
      <li
        v-for="step in steps"
        :key="step.key"
        class="step"
        :class="step.state"
        :style="{
          '--stage': `var(--pranele-status-${step.hue})`,
          '--stage-soft': `var(--pranele-status-${step.hue}-soft)`,
        }"
        :aria-current="step.state === 'now' ? 'step' : undefined"
      >
        <span class="mark" aria-hidden="true">
          <span
            :class="step.state === 'done' ? 'lucide-check' : step.icon"
            class="size-3.5"
          />
        </span>
        <span class="name">{{ __(step.label) }}</span>
        <span v-if="step.state === 'done'" class="sr-only">
          {{ __('Done') }}
        </span>
      </li>
    </ol>
    <div v-if="next" class="next flex items-center gap-3">
      <span v-if="next.note" class="text-sm text-ink-gray-6">
        {{ next.note }}
      </span>
      <Button
        v-if="next.label && next.tab !== tab"
        variant="solid"
        iconRight="lucide-arrow-right"
        :label="next.label"
        :loading="busy"
        @click="act"
      />
    </div>
  </section>
</template>

<script setup>
import { Button } from 'frappe-ui'
import { computed } from 'vue'
import { stageOf } from '../board/board'
import StageLabel from '../board/StageLabel.vue'
import { progressSteps } from './progress'

const props = defineProps({
  stage: { type: String, required: true },
  next: { type: Object, default: null },
  tab: { type: String, default: '' },
  busy: { type: Boolean, default: false },
})
const emit = defineEmits(['convert', 'confirm', 'open'])
function act() {
  const { convert, confirm, tab } = props.next
  if (convert) emit('convert')
  else if (confirm) emit('confirm')
  else emit('open', tab)
}
const now = computed(() => stageOf(props.stage) || stageOf('new'))
const steps = computed(() => progressSteps(props.stage))
</script>

<style scoped>
.progress {
  box-shadow: var(--pranele-shadow-card);
}
.step {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--pranele-text-secondary);
  white-space: nowrap;
}
.step + .step::before {
  content: '';
  width: clamp(8px, 1.6vw, 28px);
  height: 2px;
  margin: 0 8px;
  border-radius: 2px;
  background: var(--pranele-border-strong);
}
.step.done + .step::before {
  background: var(--pranele-status-green);
}
.mark {
  display: grid;
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  place-items: center;
  border-radius: 999px;
  background: var(--pranele-surface);
}
.step.done {
  color: var(--pranele-text-secondary);
}
.step.done .mark {
  color: var(--pranele-status-green);
}
.step.now {
  font-weight: 600;
  color: var(--stage);
}
.step.now .mark {
  color: var(--pranele-surface);
  background: var(--stage);
}
/* little room: only the step it is at keeps its name */
@container trip (max-width: 1000px) {
  .step:not(.now) .name {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
}
@container trip (max-width: 640px) {
  .step + .step::before {
    width: 6px;
    margin: 0 4px;
  }
  .next {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
