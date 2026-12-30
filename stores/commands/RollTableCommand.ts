import type {CommandDefinition} from "~/stores/commands/commandTypes";
import {tokenizer} from "~/utils/string-parsing";
import type {SearchResultsType} from "~/stores/use-content-search";
import {useRollableTableStore} from "~/stores/use-rollable-table-store";
import type {SearchResult} from "minisearch";
import RandomTableResult from "~/components/random-table-result.vue";

const {searchTables} = useRollableTableStore();

export class RollTableCommand implements CommandDefinition {

  aliases = ['rt', 'rand', 'roll', 'r'];

  search(remaining: string, maxReturned?: number) {
    const remainingTrimmed = remaining.trim();
    const nextToken = tokenizer(remainingTrimmed);
    const {done, value} = nextToken.next();
    if (!done && value?.token) {
      const tableName = value.token;
      const tables = searchTables(tableName);
      if (typeof tables !== 'undefined' && tables.length > 0) {
        const more = typeof maxReturned === 'undefined' ? false : tables.length > maxReturned;
        const results = more ? tables.slice(0, maxReturned) : tables;
        return {
          results: results.map(r => {
            return {
              ...r,
              aliases: this.aliases,
              description: r.table.description,
            }
          }),
          more: false,
        } as SearchResultsType;
      } else {
        return {
          results: [
            {
              id: 'unknown',
              title: 'No rollable table found',
              terms: [],
              queryTerms: [tableName],
              score: 1,
              match: {},
              aliases: this.aliases,
            } as SearchResult
          ],
          more: false,
        }
      }
    }
  }

  component = RandomTableResult;

  command(result: SearchResult) {
    result.table.randomChoice()
    return result.table;
  }

}