
import randomPartsTable from "~/data/tables/parts.json";
import {isRandomTableData} from "~/utils/import-validator";
import {RandomTableModel} from "~/models/RandomTableModel";

let tables = (new Map<string, RandomTableModel>());

export function useRandomTableStore() {

  /** TODO: Walk the data/tables directory for JSON files that match RandomTableData */
  if (tables.size === 0) {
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

    tables.set(randomPartsTable.id, new RandomTableModel(randomPartsTable));
    tables.set('trial', new RandomTableModel(trialTable));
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

  return { getTable, getTables }
}