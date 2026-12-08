
import randomPartsTable from "~/data/tables/parts.json";
import type {RandomTableData} from "~/types/TableTypes";
import {isRandomTableData} from "~/utils/import-validator";

let tables = undefined as undefined | Map<string, RandomTableData>;

export function useRandomTableStore() {

  if (typeof tables === "undefined") {
    if (! isRandomTableData(randomPartsTable)) {
      throw new Error("randomPartsTable is not in valid format.");
    }
    const trialTable = {
      type: "table",
      schemaVersion: "1",
      id: "trial",
      title: "Trial table",
      choices: [
        "a", "b", "c"
      ]
    };
    if (! isRandomTableData(trialTable)) {
      throw new Error("trialTable is not in valid format.");
    }

    tables = new Map<string, RandomTableData>([
        [randomPartsTable.id, randomPartsTable],
        ['trial', trialTable]
    ]);
  }

  function getTable(tableName?: string) {
    if (typeof tableName !== 'undefined' && typeof tables !== 'undefined') {
      return tables.get(tableName);
    }
  }

  function getTableIds() {
    if (typeof tables !== "undefined") {
      return tables.keys();
    }
  }

  function getTableOptions() {
    if (typeof tables !== "undefined") {
      console.log('getTableOptions() tables: ', tables);
      return tables.entries().map(([tableId, table]) => {
        return {id: tableId, title: table.title}
      })
    }
  }
  return { getTable, getTableOptions }
}