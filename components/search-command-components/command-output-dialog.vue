<script setup lang="ts">

import {type RandomChoices} from "~/models/RollableTableModel";
import type {SearchResult} from "minisearch";

const props = defineProps<{
  commandResult?: SearchResult,
  result: RandomChoices;
  open?: boolean;
}>();

const emit = defineEmits<{
  close: [],
}>()

watch(() => props.open, (openVal: boolean) => {
  if (cmdOutputEl.value) {
    if (openVal) {
      console.log('command-output-dialog open property watcher, open is true.')
      cmdOutputEl.value.showModal();
    } else {
      console.log('command-output-dialog open property watcher, open is false.')
      cmdOutputEl.value.close();
    }
  }
})

function emitClose() {
  emit('close');
}
const cmdOutputEl = useTemplateRef<HTMLDialogElement>('command-output-dialog');

</script>

<template>
  <dialog
      class="command-result"
      ref="command-output-dialog"
      @close="emitClose"
  >
    <component v-if="commandResult"
               :is="toRaw(commandResult.cmdData.component)"
               :result="result"
    />
  </dialog>
</template>

<style scoped>

.command-result.active {
  display: block;
}
.command-result {
  display: none;
  --search-list-width: min(75vw, 50rem);
  width: var(--search-list-width);
  max-width: var(--search-list-width);
  max-height: calc(100vh - 8rem);
  z-index: var(--layers-search);
  background: var(--color-background-lightest);
  border: 1px solid var(--color-border);
  box-shadow:
      inset -0.2rem -0.2rem 0.2rem grey,
      inset 0.2rem 0.2rem 0.2rem lightgrey,
      .5rem .5rem .15rem var(--color-border)
  ;
  position: absolute;
  position-anchor: --search-form-input;
  position-area: bottom span-left;
  margin: 1rem 1rem 1rem 1rem;
}
</style>