<!-- Ask Pranele: the travel assistant, in its own panel beside the page. The
     chat itself is CRM's (FlowChat), as it is on Home and in search. -->
<template>
  <aside
    class="agent flex flex-col overflow-hidden rounded-6 bg-surface-base"
    :aria-label="__('Ask Pranele')"
    @keydown.esc="onEscape"
  >
    <header class="flex h-12 shrink-0 items-center gap-2 border-b pl-4 pr-2">
      <span class="orb" aria-hidden="true" />
      <h2 class="flex-1 text-base-medium text-ink-gray-9">
        {{ __('Ask Pranele') }}
      </h2>
      <ChatHistory />
      <Button
        variant="ghost"
        icon="lucide-plus"
        :tooltip="__('New chat')"
        :aria-label="__('New chat')"
        @click="startAgain"
      />
      <Button
        variant="ghost"
        icon="lucide-x"
        :tooltip="__('Close')"
        :aria-label="__('Close')"
        @click="agentOpen = false"
      />
    </header>

    <div
      ref="log"
      class="min-h-0 flex-1 overflow-y-auto p-4"
      aria-live="polite"
    >
      <template v-if="!asked">
        <p class="text-lg-medium text-ink-gray-9">
          {{ __('What can I do for you?') }}
        </p>
        <p class="mt-1 text-p-base text-ink-gray-6">
          {{ __('I ask you before I change or send anything.') }}
        </p>
        <ul class="mt-4 flex flex-col gap-2">
          <li v-for="task in tasks" :key="task.label">
            <button type="button" class="task" @click="send(task.ask)">
              <span
                class="flex size-8 shrink-0 items-center justify-center rounded-4"
                :style="{
                  color: `var(--pranele-status-${task.hue})`,
                  background: `var(--pranele-status-${task.hue}-soft)`,
                }"
              >
                <span :class="task.icon" class="size-4" aria-hidden="true" />
              </span>
              <span class="min-w-0">
                <span class="block text-base-medium text-ink-gray-9">
                  {{ task.label }}
                </span>
                <span class="block text-p-sm text-ink-gray-6">
                  {{ task.ask }}
                </span>
              </span>
            </button>
          </li>
        </ul>
      </template>
      <template v-else>
        <div v-for="(turn, i) in askFlow.earlier" :key="i" class="mb-5">
          <p class="question">{{ turn.question }}</p>
          <FlowAnswer :text="turn.answer" class="mt-3" />
        </div>
        <p v-if="askFlow.question" class="question">{{ askFlow.question }}</p>
        <FlowAnswer v-if="askFlow.answer" :text="askFlow.answer" class="mt-3" />
        <AnswerActions
          v-if="askFlow.status === 'answered' && askFlow.answer"
          @send="send"
        />
        <ApprovalCards
          v-if="askFlow.status === 'needs_you' && askFlow.approval"
          @ask-changes="askForChanges"
          @review="review"
        />
        <p
          v-if="['working', 'loading'].includes(askFlow.status)"
          role="status"
          class="mt-3 flex items-center gap-2 text-base text-ink-gray-6"
        >
          <span
            class="lucide-loader-circle size-4 animate-spin"
            aria-hidden="true"
          />
          {{ askFlow.label || __('Working') }}
        </p>
        <!-- an approval the card can't show: a form or a password -->
        <div
          v-if="askFlow.status === 'needs_you' && !askFlow.approval"
          class="note waiting"
        >
          <span class="flex-1">{{ __('I need your answer to go on.') }}</span>
          <Button :label="__('Review')" @click="review" />
        </div>
        <div v-if="askFlow.status === 'error'" role="alert" class="note failed">
          <div class="min-w-0 flex-1">
            <p>{{ failure.message }}</p>
            <details v-if="failure.details && isManager()" class="mt-1 text-sm">
              <summary class="cursor-pointer">{{ __('Details') }}</summary>
              <p class="mt-1 break-words">{{ failure.details }}</p>
            </details>
          </div>
          <Button :label="__('Try again')" @click="tryAgain" />
        </div>
      </template>
    </div>

    <form class="shrink-0 border-t p-3" @submit.prevent="submit">
      <p v-if="record" class="mb-2 flex items-center gap-1 text-sm">
        <span class="about truncate rounded-full px-2 py-0.5">
          {{ __('About what is on this page') }}
        </span>
      </p>
      <div class="flex items-end gap-2">
        <label for="ask-pranele" class="sr-only">{{ __('Ask Pranele') }}</label>
        <textarea
          id="ask-pranele"
          ref="box"
          v-model="message"
          rows="2"
          class="box min-w-0 flex-1 resize-none rounded-4 border bg-surface-base px-3 py-2 text-p-base text-ink-gray-9"
          :placeholder="
            changing ? __('What should I change?') : __('Ask or tell me to do…')
          "
          @keydown.enter="onEnter"
        />
        <Button
          v-if="askFlow.status === 'working'"
          icon="lucide-square"
          :aria-label="__('Stop')"
          @click="stop"
        />
        <Button
          v-else
          type="submit"
          variant="solid"
          icon="lucide-arrow-up"
          :aria-label="__('Send')"
          :disabled="!message.trim()"
        />
      </div>
    </form>
  </aside>
