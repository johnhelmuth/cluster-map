
import type {ParseResult} from "@exodus/schemasafe";
import {RollableTableData} from "~/types/TableTypes";
import {isRollableTableData, parseRollableTableData} from "~/utils/import-validator";

// https://nitro.unjs.io/guide/assets#server-assets
const assets = useStorage('assets:rollable-tables');

export default defineEventHandler(async (event) => {

  const tables = [] as RollableTableData[];
  const parseErrors = [] as Array<[any, ParseResult]>;

  const tableKeys = await assets.keys();
  const tableData = await assets.getItems(tableKeys);
  for await (const {key, value: tableDoc} of tableData) {
    if (isRollableTableData(tableDoc)) {
      tables.push(tableDoc);
    } else {
      const parseResults = parseRollableTableData(JSON.stringify(tableDoc));
      parseErrors.push([tableDoc, parseResults])
    }
  }
  if (parseErrors.length > 0) {
    console.warn('parseErrors', parseErrors);
  }

  return {tables, parseErrors};
})
