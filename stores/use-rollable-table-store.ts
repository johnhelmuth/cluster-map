
import randomPartsTable from "~/data/tables/parts.json";
import humanMaleNamesTable from "~/data/tables/names-human-male.json";
import humanMaleGivenNamesTable from "~/data/tables/names-human-male-given.json";
import humanSurnamesTable from "~/data/tables/names-human-surnames.json";
import humanFemaleNamesTable from "~/data/tables/names-human-female.json";
import humanFemaleGivenNamesTable from "~/data/tables/names-human-female-given.json";
import sapientSpeciesTable from "~/data/tables/sapient-species.json";
import {isRollableTableData} from "~/utils/import-validator";
import {RollableTableModel} from "~/models/RollableTableModel";
import type {SearchResult} from "minisearch";
import type {RollableTableData} from "~/types/TableTypes";
import {ExternalReferenceTableException} from "~/exceptions/ExternalReferenceTableException";


let tables = reactive(new Map<string, RollableTableModel>());

export function useRollableTableStore() {

  /** TODO: Walk the data/tables directory for JSON files that match RollableTableData */
  if (tables.size === 0) {
    const tableData = [
      [randomPartsTable,'randomPartsTable'],
      [humanMaleNamesTable,'humanMaleNamesTable'],
      [humanMaleGivenNamesTable,'humanMaleGivenNamesTable'],
      [humanFemaleNamesTable,'humanFemaleNamesTable'],
      [humanFemaleGivenNamesTable,'humanFemaleGivenNamesTable'],
      [humanSurnamesTable,'humanSurnamesTable'],
      [sapientSpeciesTable,'sapientSpeciesTable'],
    ];

    const deferredData = [] as RollableTableData[];
    for (const [tableDatum, tableName] of tableData) {
      if (! isRollableTableData(tableDatum)) {
        throw new Error(`${tableName} is not in valid format.`);
      }
      try {
        const rtm = new RollableTableModel(tableDatum);
        tables.set(rtm.id, rtm);
      } catch (e: unknown) {
        if (e instanceof ExternalReferenceTableException) {
          deferredData.push(tableDatum);
        } else {
          console.error(e);
        }
      }
    }
    const deferredAgainData = [] as RollableTableData[];
    while (deferredData.length > 0) {
      const deferredDatum = deferredData.shift();
      if (typeof deferredDatum !== "undefined") {
        try {
          const rtm = new RollableTableModel(deferredDatum, { tables })
          tables.set(rtm.id, rtm);
        } catch (e: unknown) {
          if (e instanceof ExternalReferenceTableException) {
            deferredAgainData.push(deferredDatum);
          }
        }
      }
    }
    if (deferredAgainData.length > 0) {
      throw new Error('useRollableTableStore() invalid external reference or circular references in data set.')
    }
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