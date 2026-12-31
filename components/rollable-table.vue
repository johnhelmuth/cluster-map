<script setup lang="ts">

import type {RollableTableModel} from "~/models/RollableTableModel";

const props = defineProps<{
  table: RollableTableModel,
  headerLevel?: number
}>()

const headerLevelC = computed(() => { return typeof props.headerLevel === "undefined" ? 2 : props.headerLevel })

const headerTag = computed(() => `h${headerLevelC.value}`)

</script>

<template>
  <div v-if="table" class="table-container" :class="(headerLevelC < 3 ? 'table-main' : '')">
    <component :is="headerTag" class="title">
      <span>{{ table.title }}</span>
      <RollableTableChoice class="random-string" :data-table-id="table.id" :table="table" />
    </component>
    <div v-if="table.description" class="table-description">{{ table.description }}</div>
    <table class="table-choices" :class="`table-id-${table.id}-${headerLevelC}`">
      <thead v-if="table.diceExpression" class="table-choice-header">
        <tr>
          <th>{{ table.diceExpression}} <!-- Label --></th>
        </tr>
      </thead>
      <tbody>
        <template v-for="({choice, label}) of table.choiceWithLabel()">
          <template v-if="choice instanceof Object">
            <tr class="table-choice-row" >
              <td class="label">{{ label }}</td>
              <td class="sub-table-choice-title" colspan="2">
                <NuxtLink :to="{ name: 'tables-slug', params: {slug: choice.urlPathSegments }}">
                  {{ choice.title }}
                </NuxtLink>
              </td>
              <td>
                <RollableTableChoice class="random-string" :data-table-id="choice.id" :table="choice" />
              </td>
            </tr>
            <tr v-if="choice.diceExpression" class="sub-table-choice-header">
              <th></th>
              <th>{{ choice.diceExpression }}</th>
            </tr>
            <tr v-for="({ choice: subChoice, label: subLabel }) of choice.choiceWithLabel()"
                class="sub-table-choice-row"
            >
              <td></td>
              <td class="sub-label">{{ subLabel }}</td>
              <template v-if="subChoice instanceof Object">
                <td class="sub-table-sub-table">
                  <NuxtLink :to="{ name: 'tables-slug', params: {slug: subChoice.urlPathSegments }}">{{
                      subChoice.title
                    }}
                  </NuxtLink>
                </td>
                <td>
                  <RollableTableChoice class="random-string" :data-table-id="subChoice.id" :table="subChoice" />
                </td>
              </template>
              <template v-else>
                <td colspan="2" class="simple-sub-choice">{{ subChoice }}</td>
              </template>
            </tr>
          </template>
          <template v-else>
            <tr class="table-choice-row" >
              <td class="label">{{ label }}</td>
              <td class="simple-choice" colspan="3">{{ choice }}</td>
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
  grid-template-columns: 2rem minmax(1fr, min-content) minmax(1fr, min-content) min-content;
  grid-template-areas: "header header header header"
                       "description description description description"
                       "table  table  table  table";

  h2,h3 {
    grid-area: header;
    display: grid;
    grid-template-columns: max-content 1fr;
    grid-template-areas: "header choice";
    span {
      grid-area: header;
      font-weight: bolder;
      margin-bottom: 0.5rem;
    }

    div.random-string {
      grid-area: choice;
      display: grid;
      grid-template-columns: 3rem 27rem 3rem;
      justify-items: center;
      margin-left: 3rem;
    }
  }

  div.table-description {
    grid-area: description;
  }

  table {
    grid-area: table;
    table-layout: fixed;
    width: 90%;
    margin: 10px auto;
    border-collapse: collapse;
  }

  tr.table-choice-header,
  tr.table-choice-row {
    & > :nth-child(1) {
      text-align: center;
      width: 10%;
    }
  }
  tr.sub-table-choice-header,
  tr.sub-table-choice-row {
    & > :nth-child(2) {
      text-align: center;
    }
  }

  th,
  td {
    vertical-align: top;
    padding: 0.6rem;

    div.random-string {
      grid-area: choice;
      display: grid;
      grid-template-columns: 3rem max-content 3rem;
      justify-items: center;
      gap: 2rem;
    }
  }

  .table-choice-header, .sub-table-choice-header {
    th {
      font-weight: bold;
    }
  }
}
</style>