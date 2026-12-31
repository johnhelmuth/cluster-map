<script setup lang="ts">

import type {RollableTableModel} from "~/models/RollableTableModel";

const props = defineProps<{
  tables:Array<RollableTableModel>,
}>();

</script>

<template>
  <ul v-if="tables.length > 0" class="random-table-list">
    <li v-for="(table) of tables" class="random-table-item">
      <NuxtLink class="title" :to="{ name: 'tables-slug', params: {slug: table.urlPathSegments }}">{{ table.title }}</NuxtLink>
      <RollableTableChoice class="choice" :table="table"/>
      <RollableTableTree v-if="table.children"  class="child" :tables="table.children"/>
    </li>
  </ul>
</template>

<style scoped>

ul {
  list-style-type: none;
  display: grid;
  grid-template-columns: min-content 1rem calc(25cqw - 4rem) 1rem;
  column-gap: 1rem;
}

li {
  grid-column: 1/-1;
  display: grid;
  grid-template-columns: subgrid;
  grid-template-areas: "title choice choice choice"
                       "child child  child  child";
}

ul > li > ul {
  grid-template-columns: subgrid;
}

.title {
  grid-area: title;
  &:after {
    content: ":";
  }
}

.choice {
  grid-area: choice;
}

.child {
  grid-area: child;
}




</style>