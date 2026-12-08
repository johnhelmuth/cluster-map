

import {type Parse, parser} from '@exodus/schemasafe';
import straitSchema from '~/data/schemas/clusters/strait.schema.json';
import systemSchema from '~/data/schemas/clusters/system.schema.json';
import clusterSchema from '~/data/schemas/clusters/cluster.schema.json';
import clustersSchema from '~/data/schemas/clusters/clusters.schema.json';
import characterSchema from '~/data/schemas/characters/character.schema.json';
import stuntSchema from '~/data/schemas/characters/stunt.schema.json';
import userPreferencesSchema from '~/data/schemas/user-preferences.schema.json';
import randomTableSchema from '~/data/schemas/tables/random-table.schema.json';
import type { CharacterData } from '~/types/character/CharacterTypes';
import type {UserPreferencesData} from "~/composables/use-user-preferences";
import type {RandomTableData} from "~/types/TableTypes";

export function getParseClusters() : Parse {
  const parse = parser(clustersSchema, {
    schemas: {
      "https://in-dire-straits.space/data/schemas/clusters/system.schema.json": systemSchema,
      "https://in-dire-straits.space/data/schemas/clusters/strait.schema.json": straitSchema,
      "https://in-dire-straits.space/data/schemas/clusters/cluster.schema.json": clusterSchema,
    },
    mode: "lax",
    includeErrors: true,
  });
  return parse;
}

export const parseCharacter = parser(characterSchema, {
  schemas: {
    "https://in-dire-straits.space/data/schemas/characters/stunt.schema.json": stuntSchema
  },
  mode: "lax",
  includeErrors: true,
});

export function parseAsCharacterData(data: any): data is CharacterData {
  const parseResults = parseCharacter(JSON.stringify(data));
  if (! parseResults?.valid) {
    console.warn('Invalid character. parseResults: ', parseResults);
  }
  return !! parseResults?.valid;
}

export const parseRandomTable = parser(randomTableSchema, { mode: "lax", includeErrors: true });

export function isRandomTableData(data: any): data is RandomTableData {
  const parseResults = parseRandomTable(JSON.stringify(data));
  if (! parseResults?.valid) {
    console.warn('Invalid character. parseResults: ', parseResults);
  }
  return !! parseResults?.valid;
}

export const parseUserPreferences = parser(userPreferencesSchema, {
  mode: "lax",
  includeErrors: true,
})

export function isUserPreferences(data: any): data is UserPreferencesData {
  const parseResults = parseUserPreferences(JSON.stringify(data));
  if (! parseResults?.valid) {
    console.warn('Invalid user preferences. parseResults: ', parseResults);
  }
  return !! parseResults?.valid;
}