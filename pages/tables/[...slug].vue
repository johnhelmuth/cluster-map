<script setup lang="ts">

import {useRollableTableStore} from "~/stores/use-rollable-table-store";

const route = useRoute()

const {getTable} = await useRollableTableStore();

const table = computed(() => {
  if (route.params && route.params.slug && route.params.slug.length > 0) {
    const topTableName = route.params.slug[0];
    if (topTableName) {
      const topTable = getTable(topTableName);
      if (topTable) {
        const pathSegments = route.params.slug.slice(1);
        if (typeof pathSegments !== 'string' && pathSegments.length > 0) {
          return topTable.findTableByPath(pathSegments.join('/'));
        }
        return topTable;
      }
    }
  }
})

const pageTitle = computed(() => {
  if (typeof table.value !== 'undefined') {
    return `Rollable Table "${table.value.title}"`
  }
  return `Rollable Table Unknown`;
})

</script>

<template>

  <InfoPage :page_title="pageTitle">
    <main>
      <RollableTable v-if="table" :table="table"/>
      <p v-else>No table to display.</p>
    </main>
  </InfoPage>
</template>

<style scoped>

</style>