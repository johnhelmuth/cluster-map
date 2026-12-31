import type {SearchResultsType} from "~/stores/use-content-search";
import {RollableTableModel} from "~/models/RollableTableModel";
import RollableTableResult from "~/components/rollable-table-result.vue";
import type {SearchResult} from "minisearch";


// TODO: Figure out how to create better definitions for these two types.
export type CmdReturnTypes = RollableTableModel; // | new responses as they are added.
export type CmdResultComponentType = typeof RollableTableResult // | new responses as they are added.

export interface CommandDefinition {
  aliases: string[],
  search: SearchCmdFunction,
  command: CmdFunction,
  component: CmdResultComponentType,
  emptyResponse: EmptyResponseFunction,
  help?: string[],
}

export type CmdFunction =
  (...params: any[]) => CmdReturnTypes | undefined;

export type SearchCmdFunction =
  (remaining: string, maxReturned?: number, ...params: any[]) => SearchResultsType | undefined;

export type EmptyResponseFunction =
  () => SearchResult;
