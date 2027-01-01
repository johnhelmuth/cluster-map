<script setup lang="ts">

import type {SearchResult} from "minisearch";

const props = defineProps<{
  search: string,
  results?: SearchResult[],
  active?: boolean,
  hasMore?: boolean
}>();

const emit = defineEmits<{
  close: [],
  commandSelected: [link: SearchResult],
}>()

watch(() => props.active, (activeVal: boolean) => {
  if (searchResultsPopoverEl.value) {
    if (activeVal) {
      searchResultsPopoverEl.value.showPopover();
    } else {
      searchResultsPopoverEl.value.hidePopover();
    }
  }
})

function emitClose() {
  emit('close');
}
const searchResultsPopoverEl = useTemplateRef<HTMLDialogElement>('search-results-popover');

function handleResultsListCommand(result: SearchResult) {
  emit('commandSelected', result);
}
</script>

<template>

<div
    :class="{ 'active': active }"
    ref="search-results-popover"
    @close="emitClose"
    popover
>
  <SearchResults
      :search="search"
      :results="results"
      :hasMore="hasMore"
      is-embedded
      @command-selected="handleResultsListCommand"
  />
</div>
</template>

<style scoped>

div {
  max-height: calc(100vh - 8rem);
  background: var(--color-background-lightest);
  border: 1px solid var(--color-border);
  box-shadow: inset -0.2rem -0.2rem 0.2rem grey,
  inset 0.2rem 0.2rem 0.2rem lightgrey,
  .5rem .5rem .15rem var(--color-border);
  position-anchor: --search-form-input;
  position-area: bottom span-left;
  margin: .5rem .5rem .5rem 1rem;
  overflow: auto;
}

div.active {
  display: flex;
  justify-content: center;
}

</style>