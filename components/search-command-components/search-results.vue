<script setup lang="ts">

import {type SearchResult} from "minisearch";

const props = defineProps<{
  search: string,
  results?: SearchResult[],
  hasMore?: boolean,
  isEmbedded?: boolean;
}>();

const emit = defineEmits<{
  commandSelected: [link: SearchResult],
}>();

const showMoreLink = computed(() => !! props?.hasMore);

function clickEntry(link: SearchResult) {
  if (! link.content) {
    // No NuxtLink to link off to result page, handle command result.
    emit('commandSelected', link);
  }
}
</script>

<template>
  <ul class="search-list" :class="{ embedded: isEmbedded }">
    <template v-if="results?.length">
      <li v-for="link of results" :key="link.id">
        <div class="search-entry" :class="{ 'command-entry': ! link.content}" @click="clickEntry(link)">
          <template v-if="! link.content" >
            <h2>{{ link.title }}</h2>
            <p v-if="link.description">{{ link.description }}</p>
            <MDC v-if="link.help && link.help.length" class="command-help" :value="link.help.join('\n')" />
          </template>
          <NuxtLink v-else :to="link.id" class="search-card">
            <h2>{{ link.title }}</h2>
            <p v-if="link.content">{{ link.content }}</p>
          </NuxtLink>
        </div>
      </li>
      <li v-if="showMoreLink">
        <NuxtLink :to="{ name: 'search', query: { search: search  } }">More results</NuxtLink>
      </li>
    </template>
    <li v-else>
      <div class="search-entry no-results">
        No results found.
      </div>
    </li>
  </ul>
</template>

<style scoped>

ul:has(.search-entry) {
  padding: 1rem;
  margin: 0;
  list-style: none;
}

.search-list {
  text-align: left;
  display: flex;
  flex-direction: column;
}

.search-entry {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  background: var(--color-background);
  border: 1px solid var(--color-border);
  border-radius: 0.5rem;
  margin-bottom: 0.5rem;
  padding: 1rem;
  color: var(--color-text);

  box-shadow: inset 0.2rem 0.2rem 0.2rem grey,
  inset -0.2rem -0.2rem 0.2rem lightgrey;
}

div.search-entry a.search-card {
  text-decoration: none;
}

div.search-entry.no-results {
  padding: 2rem;
  text-align: center;
  font-weight: bold;
  font-size: x-large;
}

div.search-entry.command-entry {
  .command-help, :deep(.command-help) {

    :deep(p) {
      margin-bottom: .75rem;
    }
    :deep(strong) {
      font-weight: bold;
    }
    :deep(em) {
      font-style: normal;
    }
    :deep(code) {
      font-size: 1rem;
      font-weight: bold;
    }
    :deep(ul) {
      list-style: none;
      display: grid;
      grid-template-columns: max-content 1fr;
    }
    :deep(ul li) {
      grid-column: 1 / -1;
      display: grid;
      column-gap: 1rem;
      grid-template-columns: subgrid;
    }
  }
}


</style>