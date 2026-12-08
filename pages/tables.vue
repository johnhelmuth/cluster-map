<script setup lang="ts">

import {useRandomTableStore} from "~/stores/use-random-table-store";
import type {RandomTableData} from "~/types/TableTypes";
import {getRandomIntInclusive, rollDice} from "#imports";

const { getTableOptions, getTable } = useRandomTableStore();

const tableId = ref('parts');

const tableOptions = computed(() => {
  const rawOptions = getTableOptions();
  return rawOptions ? [...rawOptions] : undefined;
});

const table = computed(() => getTable(tableId.value))

const tableHasSubtablesOnly = computed(() => {

  if (typeof table.value !== 'undefined') {
    const hasSubtablesOnly = table.value.choices
        .every((choice: string|RandomTableData) => {
          return typeof choice !== 'string';
        })
    return hasSubtablesOnly;
  }
  return false;
})


function findChoice(t: RandomTableData, choice: string) {
  return t.choices.find((c) => {
    return typeof c !== 'string' ? c.title === choice : c === choice;
  })
}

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
      const locations = findChoice(t, 'Locations');
      if (typeof locations === 'object') {
        const roll = getRandomIntInclusive(1, locations.choices.length-1 )
        const location = locations.choices[roll];
        if (typeof location === 'string') {
          parts.push(location);
        }
      }
    }
    if (includeInPart('adjective')) {
      const adjectives = findChoice(t, 'Adjectives');
      if (typeof adjectives === 'object') {
        const roll = getRandomIntInclusive(1, adjectives.choices.length - 1)
        const adjective = adjectives.choices[roll];
        if (typeof adjective === 'string') {
          parts.push(adjective);
        }
      }
    }
    if (includeInPart('noun')) {
      const nouns = findChoice(t, 'Nouns');
      if (typeof nouns === 'object') {
        const roll = getRandomIntInclusive(1, nouns.choices.length - 1)
        const noun = nouns.choices[roll];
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
              v-for="({ id, title }) in tableOptions"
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
        <h2>{{table.title}}</h2>
        <ul class="table-choices">
          <li class="table-choice sub-table" v-for="choice of table.choices">
            <template v-if="choice instanceof Object" >
              <h3>{{ choice.title }}</h3>
              <ul class="sub-table-choices">
                <li v-for="subChoice of choice.choices">
                  {{ subChoice }}
                </li>
              </ul>
            </template>
            <template v-else>{{ choice }}</template>
          </li>
        </ul>
      </section>
      <p v-else>No table to display.</p>
    </main>
  </InfoPage>
</template>

<style scoped>

.random-table .table-choices {
  display: grid;
  grid-template-columns: 1fr 2fr;

  li {
    display: grid;
    grid-template-columns: subgrid;
    grid-column: 1 / -1;
  }

  li.sub-table {

    h3 {
      grid-column: 1 / -1;
    }

  }

}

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