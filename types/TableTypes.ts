
export const ROLLABLE_TABLE_VERSION = "1";

export type ExternalTableReference = {
  externalID: string;
};

export type ChoiceType = string | RollableTableData | ExternalTableReference;

export interface RollableTableData {
  type: "table",
  schemaVersion: string;
  id: string;
  title: string;
  description: string;
  choices: Array<ChoiceType>
}