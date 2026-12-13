
export const RANDOM_TABLE_SCHEMA_VERSION = "1";

export interface RandomTableData {
  type: "table",
  schemaVersion: string;
  id: string;
  title: string;
  description: string;
  choices: Array<string | RandomTableData>
}