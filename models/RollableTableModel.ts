import type {ChoiceType, ExternalTableReference, RollableTableData} from "~/types/TableTypes";
import {getRandomIntInclusive} from "~/utils/cluster-generator";
import {isExternalReferenceTable} from "~/utils/import-validator";
import {ExternalReferenceTableException} from "~/exceptions/ExternalReferenceTableException";

export type RandomChoiceTree = {
  [key: string]: string | RandomChoiceTree;
};

export type RandomChoices = string | RandomChoiceTree;

export interface TableMetadata {
  parentPath?: string;
  concatTable?: boolean;
  diceExpression?: string;
  concatTablePermutations?: string[][];
  tables?: Map<string, RollableTableModel>
}

export class RollableTableModel implements RollableTableData {

  type = "table" as const;
  schemaVersion = "1" as const;
  id: string;
  title: string;
  description: string;
  choices: Array<ChoiceType>;
  meta = {} as TableMetadata;
  lastChoice?: RandomChoices;

  constructor(data: RollableTableData,
              options?: {
                parentPath?: string
                tables?: Map<string, RollableTableModel>
              }
  ) {
    let parentPath = undefined as string | undefined;
    let tables = undefined as Map<string, RollableTableModel> | undefined;
    if (typeof options !== 'undefined') {
      parentPath = options.parentPath;
      tables = options.tables;
    }
    this.id = data.id;
    this.title = data.title;
    this.description = data.description;
    this.meta.parentPath = parentPath;
    this.meta.tables = tables;
    this.choices = this.hydrateChoices(data);
  }

  hydrateChoices(data: RollableTableData) {
    const tables = this.meta.tables;
    const hasTables = typeof tables !== 'undefined';
    const choices = [] as ChoiceType[];
    for (const choice of data.choices) {
      if (typeof choice === 'string') {
        choices.push(choice);
      } else {
        if (isExternalReferenceTable(choice)) {
          if (! hasTables) {
            throw new ExternalReferenceTableException(data);
          }
          let externalTable = undefined as RollableTableModel | undefined;
          if (tables.has(choice.externalID)) {
            externalTable = tables.get(choice.externalID);
          }
          if (typeof externalTable === 'undefined') {
            throw new Error('Invalid externalID or circular external reference.');
          }
          choices.push(externalTable);
        } else {
          choices.push(new RollableTableModel(choice, {
            parentPath: (this.parentPath ? this.parentPath + '/' + this.id : this.id)
          }));
        }
      }
    }
    return choices;
  }

  /**
   * Is this table a "concat table"?
   *
   * A concat table is a table of tables, and each table supplies one choice to the list of choices returned.
   *
   * If the 3 sub-tables are "location", "adjective", and "noun", then the `randomChoice() method will return
   * a list of 3 choices, 1 from the "location" sub-table, 1 from the "adjective" subtable, and 1 from the "noun" subtable.
   *
   * returns {boolean} - true if this is a "concat table".
   */
  get isConcatTable() {
    if (!this.meta?.concatTable) {
      let concatTable = false;
      if (this.choices.length > 0) {
        concatTable = this.choices
          .every((choice) => {
            return typeof choice !== 'string';
          });
      }
      this.meta.concatTable = concatTable;
    }
    return this.meta.concatTable;
  }

  get children() {
    let kinder = [] as RollableTableModel[];
    for (const choice of this.choices) {
      if (choice instanceof RollableTableModel) {
        kinder.push(choice)
      }
    }
    if (kinder.length > 0) {
      return kinder;
    }
  }

  get parentPath() {
    return this.meta.parentPath;
  }

  get urlPath() {
    const pathComponents = [this.id];
    if (this.meta.parentPath) {
      pathComponents.unshift(this.meta.parentPath);
    }
    return pathComponents.join('/');
  }

  get urlPathSegments() {
    return this.urlPath.split('/');
  }

  findTableByPath(tablePath: string): undefined | RollableTableModel {
    const pathSegments = tablePath.split('/');
    const choiceTableId = pathSegments.shift();
    if (choiceTableId) {
      const choiceTable = this.findChoiceTableByID(choiceTableId);
      if (choiceTable instanceof RollableTableModel) {
        if (pathSegments.length == 0) {
          return choiceTable;
        }
        return choiceTable.findTableByPath(pathSegments.join('/'));
      }
    }
  }

