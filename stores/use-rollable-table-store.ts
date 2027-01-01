import {
  isRollableTableData,
  parseRollableTableData
} from "~/utils/import-validator";
import {RollableTableModel} from "~/models/RollableTableModel";
import type {SearchResult} from "minisearch";
import type {RollableTableData} from "~/types/TableTypes";
import {ExternalReferenceTableException} from "~/exceptions/ExternalReferenceTableException";
import type {ParseResult} from "@exodus/schemasafe";
import {RollTableCommand} from "~/stores/commands/RollTableCommand";

export async function useRollableTableStore() {

  const error = ref(false);

  const parseErrors = ref([] as Array<[any, ParseResult]>);

  const {data: tableData} = await useAsyncData('rollable-tables', async () => {

    const {tables: rawTables} = await $fetch('/api/rollable-tables');

    const tables = [] as RollableTableData[];
    if (typeof rawTables !== "undefined") {
      for (const tableDoc of rawTables) {
        if (isRollableTableData(tableDoc)) {
          tables.push(tableDoc);
        } else {
          const parseResults = parseRollableTableData(JSON.stringify(tableDoc));
          // @ts-ignore
          parseErrors.value.push([tableDoc, parseResults])
        }
      }
      if (parseErrors.value.length > 0) {
        error.value = true;
      }
    }
    return tables;
  });

  const tables = reactive(new Map<string, RollableTableModel>());

  const deferredData = [] as RollableTableData[];
  if (typeof tableData.value !== "undefined" && tableData.value.length > 0) {
    for (const tableDatum of tableData.value) {
      if (isRollableTableData(tableDatum)) {
        try {
          const rtm = new RollableTableModel(tableDatum);
          tables.set(rtm.id, rtm);
        } catch (e: unknown) {
          if (e instanceof ExternalReferenceTableException) {
            deferredData.push(tableDatum);
          } else {
            console.error(e);
            throw e;
          }
        }
      }
      const deferredAgainData = [] as RollableTableData[];
      while (deferredData.length > 0) {
        const deferredDatum = deferredData.shift();
        if (typeof deferredDatum !== "undefined") {
          try {
            const rtm = new RollableTableModel(deferredDatum, {tables})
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

  function getTables(): RollableTableModel[] {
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

  const rollTableCommand = new RollTableCommand(searchTables, getTables);

  return {getTable, getTables, searchTables, rollTableCommand}
}