<script setup lang="ts">

import {useRollableTableStore} from "~/stores/use-rollable-table-store";

const {getTables} = await useRollableTableStore();

const tables = computed(() => getTables());

</script>

<template>
  <InfoPage page_title="Rollable Tables">
    <main>
      <RollableTableTree v-if="tables" :tables="tables" />
    </main>
  </InfoPage>
</template>

<style scoped>

main {
  container: size;
}
</style>