</template>

<script setup>
import AnswerActions from '@/components/FlowChat/AnswerActions.vue'
import ApprovalCards from '@/components/FlowChat/ApprovalCards.vue'
import ChatHistory from '@/components/FlowChat/ChatHistory.vue'
import FlowAnswer from '@/components/FlowChat/FlowAnswer.vue'
import {
  answerApproval,
  ask,
  askFlow,
  newChat,
  openInFlow,
  retry,
  setAskFlowSocket,
  stop,
} from '@/components/FlowChat/askFlow'
import { globalStore } from '@/stores/global'
import { usersStore } from '@/stores/users'
import { Button } from 'frappe-ui'
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useRoute } from 'vue-router'
import { serverMessage } from '../enquiry/enquiry'
import { notify } from '../trip/notify'
import { agentTasks, pageRecord } from './agent'
import { agentOpen } from './agentPanel'
import { plainError } from './errors'
import { startTravelChat } from './startTravelChat'

setAskFlowSocket(globalStore().$socket)

const route = useRoute()
const { isManager } = usersStore()
const failure = computed(() => plainError(askFlow.error))
const record = computed(() => pageRecord(route))
const tasks = computed(() => agentTasks(record.value))
const asked = computed(() => Boolean(askFlow.session || askFlow.question))

const box = useTemplateRef('box')
const log = useTemplateRef('log')
const focus = () => nextTick(() => box.value?.focus({ preventScroll: true }))
onMounted(focus)
watch(
  () => [askFlow.question, askFlow.answer, askFlow.status],
  () => nextTick(() => log.value?.scrollTo({ top: asked.value ? 1e6 : 0 })),
)

const message = ref('')
const changing = ref(null) // the change waiting for approval that gets an answer
watch(
  () => askFlow.approval,
  (approval) => !approval && (changing.value = null),
)

// a follow-up is about the page it is asked on, which may be another one by now
function send(text) {
  const followUp = Boolean(askFlow.session)
  if (followUp && record.value) {
    askFlow.context = record.value
    askFlow.useContext = true
  } else if (followUp) askFlow.useContext = false
  ask(text, { context: record.value, followUp, start: startTravelChat })
}
async function submit() {
  const text = message.value.trim()
  if (!text || askFlow.status === 'working') return
  if (changing.value) {
    try {
      await answerApproval(changing.value, text)
    } catch (error) {
      return notify.error(
        serverMessage(error, __('Your answer could not be sent.')),
      )
    }
    changing.value = null
  } else send(text)
  message.value = ''
}
function onEnter(event) {
  if (event.shiftKey || event.isComposing) return
  event.preventDefault()
  submit()
}
function askForChanges(id) {
  changing.value = id
  focus()
}
const tryAgain = () =>
  retry({ context: askFlow.context, start: startTravelChat })
// Flow's own panel shows what this one can't, so it takes this one's place
function review() {
  agentOpen.value = false
  openInFlow()
}
function startAgain() {
  newChat()
  focus()
}
function onEscape(event) {
  if (event.defaultPrevented) return
  event.stopPropagation()
  if (changing.value) changing.value = null
  else agentOpen.value = false
}
</script>

<style scoped>
.agent {
  width: 380px;
  flex: none;
  box-shadow: var(--pranele-shadow-panel);
}
/* too narrow to stand beside the page: over it */
@media (max-width: 1279px) {
  .agent {
    position: fixed;
    z-index: 30;
    top: calc(var(--pranele-size-header) + 4px);
    right: 8px;
    bottom: 8px;
    width: min(380px, calc(100vw - 16px));
    box-shadow: var(--pranele-shadow-pop);
  }
}
.orb {
  width: 20px;
  height: 20px;
  flex: none;
  border-radius: 50%;
  background: conic-gradient(
    from 210deg,
    var(--pranele-ai-1),
    var(--pranele-ai-2),
    var(--pranele-ai-3),
    var(--pranele-ai-4),
    var(--pranele-ai-1)
  );
}
.task {
  display: flex;
  width: 100%;
  align-items: flex-start;
  gap: 12px;
  padding: 10px;
  text-align: left;
  border: 1px solid var(--pranele-border);
  border-radius: 10px;
}
.task:hover {
  background: var(--pranele-surface-hover);
}
.task:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--pranele-focus);
}
.question {
  width: fit-content;
  max-width: 90%;
  margin-left: auto;
  padding: 8px 12px;
  border-radius: 12px;
  font-size: 14px;
  white-space: pre-line;
  overflow-wrap: anywhere;
  color: var(--pranele-accent-text);
  background: var(--pranele-accent-soft);
}
.about {
  color: var(--pranele-accent-text);
  background: var(--pranele-accent-soft);
}
.note {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 14px;
}
.waiting {
  color: var(--pranele-status-amber);
  background: var(--pranele-status-amber-soft);
}
.failed {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
</style>
