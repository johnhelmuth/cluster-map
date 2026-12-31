<script setup lang="ts">

import type {SearchResult} from "minisearch";
import type {CmdReturnTypes} from "~/stores/commands/commandTypes";

const props = defineProps<{
  commandResult?: SearchResult,
  result: CmdReturnTypes;
  open?: boolean;
}>();

const emit = defineEmits<{
  close: [],
}>()

const setFocus = ref(true);

watch(() => props.open, (openVal: boolean) => {
  if (cmdOutputEl.value) {
    if (openVal) {
      setFocus.value = true;
      cmdOutputEl.value.showModal();
    } else {
      cmdOutputEl.value.close();
      setFocus.value = false;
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
               :is="toRaw(commandResult.cmdDef.component)"
               :result="result"
               :set-focus="setFocus"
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