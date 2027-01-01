import type {CommandDefinition} from "~/stores/commands/commandTypes";
import {tokenizer} from "~/utils/string-parsing";
import type {SearchResultsType} from "~/stores/use-content-search";
import type {SearchResult} from "minisearch";
import RollableTableResult from "~/components/rollable-table-result.vue";
import type {RollableTableModel} from "~/models/RollableTableModel";

export class RollTableCommand implements CommandDefinition {

  aliases = ['r', 'rt', 'rand', 'roll', ];

  getTables: () => RollableTableModel[];
  searchTables: (tableName: string) => SearchResult[] | undefined;

  constructor(searchTables: (tableName: string) => SearchResult[] | undefined,
              getTables: () => RollableTableModel[]
  ) {
    this.searchTables = searchTables;
    this.getTables = getTables;
  }

  search(remaining: string, maxReturned?: number) {
    const remainingTrimmed = remaining.trim();
    const nextToken = tokenizer(remainingTrimmed);
    const {done, value} = nextToken.next();
    if (!done && value?.token) {
      const tableName = value.token;
      const searchResultTables = this.searchTables(tableName);
      if (typeof searchResultTables !== 'undefined' && searchResultTables.length > 0) {
        const more = typeof maxReturned === 'undefined' ? false : searchResultTables.length > maxReturned;
        const results = more ? searchResultTables.slice(0, maxReturned) : searchResultTables;
        const srts = {
          results: results.map(srt => {
            return {
              ...srt,
              aliases: this.aliases,
              description: srt.table.description,
            }
          }),
          more: false,
        } as SearchResultsType;
        return srts;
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

  emptyResponse() {
    return {
      id: 'roll-table-cmd',
      type: "command",
      title: 'Roll Tables',
      terms: [],
      queryTerms: [],
      score: 0,
      match: {},
      aliases: this.aliases,
      help: this.help,
    } as SearchResult
  }

  get help() {
    const tables = this.getTables();
    return [
      'Randomly selects one or more of the choices on a rollable table.',
      '',
      'Usage: `/r <ROLLABLE-TABLE-NAME-OR-ID>`',
      '',
      '`<ROLLABLE-TABLE-NAME-OR-ID>` is compared partially to table names or exactly to table IDs.',
      '',
      'Aliases:  `/' + this.aliases.join('`, `/') + '`',
      '',
      'Current tables:',
      '',
      '* **ID** **Title**',
      ...(tables.map(t => {
        return `* *${t.id}*  *${t.title}*\n`
      }))
    ];
  }

  component = RollableTableResult;

  command(result: SearchResult) {
    result.table.randomChoice()
    return result.table;
  }

}