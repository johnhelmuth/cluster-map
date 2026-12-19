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
  const choiceString = t.choiceToString(choices!);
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
    <div class="table-actions">
      <Icon name="material-symbols:casino" class="random-button"
            @click="generateRandom(table)"
      />
    </div>
    <table class="table-choices" :class="`table-id-${table.id}-${headerLevelC}`">
      <thead v-if="table.diceExpression" class="table-choice-header">
        <th>{{ table.diceExpression}} <!-- Label --></th>
        <th><!-- choice-or-subtable-label --></th>
        <th><!-- empty or subtable choice --></th>
      </thead>
      <tbody>
        <template v-for="({choice, label}) of table.choiceWithLabel()">
          <template v-if="choice instanceof Object">
            <tr class="table-choice-row" >
              <td class="label">{{ label }}</td>
              <td class="sub-table-choice-title" colspan="2">{{ choice.title }}</td>
            </tr>
            <tr v-if="choice.diceExpression" class="sub-table-choice-header">
              <th>&nbsp;</th>
              <th>{{ choice.diceExpression }}</th>
              <th><!-- subtable choice }} --></th>
            </tr>
            <tr v-for="({ choice: subChoice, label: subLabel }) of choice.choiceWithLabel()">
              <td>&nbsp;</td>
              <td class="sub-label">{{ subLabel }}</td>
              <td v-if="subChoice instanceof Object" class="sub-table-sub-table">
                {{ subChoice.title }}
              </td>
              <td v-else class="simple-sub-choice">{{ subChoice}}</td>
            </tr>
          </template>
          <template v-else>
            <tr class="table-choice-row" >
              <td class="label">{{ label }}</td>
              <td class="simple-choice" colspan="2">{{ choice }}</td>
            </tr>
          </template>
        </template>
      </tbody>
    </table>
  </div>
</template>

<style scoped>

.table-container {

  display: grid;
  grid-template-columns: 3fr 1fr;
  grid-template-areas: "header actions"
                       "table  .";

  h2,h3 {
    grid-area: header;
  }

  table {
    grid-area: table;
    table-layout: fixed;
    width: 90%;
    margin: 10px auto;
    border-collapse: collapse;
  }

  th,
  td {
    padding: 0.6rem;
  }

  td.sub-table-choice-title, td.simple-choice {

  }
}
</style>