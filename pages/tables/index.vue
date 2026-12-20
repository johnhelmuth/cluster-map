<script setup lang="ts">

import {useRandomTableStore} from "~/stores/use-random-table-store";

const {getTables} = useRandomTableStore();

const tables = computed(() => getTables());

</script>

<template>
  <InfoPage page_title="Rollable Tables">
    <main>
      <RandomTableTree v-if="tables" :tables="tables" />
    </main>
  </InfoPage>
</template>

<style scoped>

</style>