  get diceExpression() {
    if (typeof this.meta.diceExpression === 'undefined') {
      const diceSides = [2, 4, 6, 8, 10, 12, 20, 100];
      let diceExpression: string | undefined;
      if (diceSides.includes(this.choices.length)) {
        diceExpression = `d${this.choices.length}`
      } else if (this.choices.length === 11) {
        diceExpression = `2d6`;
      } else if (this.choices.length === 36) {
        diceExpression = `d66`;
      } else {
        diceExpression = undefined;
      }
      this.meta.diceExpression = diceExpression;
    }
    return this.meta.diceExpression;
  }

  * choiceWithLabel() {
    for (let index = 0; index < this.choices.length; index++) {
      const choice = this.choices[index];
      let label: string;
      if (this.diceExpression === 'd66') {
        const digit1 = Math.floor(index / 6) + 1;
        const digit2 = index % 6 + 1;
        label = `${digit1}${digit2}`;
      } else if (this.diceExpression === '2d6') {
        label = `${index + 2}`
      } else {
        label = (index + 1).toString();
      }
      yield {choice, label};
    }
  }

  findChoice(choice: string) {
    const lcChoice = choice.toLowerCase();
    return this.choices.find((c) => {
      let found = false;
      switch (typeof c) {
        case 'object':
          if (c instanceof RollableTableModel) {
            found = choice === c.title.toLowerCase();
          }
          break;
        case 'string':
        default:
          found = choice === c.toLowerCase();
      }
      return found;
    })
  }

  findChoiceTableByID(id: string) {
    return this.choices.find((c) => {
      return c instanceof RollableTableModel && c.id === id;
    })
  }

  /**
   * Choose something from the table, randomly.
   *
   * There are 2 types of tables, "mixed tables", and "concat tables".
   *
   * A "mixed table" will return 1 choice from the main table.
   * A "concat table" will return an object with properties based on its sub-tables IDs, and value set to the random
   * choice from that sub-table.
   *
   * Either type of table can contain sub-tables. A "concat table" _only_ has sub-tables as choices, not simple choices.
   *
   * "Mixed tables" can contain "concat tables" as sub-tables, so even a mixed table can return an array of choices, if
   * one of the choices in the main table happens to be a "concat table".
   */
  randomChoice(): RandomChoices | undefined {
    if (this.choices.length > 0) {
      this.resetLastChoice();
      if (!this.isConcatTable) {
        // Mixed table. Return 1 choice. It might have been a concat table, so it might be an item in the list of
        // choices from that table.
        const roll = this.getRollForTable();
        let choice = this.choices[roll];
        if (typeof choice !== 'undefined') {
          if (typeof choice === 'string') {
            this.lastChoice = choice;
          } else if (choice instanceof RollableTableModel) {
            this.lastChoice = choice.randomChoice();
          }
          return this.lastChoice;
        }
      } else {
        // Concat table. Will be a list of choices. Some of those choices might have been concat tables, so it might be
        // a list of lists. (et cetera.)
        const choices = {} as RandomChoiceTree;
        for (const choice of this.choices) {
          const rt = choice as RollableTableModel;
          const c = rt.randomChoice();
          if (typeof c !== 'undefined') {
            choices[rt.id] = c;
          }
        }
        this.lastChoice = choices;
        return this.lastChoice;
      }
    }
  }

  resetLastChoice() {
    this.lastChoice = undefined;
    if (this.children && this.children.length > 0) {
      this.children.forEach(child => child.resetLastChoice());
    }
  }

  choiceToString(c: RandomChoices): string {
    if (typeof c === 'string') {
      return c;
    }
    return Object.values(c).join(' ');
  }

  getRollForTable() {
    let roll: number;
    if (!this.diceExpression || this.diceExpression !== '2d6') {
      roll = getRandomIntInclusive(0, this.choices.length - 1); // d6 = 0-5, a table with 15 choices = 0-14, etc.
    } else { // Must be 2d6
      roll = getRandomIntInclusive(0, 5) + getRandomIntInclusive(0, 5); // 0-10
    }
    return roll;
  }

  depth(d = 1): number {
    return this.choices.reduce((d: number, c: ChoiceType) => {
      if (c instanceof RollableTableModel) {
        const newMax = c.depth(d + 1);
        return newMax > d ? newMax : d;
        }
      return d;
    }, d);
  }

}