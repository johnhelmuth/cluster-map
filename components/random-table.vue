<script setup lang="ts">

import type {RandomTableData} from "~/types/TableTypes";

const { headerLevel = 2 } = defineProps<{
  table: RandomTableData,
  headerLevel?: number
}>()

const headerTag = computed(() => `h${headerLevel}`)

</script>

<template>
  <div v-if="table" class="table-container">
    <component :is="headerTag" class="title">
      {{table.title}}
      <AccordionButton v-if="headerLevel > 2" :target-element="`.table-id-${table.id}-${headerLevel}`" :start-accordion-open="false" />
    </component>
    <ul class="table-choices" :class="`table-id-${table.id}-${headerLevel}`">
      <li class="table-choice sub-table" v-for="choice of table.choices">
        <template v-if="choice instanceof Object" >
          <RandomTable :table="choice" :headerLevel="headerLevel+1" />
        </template>
        <template v-else>{{ choice }}</template>
      </li>
    </ul>
  </div>
</template>

<style scoped>

.table-container .table-choices {
  display: grid;
  grid-template-columns: 3rem max-content;

  .title {
    grid-column: 1 / -1;
    display: flex;
    justify-content: start;
    align-items: center;

    :last-child {
      margin-left: 1rem;
    }
  }

  li {
    display: grid;
    grid-column: 2 / -1;
    grid-template-columns: subgrid;
  }

}
</style>