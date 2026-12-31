import {type SearchResultsType, useContentSearch} from "~/stores/use-content-search";

import type {CommandDefinition} from '~/stores/commands/commandTypes';
import {tokenizer} from '~/utils/string-parsing';
import {RollTableCommand} from "~/stores/commands/RollTableCommand";
import type {SearchResult} from "minisearch";

const commands = [
  new RollTableCommand(),
] as Array<CommandDefinition>;

function getCmdDefs(cmdString: string) {
  if (isCommandString(cmdString)) {
    const nextToken = tokenizer(cmdString.slice(1));
    const {done, value} = nextToken.next();
    if (!done) {
      const cmd = value.token;
      const remaining = value.remaining;
      const cmdDefs = commands.filter((cd) => {
        return cd.aliases.includes(cmd)
      })
      if (typeof cmdDefs !== 'undefined') {
        return cmdDefs.map(cmdDef => {
          return {
            cmdDef,
            remaining,
          }
        })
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
      const cmdDefs = getCmdDefs(searchQuery);
      if (typeof cmdDefs !== 'undefined') {
        const response = {
          results: [] as SearchResultsType["results"],
          more: false,
        }
        for (const { cmdDef, remaining } of cmdDefs) {
          if (typeof cmdDef.search !== 'undefined') {
            const searchResponse = cmdDef.search(remaining);
            console.log('getSearchCommandResults() searchResponse', searchResponse);
            if (typeof searchResponse !== 'undefined') {
              response.results.push(...searchResponse.results.map(r => { return { ...r, type: "command", cmdDef }}));
            } else {
              response.results.push(cmdDef.emptyResponse());
            }
          }
        }
        if (response.results.length > 0) {
          if (typeof maxReturned !== 'undefined' && response.results.length > maxReturned) {
            response.results = response.results.slice(0, maxReturned);
            response.more = true;
          }
        }
        return response;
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