<script setup lang="ts">

import {useModalStateStore} from "~/stores/use-modal-state-store";
import type {SearchResult} from "minisearch";
import type {CmdReturnTypes, CommandDefinition} from "~/stores/commands/commandTypes";
import {type SearchResultsType, useContentSearch} from "~/stores/use-content-search";
import {useRollableTableStore} from "~/stores/use-rollable-table-store";
import {tokenizer} from "~/utils/string-parsing";

const SEARCH_TRIGGER_PREFIX = '/';

const route = useRoute();
const router = useRouter();

const {getSearchResults} = await useContentSearch();
const {rollTableCommand} = await useRollableTableStore();

const { setCurrentOpenModal: setCurrentOpenModalSearchResults, closeModal: closeModalSearchResults } = useModalStateStore('searchResultsDropdown', closeSearchResults);
const { setCurrentOpenModal: setCurrentOpenModalCommandResults, closeModal: closeModalCommandResults } = useModalStateStore('commandResultsDropdown', closeCommandResults);


const urlQueryParam = route?.query?.search?.toString() || '';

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

const searchResultsAreActive = ref(false);
const commandResultIsActive = ref(false);

const commands = [
  rollTableCommand,
] as Array<CommandDefinition>;

const isCmd = computed(() => {
  return isCommandString(searchQueryParam.value);
})

const hasQueryValue = computed(() => !!searchQueryParam.value);

const commandResponse = ref({} as CmdReturnTypes);
const commandResult = ref(undefined as SearchResult | undefined);

const searchResultObj = computed(() => getSearchCommandResults(toValue(searchQueryParam), 5));
watch (searchResultObj, showSearchResults);

const searchInputEl = useTemplateRef<HTMLInputElement>('search-input');

/** Functions to manage the popups and dropdowns **/
function showSearchResults() {
  if (searchResultObj.value?.results) {
    if (! searchResultsAreActive.value) {
      openSearchResults();
    }
  } else if (searchResultsAreActive.value) {
    closeSearchResults();
  }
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

/**
 * Handles the user selecting one of the command entries in the search popover/dropdown.
 */
function handleResultsListCommand(result: SearchResult) {
  closeSearchResults();
  showCommandResults(result);
}

/**
 * User selected to clear the search input element.
 */
function clearQuery() {
  searchQueryParam.value = '';
  closeSearchResults();
}

/** Key press handlers... one for global key presses, the other for ones in the search input element. **/

function globalKeyDown(event: KeyboardEvent) {
  if (searchInputEl.value) {
    const keyName = event.key;
    switch (keyName) {
      case SEARCH_TRIGGER_PREFIX:
        if (document.activeElement !== searchInputEl.value) {
          if (searchInputEl.value.value === '') {
            searchInputEl.value.value = SEARCH_TRIGGER_PREFIX;
            searchInputEl.value.focus();
          }
        }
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
      if (typeof searchResultObj.value !== 'undefined') {
        if (searchResultObj.value.results.length) {
          const result = searchResultObj.value.results.find(r => r.type === 'command');
          if (typeof result !== 'undefined') {
            closeSearchResults();
            showCommandResults(result);
            return;
          }
          navigateTo({ name: 'search', query: { search: searchQueryParam.value}});
        }
      }
     break;
  }
}

/** Set up and tears down the global keyboard handler. **/
onMounted(() => {
  document.addEventListener('keydown', globalKeyDown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', globalKeyDown)
})

/** functions to handle command queries **/

function isCommandString(searchQuery: string) {
  return searchQuery[0] === SEARCH_TRIGGER_PREFIX;
}

function getCmdDefs(cmdString: string) {
  if (isCommandString(cmdString)) {
    const nextToken = tokenizer(cmdString.slice(1));
    const {done, value} = nextToken.next();
    if (!done) {
      const cmd = value.token;
      const remaining = value.remaining;
      const cmdDefs = commands.filter((cd) => {
        return cd.aliases.includes(cmd)
      })
      if (typeof cmdDefs !== 'undefined') {
        return cmdDefs.map(cmdDef => {
          return {
            cmdDef,
            remaining,
          }
        })
      }
    }
  }
}

/**
 * If `searchQuery` is a command returns a list of matching commands.
 *
 * @param searchQuery {string}
 * @param maxReturned {number} The maximum number of matching commands or content returned.
 */
function getSearchCommandResults(searchQuery: string, maxReturned?: number) {
  if (isCommandString(searchQuery)) {
    const cmdDefs = getCmdDefs(searchQuery);
    if (typeof cmdDefs !== 'undefined') {
      const response = {
        results: [] as SearchResultsType["results"],
        more: false,
      }
      for (const { cmdDef, remaining } of cmdDefs) {
        if (typeof cmdDef.search !== 'undefined') {
          const searchResponse = cmdDef.search(remaining);
          if (typeof searchResponse !== 'undefined') {
            response.results.push(...searchResponse.results.map(r => { return { ...r, type: "command", cmdDef }}));
          } else {
            response.results.push(cmdDef.emptyResponse());
          }
        }
      }
      if (response.results.length > 0) {
        if (typeof maxReturned !== 'undefined' && response.results.length > maxReturned) {
          response.results = response.results.slice(0, maxReturned);
          response.more = true;
        }
      }
      return response;
    }
    return {
      results: [] as SearchResult[],
      more: false,
    }
  }
  return getSearchResults(searchQuery, maxReturned);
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
          :results="searchResultObj ? searchResultObj.results : undefined"
          :hasMore="(searchResultObj?.more)"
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