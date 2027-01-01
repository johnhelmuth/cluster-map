
import randomPartsTable from "~/data/tables/parts.json";
import humanMaleNames from "~/data/tables/names-human-male.json";
import humanFemaleNames from "~/data/tables/names-human-female.json";
import sapientSpecies from "~/data/tables/sapient-species.json";
import {isRollableTableData} from "~/utils/import-validator";
import {RollableTableModel} from "~/models/RollableTableModel";
import type {SearchResult} from "minisearch";

let tables = reactive(new Map<string, RollableTableModel>());

export function useRollableTableStore() {

  /** TODO: Walk the data/tables directory for JSON files that match RollableTableData */
  if (tables.size === 0) {
    if (! isRollableTableData(randomPartsTable)) {
      throw new Error("randomPartsTable is not in valid format.");
    }
    if (! isRollableTableData(humanMaleNames)) {
      throw new Error("humanMaleNames is not in valid format.");
    }
    if (! isRollableTableData(humanFemaleNames)) {
      throw new Error("humanFemaleNames is not in valid format.");
    }
    if (! isRollableTableData(sapientSpecies)) {
      throw new Error("sapientSpecies is not in valid format.");
    }
    const trialTable = {
      type: "rollable-table",
      schemaVersion: "1",
      id: "trial",
      title: "Trial table",
      description: "Use this table to select a, b, or c.",
      choices: [
        "a", "b", "c"
      ]
    };
    if (! isRollableTableData(trialTable)) {
      throw new Error("trialTable is not in valid format.");
    }

    tables.set(sapientSpecies.id, new RollableTableModel(sapientSpecies));
    tables.set(randomPartsTable.id, new RollableTableModel(randomPartsTable));
    tables.set(humanMaleNames.id, new RollableTableModel(humanMaleNames));
    tables.set(humanFemaleNames.id, new RollableTableModel(humanFemaleNames));
  }

  function getTable(tableName?: string) {
    if (typeof tableName !== 'undefined') {
      return tables.get(tableName);
    }
  }

  function getTableIds() {
    if (tables.size > 0) {
      return tables.keys();
    }
  }

  function getTables() {
    return [...tables.values()];
  }

  function searchTables(tableName: string) {
    const tableNameLC = tableName.toLowerCase();
    const foundTables = [...tables.values().map(
      (table) => {
        const match = {[tableName]: [] as string[]};
        const idMatched = table.id === tableNameLC;
        const titleMatched = table.title.toLowerCase().includes(tableNameLC);
        if (idMatched) {
          match[tableName]!.push('id');
        }
        if (titleMatched) {
          match[tableName]!.push('title');
        }
        if (idMatched || titleMatched) {
          return {
            id: table.id,
            terms: [],
            queryTerms: [tableName],
            score: 1,
            match,
            title: table.title,
            table
          } as SearchResult;
        }
      }
    ).filter(Boolean)];
    if (foundTables.length > 0) {
      return foundTables as SearchResult[];
    }
  }

  return { getTable, getTables, searchTables }
}