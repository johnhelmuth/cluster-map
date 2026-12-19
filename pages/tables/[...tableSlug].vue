<script setup lang="ts">

import {useRandomTableStore} from "~/stores/use-random-table-store";
import {RandomTableModel} from "~/models/RandomTableModel";

const route = useRoute()

const { getTablesOptions, getTable } = useRandomTableStore();

const tableId = ref('parts');

const tablesOptions = computed(() => {
  const rawOptions = getTablesOptions();
  return rawOptions ? [...rawOptions] : undefined;
});

const table = computed(() => {
  console.log('table()');
  const pathSegments = route.path && route.path.split('/').slice(1);
  if (typeof pathSegments !== 'string' && pathSegments.length > 1) {
    pathSegments.shift();
    const topTableName = pathSegments.shift();
    if (topTableName) {
      const topTable = getTable(topTableName);
      if (topTable) {
        if (pathSegments.length > 0) {
          return topTable.findTableByPath(pathSegments.join('/'))
        }
        return topTable;
      }
    }
  }
})


</script>

<template>

  <InfoPage page_title="Random Tables">
    <main>
      <div class="action-container">
        <select name="random-tables" v-model="tableId" >
          <option
              v-for="({ id, title }) in tablesOptions"
              :key="id"
              :value="id"
              :selected="id === tableId"
          >
            {{ title }}
          </option>
        </select>
      </div>
      <section v-if="table" class="random-table" :class="table.id">
        <RandomTable2 :table="table" />
      </section>
      <p v-else>No table to display.</p>
    </main>
  </InfoPage>
</template>

<style scoped>

.action-container {
  display: grid;
  grid-template-columns: max-content max-content max-content 1fr;
  min-height: 2rem;
  gap: 1rem;
  align-items: center;
}

.random-table {
  container-type: size;
}
</style>