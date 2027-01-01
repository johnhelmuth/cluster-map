import type {RollableTableData} from "~/types/TableTypes";

export class ExternalReferenceTableException extends Error {

  tableData: RollableTableData;

  constructor(tableData: RollableTableData) {
    super();
    this.tableData = tableData;
  }
}