<script setup lang="ts">

import {useModalStateStore} from "~/stores/use-modal-state-store";
import {useSearchCommand} from "~/stores/use-search-command";
import type {SearchResult} from "minisearch";
import type {CmdReturnTypes, CommandDefinition} from "~/stores/commands/commandTypes";

const route = useRoute();
const router = useRouter();
const {getSearchCommandResults, isCommandString, bindSearchInput, unbindSearchInput} = await useSearchCommand();

const { setCurrentOpenModal: setCurrentOpenModalSearchResults, closeModal: closeModalSearchResults } = useModalStateStore('searchResultsDropdown', closeSearchResults);
const { setCurrentOpenModal: setCurrentOpenModalCommandResults, closeModal: closeModalCommandResults } = useModalStateStore('commandResultsDropdown', closeCommandResults);

/**
 * isNavigating is a flag used to note when navigating away from a page that
 * has an active search.
 *
 * It is true if the navigation is happening between 2 different paths and
 * the search field is not empty.
 *
 * When the searchQueryParam watcher method triggers,
 * if the isNavigating value is true,
 * the browser history update is skipped,
 * and the isNavigating value is set to false.
 */
let isNavigating = false;

router.beforeEach((to, from) => {
  if (from.path !== to.path && searchQueryParam.value) {
    // Reset the search dropdown component search param, don't re-navigate.
    isNavigating = true;
    searchQueryParam.value = '';
  }
});
const searchInputEl = useTemplateRef('search-input');
const searchResultsAreActive = ref(false);
const commandResultIsActive = ref(false);

const urlQueryParam = route?.query?.search?.toString() || '';

const isCmd = computed(() => {
  return isCommandString(searchQueryParam.value);
})

const searchQueryParam = ref(urlQueryParam);

watch(searchQueryParam, () => {
  // If searchQueryParam is a command, don't put the text into the address bar URL.
  if (isCmd.value) {
    return;
  }
  if (isNavigating) {
    isNavigating = false;
    return;
  }
  const newRoute = {
    ...route,
    query: undefined as (typeof route.query | undefined),
  }
  if (searchQueryParam.value) {
    newRoute.query = {
      search: searchQueryParam.value.toString(),
    };
  }
  router.push(newRoute)
});

const hasQueryValue = computed(() => !!searchQueryParam.value);

const searchResultObj = computed(() => getSearchCommandResults(toValue(searchQueryParam), 5));
const commandResponse = ref({} as CmdReturnTypes);
const commandResult = ref(undefined as SearchResult | undefined);

watch (searchResultObj, showSearchResults);

onMounted(() => {
  if (searchInputEl.value) {
    bindSearchInput(searchInputEl.value);
  }
})
onUnmounted(() => {
  unbindSearchInput();
})
function showSearchResults() {
  if (searchResultObj.value?.results) {
    if (! searchResultsAreActive.value) {
      openSearchResults();
    }
  } else if (searchResultsAreActive.value) {
    closeSearchResults();
  }
}

function clearQuery() {
  searchQueryParam.value = '';
  closeSearchResults();
}

function openSearchResults() {
  setCurrentOpenModalSearchResults();
  searchResultsAreActive.value = true;
}

function closeSearchResults() {
  searchResultsAreActive.value = false;
  closeModalSearchResults();
}

function openCommandResults() {
  commandResultIsActive.value = true;
}

function closeCommandResults() {
  commandResultIsActive.value = false;
  commandResult.value = undefined as SearchResult | undefined;
  commandResponse.value = {} as CmdReturnTypes;
  closeModalCommandResults();
  if (searchInputEl.value) {
    searchInputEl.value.focus();
  }
}

function showCommandResults(result: SearchResult) {
  const cmdDef = result.cmdDef as CommandDefinition;
  if (typeof cmdDef !== 'undefined') {
    const cmdResponse = cmdDef.command(result);
    if (typeof cmdResponse !== 'undefined') {
      commandResult.value = result;
      commandResponse.value = cmdResponse;
      openCommandResults();
    }
  }
}

function keyDown(event: KeyboardEvent) {
  const keyName = event.key;
  switch (keyName) {
    case 'Escape':
      clearQuery();
      break;
    case 'Enter':
      if (searchResultObj.value.results.length) {
        const result = searchResultObj.value.results.find(r => r.type === 'command');
        if (typeof result !== 'undefined') {
          closeSearchResults();
          showCommandResults(result);
          return;
        }
        navigateTo({ name: 'search', query: { search: searchQueryParam.value}});
      }
      break;
  }
}

function handleResultsListCommand(result: SearchResult) {
  closeSearchResults();
  showCommandResults(result);
}

</script>

<template>
  <div class="search-command-panel" :class="{ 'active': hasQueryValue }">
    <div class="search-form">
      <input type="text"
             v-model="searchQueryParam"
             @keydown="keyDown"
             @focus="showSearchResults"
             placeholder="Search or / for command..."
             ref="search-input"
      >
      <Icon id="clear-search-button"
            class="button-icon"
            name="material-symbols:close-small-outline-rounded"
            @click="clearQuery"
      />
    </div>
    <Teleport to="body">
      <SearchResultsPopover
          :search="searchQueryParam"
          :results="searchResultObj.results"
          :hasMore="searchResultObj.more"
          :active="searchResultsAreActive && hasQueryValue"
          @close="closeSearchResults"
          @command-selected="handleResultsListCommand"
      />
    </Teleport>
    <Teleport to="body">
      <CommandOutputDialog
          :commandResult="commandResult"
          :result="commandResponse"
          :class="{ 'active': commandResultIsActive }"
          :open="commandResultIsActive"
          @close="closeCommandResults"
      />
    </Teleport>
  </div>

</template>

<style scoped>


@property --search-list-width {
  syntax: "<length>";
  inherits: true;
  initial-value: 60px;
}

.search-command-panel .search-form {
  display: inline-block;
}
.search-command-panel .search-form input {
  anchor-name: --search-form-input;
  background-color: var(--color-background-soft);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: 0.25rem;
  line-height: 1.5;
  padding: 0.25rem 0.5rem;

  box-shadow:
      inset 0.05rem 0.05rem 0.1rem grey,
      inset -0.05rem -0.05rem 0.1rem lightgrey;
}

.search-command-panel .button-icon {
  color: var(--color-text);
  height: 1.5rem;
  width: 1.5rem;
  position: relative;
  right: 1.5rem;
  top: .5rem;
  display: inline-block;
  transform: scale(0);
}

.search-command-panel.active .button-icon {
  transform: scale(1);
}

</style>