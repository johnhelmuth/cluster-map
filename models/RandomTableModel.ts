import type {RandomTableData} from "~/types/TableTypes";
import {getRandomIntInclusive} from "~/utils/cluster-generator";

export type RandomChoiceTree = {
  [key: string]: string | RandomChoiceTree;
};

export type RandomChoices = string | RandomChoiceTree;

export interface TableMetadata {
  concatTable?: boolean;
  diceExpression?: string;
  concatTablePermutations?: string[][];
}

export class RandomTableModel {

  type = "table" as const;
  schemaVersion = "1" as const;
  id: string;
  title: string;
  description: string;
  choices: Array<string | RandomTableModel>;
  meta = {} as TableMetadata;

  constructor(data: RandomTableData) {
    this.id = data.id;
    this.title = data.title;
    this.description = data.description;
    this.choices = this.hydrateChoices(data.choices);
  }

  hydrateChoices(choices: Array<string | RandomTableData>) {
    return choices.map((choice) => {
      if (typeof choice === 'string') {
        return choice;
      } else {
        return new RandomTableModel(choice);
      }
    });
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
    if (! this.meta?.concatTable) {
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

  findTableByPath(tablePath: string) {
    const pathSegments = tablePath.split('/');
    let table = undefined as undefined | RandomTableModel;

    for (const pathSegment of pathSegments) {
      const choice = this.findChoice(pathSegment);
      if (typeof choice !== 'undefined') {
        if (choice instanceof RandomTableModel) {
          table = choice;
        } else { // choice is a string, invalid table path
          return undefined;
        }
      } else { // choice isn't in current table, invalid table path
        return undefined;
      }
    }
    return table;
  }

  /**
   * Determines possible permutations, in order, of the titles of the concat table choices, to further randomize
   * a combined random choice.
   *
   * For example, a Parts concat table that has "location", "adjective", and "noun" sub-tables, the permutations would
   * be:
   *
   * * location
   * * adjective
   * * noun
   * * location, adjective, noun
   * * location, adjective
   * * location, noun
   * * adjective, noun
   */
  concatTablePermutations() {
    if (this.isConcatTable && typeof this.meta.concatTablePermutations === 'undefined') {
      const perms = [] as string[][];
      const choiceProps = this.choices.map((c) => c instanceof RandomTableModel ? c.id : c);
      const thisPerms = permute<string>(choiceProps)
      perms.push(...thisPerms)
      for (let l = this.choices.length-1; l > 0; l--) {
        const choiceCombinations = combinations<string>(choiceProps, l);
        for (const combo of choiceCombinations) {
          const choiceComboPermutations = permute<string>(combo)
          perms.push(...choiceComboPermutations);
        }
      }
      this.meta.concatTablePermutations = perms;
    }
    return this.meta.concatTablePermutations;
  }

  get diceExpression() {
    if (typeof this.meta.diceExpression === 'undefined') {
      const diceSides = [2, 4, 6, 8, 10, 12, 20, 100];
      let diceExpression: string | undefined;
      if (diceSides.includes(this.choices.length)) {
        diceExpression = `d${this.choices.length}`
      } else if (this.choices.length === 11) {
        diceExpression =  `2d6`;
      } else if (this.choices.length === 36) {
        diceExpression =  `d66`;
      } else {
        diceExpression = undefined;
      }
      this.meta.diceExpression = diceExpression;
    }
    return this.meta.diceExpression;
  }

  *choiceWithLabel() {
    for (let index = 0; index < this.choices.length; index++) {
      const choice = this.choices[index];
      let label: string;
      if (this.diceExpression === 'd66') {
        const digit1 = Math.floor(index / 6) + 1;
        const digit2 = index % 6 + 1;
        label = `${digit1}${digit2}`;
      } else if (this.diceExpression === '2d6') {
        label =`${index+2}`
      } else {
        label = (index+1).toString();
      }
      yield {choice, label};
    }
  }

  findChoice(choice: string) {
    return this.choices.find((c) => {
      return typeof c !== 'string' ? c.title === choice : c === choice;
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
      if (! this.isConcatTable) {
        // Mixed table. Return 1 choice. It might have been a concat table, so it might be a list of choices from that
        // table.
        const roll = this.getRollForTable();
        let choice = this.choices[roll];
        console.log(`RandomTableModel(${this.title}).randomChoice() roll, choice:`, roll, choice)
        if (typeof choice !== 'undefined') {
          if (typeof choice === 'string') {
            return choice;
          }
          return choice.randomChoice();
        }
      } else {
        // Concat table. Will be a list of choices. Some of those choices might have been concat tables, so it might be
        // a list of lists. (et cetera.)
        const choices = {} as RandomChoiceTree;
        for (const choice of this.choices) {
          const rt = choice as RandomTableModel;
          const c = rt.randomChoice();
          if (typeof c !== 'undefined') {
            choices[rt.id] = c;
          }
        }
        console.log('RandomTableModel.randomChoice() (ConcatTable)', choices);
        return choices;
      }
    }
  }

  choiceToString(c: RandomChoices): string {
    if (typeof c === 'string') {
      return c;
    }
    const permutations = this.concatTablePermutations();
    if (typeof permutations !== 'undefined') {
      const permutation = permutations[getRandomIntInclusive(0, permutations.length-1)];
      console.log('choiceToString() permutation', permutation)
      if (typeof permutation !== 'undefined') {
        let c2 = {} as { [key: string]: string };
        for (const prop of permutation) {
          if (typeof c[prop] === 'string') {
            c2[prop] = c[prop];
          } else {
            c2[prop] = c.toString();
          }
        }
        console.log('choiceToString() c2', c2)
        return Object.values(c2).join(' ');
      }
    }
    return Object.values(c).join(' ');
  }

  getRollForTable() {
    let roll: number;
    if (! this.diceExpression || this.diceExpression !== '2d6') {
      roll = getRandomIntInclusive(0, this.choices.length - 1); // d6 = 0-5, a table with 15 choices = 0-14, etc.
    } else { // Must be 2d6
      roll = getRandomIntInclusive(0, 5) + getRandomIntInclusive(0, 5); // 0-10
    }
    return roll;
  }

  depth(d = 1): number {
    return this.choices.reduce((d: number, c: string | RandomTableModel) => {
      if (typeof c === 'string') {
        return d;
      } else {
        const newMax = c.depth(d + 1);
        return newMax > d ? newMax : d;
      }
    }, d);
  }

}