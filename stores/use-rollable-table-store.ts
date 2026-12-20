
import randomPartsTable from "~/data/tables/parts.json";
import {isRollableTableData} from "~/utils/import-validator";
import {RollableTableModel} from "~/models/RollableTableModel";

let tables = (new Map<string, RollableTableModel>());

export function useRollableTableStore() {

  /** TODO: Walk the data/tables directory for JSON files that match RollableTableData */
  if (tables.size === 0) {
    if (! isRollableTableData(randomPartsTable)) {
      throw new Error("randomPartsTable is not in valid format.");
    }
    const trialTable = {
      type: "rollable-table",
      schemaVersion: "1",
      id: "trial",
      title: "Trial table",
      choices: [
        "a", "b", "c"
      ]
    };
    if (! isRollableTableData(trialTable)) {
      throw new Error("trialTable is not in valid format.");
    }

    tables.set(randomPartsTable.id, new RollableTableModel(randomPartsTable));
    tables.set('trial', new RollableTableModel(trialTable));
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