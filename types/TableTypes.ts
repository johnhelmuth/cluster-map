
export const ROLLABLE_TABLE_VERSION = "1";

export interface RollableTableData {
  type: "table",
  schemaVersion: string;
  id: string;
  title: string;
  description: string;
  choices: Array<string | RollableTableData>
}