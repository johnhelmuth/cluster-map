<script setup lang="ts">

import type {RandomTableModel} from "~/models/RandomTableModel";

const props = defineProps<{
  table: RandomTableModel,
  headerLevel?: number
}>()

const headerLevelC = computed(() => { return typeof props.headerLevel === "undefined" ? 2 : props.headerLevel })

const headerTag = computed(() => `h${headerLevelC.value}`)

const randomString = ref(undefined as undefined | string);

function generateRandom(t: RandomTableModel) {
  const choices = t.randomChoice();
  console.log('choices: ', choices)
  const choiceString = t.choiceToString(choices!);
  console.log('choiceString: ', choiceString)
  const allRandomStringsOnPage = document.querySelectorAll<HTMLElement>('.random-string');
  if (allRandomStringsOnPage) {
    for (const el of allRandomStringsOnPage) {
      el.innerHTML = '';
    }
  }
  randomString.value = choiceString;
}
</script>

<template>
  <div v-if="table" class="table-container" :class="(headerLevelC < 3 ? 'table-main' : '')">
    <component :is="headerTag" class="title">
      <AccordionButton v-if="headerLevelC > 2" class="accordion-button" :target-element="`.table-id-${table.id}-${headerLevelC}`" :start-accordion-open="false" />
      {{table.title}}
      <span class="random-string" :data-table-id="table.id">{{ randomString ? `: ${randomString}` : '' }}</span>
    </component>
    <div v-if="headerLevelC > 2" class="table-actions">
      <Icon name="material-symbols:casino" class="random-button"
            @click="generateRandom(table)"
      />
    </div>
    <div v-if="headerLevelC <= 2" class="table-actions">
      <Icon name="material-symbols:casino" class="random-button"
            @click="generateRandom(table)"
      />
    </div>
    <ul class="table-choices" :class="`table-id-${table.id}-${headerLevelC}`">
      <li v-if="table.diceExpression" class="table-choice-header">
        <div>{{ table.diceExpression }}</div>
      </li>
      <li class="table-choice sub-table" v-for="({choice, label}) of table.choiceWithLabel()">
        <div class="label">{{ label }}</div>
        <template v-if="choice instanceof Object" >
          <RandomTable :table="choice" :headerLevel="headerLevelC+1" class="choice-table"/>
        </template>
        <div v-else class="choice">
          {{ choice }}
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>

.table-container {

  display: grid;
  width: 75cqw;
  grid-template-columns: 1fr     6fr     5rem;
  grid-template-areas:  "title   title   actions"
                        "choices choices choices";
  justify-content: start;

  .title {
    grid-area: title;
    display: flex;

    .accordion-button {
      margin-right: 0.75rem;
      font-size: 0.8rem;
      position: relative;
      top: .25rem;
      width: 1.25rem;
    }

    .random-string {
      margin-left: 0;
    }
  }

  .table-actions {
    grid-area: actions;
    display: flex;
    justify-content: flex-end;

    .random-button {
      font-size: 1.5rem;
      cursor: pointer;
      position: relative;
      margin-right: 1rem;
      top: .25rem;

      &:hover {
        font-size: 1.65rem;
      }
    }

  }

  ul.table-choices {
    grid-area: choices;

    list-style: none;
    padding: 0;

    display: grid;
    grid-template-columns: subgrid;
    grid-template-areas: "label title   actions"
                         ".     choices choices";

    > li {
      grid-column: 1 / -1;
      display: grid;
      grid-template-columns: subgrid;
      grid-template-areas: "label title   actions"
                         ".     choices choices";

      > .label {
        grid-area: label;
        text-align: center;
        border: 1px solid purple;
      }
      > .choice {
        grid-area: choices;
      }

      > .choice-table {
        grid-area: choices;
        grid-template-columns: subgrid;
        grid-template-areas: ". title   actions"
                             ". choices choices";
        > .label {
          grid-area: label;
          text-align: center;
          border: 1px solid red;
        }
        > .choice {
          grid-area: choices;
        }
      }
    }

    li.table-choice-header {
      grid-column: 1 / -1;
      grid-template-columns: subgrid;

      > *:first-child {
        grid-area: label;
        font-weight: bold;
        text-align: center;
      }
    }
  }

}
</style>