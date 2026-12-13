import type {RandomTableData} from "~/types/TableTypes";
import {getRandomIntInclusive} from "~/utils/cluster-generator";

export type RandomChoiceTree = Array<string | RandomChoiceTree>;

export class RandomTable {

  type = "table" as const;
  schemaVersion = "1" as const;
  id: string;
  title: string;
  description: string;
  choices: Array<string | RandomTable>;

  constructor(data: RandomTableData) {
    this.id = data.id;
    this.title = data.title;
    this.description = data.description;
    this.choices = this.hydrateChoices(data.choices);
  }

  hydrateChoices(choices: Array<string | RandomTableData>) {
    const choicesModel = choices.map((choice) => {
      if (typeof choice === 'string') {
        return choice;
      } else {
        return new RandomTable(choice);
      }
    })
    return choicesModel;
  }

  findChoice(choice: string) {
    return this.choices.find((c) => {
      return typeof c !== 'string' ? c.title === choice : c === choice;
    })
  }

  randomChoice(): string | RandomChoiceTree | undefined {
    if (this.choices.length > 0) {
      if (! this.isConcatTable()) {
        const roll = getRandomIntInclusive(1, this.choices.length - 1)
        let choice = this.choices[roll];
        if (typeof choice !== 'undefined') {
          if (typeof choice === 'string') {
            return choice;
          }
          return choice.randomChoice();
        }
      } else {
        const choices = [] as RandomChoiceTree;
        for (const choice of this.choices) {
          const rt = choice as RandomTable;
          const c = rt.randomChoice();
          if (typeof c !== 'undefined') {
            choices.push(c)
          }
        }
        return choices;
      }
    }
  }

  isConcatTable() {
    if (this.choices.length > 0) {
      return this.choices
          .every((choice) => {
            return typeof choice !== 'string';
          });
    }
    return false;
  }

  depth(d = 1): number {
    return this.choices.reduce((d: number, c: string | RandomTable) => {
      if (typeof c === 'string') {
        return d;
      } else {
        const newMax = c.depth(d + 1);
        return newMax > d ? newMax : d;
      }
    }, d);
  }

}