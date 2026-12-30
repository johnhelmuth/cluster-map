<script setup lang="ts">

import type {RollableTableModel} from "~/models/RollableTableModel";

const props = defineProps<{
  result: RollableTableModel
}>();

function keyDown(event: KeyboardEvent) {
  const keyName = event.key;
  console.log('random-table-result keyDown() keyName', keyName);
  switch (keyName) {
    case "r":
      props.result.randomChoice();
      break;
  }
}

</script>

<template>
  <div class="rollable-table-result" @keydown="keyDown" role="dialog">
    <h2>{{ result.title }}</h2>
    <p class="table-description">{{ result.description }}</p>
    <div class="choice">
      <RandomTableChoice v-if="result.lastChoice" class="primary-choice" :table="result"/>
    </div>
    <RandomTableTree v-if="result.children" :tables="result.children"/>
  </div>
</template>

<style scoped>

.rollable-table-result {
  display: grid;
  grid-template-columns: 3rem 1fr 3rem;
  grid-template-areas: "header      header      header"
                       "description description description"
                       "choice      choice      choice"
                       "tree        tree        tree"
  ;
  align-items: center;
  background-color: var(--color-background);
  padding: 1rem;

  h2 {
    grid-area: header;
    text-align: center;
    margin-bottom: 1rem;
  }

  p {
    margin-bottom: 0.5rem;
    text-align: center;
  }

  p.table-description {
    grid-area: description;
  }

  .choice {
    grid-area: choice;

    display: grid;
    grid-template-columns: 1fr minmax(27rem, max-content) 1fr;
    grid-template-areas: "reroll choice copy";
    align-items: center;
    margin: 1rem;
  }

  .random-table-list {
    grid-area: tree;
  }
}
</style>