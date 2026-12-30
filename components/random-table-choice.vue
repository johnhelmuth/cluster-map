<script setup lang="ts">

import type {RollableTableModel} from "~/models/RollableTableModel";

const props = defineProps<{
  table: RollableTableModel
}>();

const { copy } = useClipboard();

const isCopying = ref(false);

async function copyChoice() {
  console.log('copyChoice() click.');
  if (typeof props.table !== 'undefined' && typeof props.table.lastChoice !== 'undefined') {
    const choiceString = props.table.choiceToString(props.table.lastChoice);
    if (typeof choiceString !== 'undefined') {
      isCopying.value = true;
      await copy(choiceString);
      setTimeout(() => isCopying.value = false, 1000);
    }
  }
}

</script>

<template>
  <div>
    <button class="re-roll-button" @click="table.randomChoice()" type="button">
      <Icon name="material-symbols:refresh-rounded" mode="svg" />
    </button>
    <span v-if="table.lastChoice" class="last-choice" :class="{ copying: isCopying}" tabindex="0">
      {{ table.choiceToString(table.lastChoice)}}
    </span>
    <button v-if="table.lastChoice"
            class="copy-paste-button"
            @click="copyChoice"
            type="button"
    >
      <Icon name="material-symbols:content-copy-outline-rounded" mode="svg"/>
    </button>
  </div>
</template>

<style scoped>
div {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: subgrid;
  align-items: center;
  column-gap: 1rem;
}

div.primary-choice {
  font-size: 1.5rem;
  font-family: monospace;

  .re-roll-button, .copy-paste-button {
    font-size: inherit;
  }

  .last-choice {
    border: 1px solid var(--color-border);
    padding: .5rem;
    text-align: center;
  }
}

.re-roll-button, .copy-paste-button {

  border: none;
  font-size: 1rem;

  &:hover {
    background-color: var(--color-background-mute);
    border: 1px solid var(--color-border);
  }
}

.re-roll-button {
  justify-self: end;
}
.copy-paste-button {
  justify-self: start;
}

.copying {
  background-color: var(--color-background-mute);
}

</style>