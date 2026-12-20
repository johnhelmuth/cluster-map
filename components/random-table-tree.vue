<script setup lang="ts">

import type {RandomTableModel} from "~/models/RandomTableModel";

const props = defineProps<{
  tables:Array<RandomTableModel>,
}>();

</script>

<template>
  <ul v-if="tables.length > 0" class="random-table-list">
    <li v-for="table of tables" class="random-table-item">
      <NuxtLink :to="{ name: 'tables-slug', params: {slug: table.urlPathSegments }}">{{ table.title }}</NuxtLink>
      <RandomTableTree v-if="table.children" :tables="table.children" />
    </li>
  </ul>
</template>

<style scoped>

</style>