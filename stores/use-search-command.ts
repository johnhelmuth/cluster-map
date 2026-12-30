import {type SearchResultsType, useContentSearch} from "~/stores/use-content-search";

import type {CommandDefinition} from '~/stores/commands/commandTypes';
import {tokenizer} from '~/utils/string-parsing';
import {RollTableCommand} from "~/stores/commands/RollTableCommand";
import type {SearchResult} from "minisearch";

const commands = [
  new RollTableCommand(),
] as Array<CommandDefinition>;

function getCmdDef(cmdString: string) {
  if (isCommandString(cmdString)) {
    const nextToken = tokenizer(cmdString.slice(1));
    const {done, value} = nextToken.next();
    if (!done) {
      const cmd = value.token;
      const remaining = value.remaining;
      const cmdData = commands.find((cd) => {
        return cd.aliases.includes(cmd)
      })
      if (typeof cmdData !== 'undefined') {
        return {
          cmdData,
          remaining,
        }
      }
    }
  }
}

function isCommandString(searchQuery: string) {
  return searchQuery[0] === SEARCH_TRIGGER_PREFIX;
}

export const SEARCH_TRIGGER_PREFIX = '/';

export async function useSearchCommand() {
  const {getSearchResults} = await useContentSearch();

  /**
   * If `searchQuery` is a command returns a list of matching commands.
   *
   * @param searchQuery {string}
   * @param maxReturned {number} The maximum number of matching commands or content returned.
   */
  function getSearchCommandResults(searchQuery: string, maxReturned?: number) {
    if (isCommandString(searchQuery)) {
      const cmdAndRemaining = getCmdDef(searchQuery);
      if (typeof cmdAndRemaining !== 'undefined') {
        const {cmdData, remaining} = cmdAndRemaining;
        if (typeof cmdData.search !== 'undefined') {
          const response = cmdData.search(remaining, maxReturned);
          if (typeof response !== 'undefined') {
            return {
              results: response.results.map(r => { return { ...r, type: "command", cmdData }}),
              more: response.more,
            };
          }
        }
      }
      return {
        results: [] as SearchResult[],
        more: false,
      }
    }
    return getSearchResults(searchQuery, maxReturned);
  }

  return {getSearchCommandResults, isCommandString};
}