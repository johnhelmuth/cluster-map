<script setup lang="ts">

import {useRandomTableStore} from "~/stores/use-random-table-store";
import type {RandomTableData} from "~/types/TableTypes";
import {getRandomIntInclusive, rollDice} from "#imports";

const { getTablesOptions, getTable } = useRandomTableStore();

const tableId = ref('parts');

const tablesOptions = computed(() => {
  const rawOptions = getTablesOptions();
  return rawOptions ? [...rawOptions] : undefined;
});

const table = computed(() => getTable(tableId.value))

const randomPart = ref('');

const includeFromTable = ref(['location', 'adjective', 'noun'])

const includeOptions = [
    {
      label: 'Location Adjective Noun',
      value: ['location', 'adjective', 'noun']
    },
    {
      label: 'Location',
      value: ['location']
    },
    {
      label: 'Adjective',
      value: ['adjective']
    },
  {
    label: 'Noun',
    value: ['noun']
  },
  {
    label: 'Location Noun',
    value: ['location', 'noun']
  },
  {
    label: 'Adjective Noun',
    value: ['adjective', 'noun']
  },
]
function includeInPart(incl: 'location' | 'adjective' | 'noun') {
  return includeFromTable.value.includes(incl);
}

function generateRandomPart() {
  if (typeof table.value !== 'undefined' && tableId.value === 'parts') {
    const t = table.value;
    const parts = [] as string[];
    if (includeInPart('location')) {
      const locations = t.findChoice('Locations');
      if (typeof locations === 'object') {
        const location = locations.randomChoice();
        if (typeof location === 'string') {
          parts.push(location);
        }
      }
    }
    if (includeInPart('adjective')) {
      const adjectives = t.findChoice('Adjectives');
      if (typeof adjectives === 'object') {
        const adjective = adjectives.randomChoice();
        if (typeof adjective === 'string') {
          parts.push(adjective);
        }
      }
    }
    if (includeInPart('noun')) {
      const nouns = t.findChoice('Nouns');
      if (typeof nouns === 'object') {
        const noun = nouns.randomChoice();
        if (typeof noun === 'string') {
          parts.push(noun);
        }
      }
    }
    if (parts.length > 0) {
      randomPart.value = parts.join(' ');
    }
  }
}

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
        <template v-if="tableId=='parts'">
          <button @click="generateRandomPart">Generate Random Part</button>
          <label>
            Include
            <select name="include-in-part" v-model="includeFromTable" >
              <option v-for="inclOpt in includeOptions"
                      :value="inclOpt.value">{{ inclOpt.label }}</option>
            </select>
          </label>
          <p v-if="randomPart">{{randomPart}}</p>
        </template>
      </div>
      <section v-if="table" class="random-table" :class="table.id">
        <RandomTable :table="table" />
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

  ul {
    list-style: none;
  }
  p { margin: 0 }
}
</style>