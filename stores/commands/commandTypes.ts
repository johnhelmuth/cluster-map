import type {SearchResultsType} from "~/stores/use-content-search";
import type {RandomChoices} from "~/models/RollableTableModel";
import type {ComponentType} from "vue-final-modal";

export type CmdReturnTypes = RandomChoices; // | new responses as they are added.

export interface CommandDefinition {
  aliases: string[],
  search: SearchCmdFunction,
  command: CmdFunction,
  component: ComponentType,
}

export type CmdFunction =
  (...params: any[]) => CmdReturnTypes | undefined;

export type SearchCmdFunction =
  (remaining: string, maxReturned?: number, ...params: any[]) => SearchResultsType | undefined;
