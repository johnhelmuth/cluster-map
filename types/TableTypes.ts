
export const RANDOM_TABLE_SCHEMA_VERSION = "1";

export type RandomTableData = {
  type: "table",
  schemaVersion: string;
  id: string;
  title: string;
  description: string;
  choices: Array<string | RandomTableData>
}