/**
 * Tokenize strings.
 *
 * Tokens are defined as being separated by whitespace, comma, semicolon, parenthesis, square brackets, curly braces,
 * math operators (=, +, -, /, *, ^).
 */

// Splits the string into tokens in one shot. This will capture non-whitespace separators.
const tokenSeparatorRE = /\s|([,;])|(\()|(\))|([\[\]])|([{}])|([+\-\/*^])/g;

const nextTokenRE = /\s*((?:[,;\(\)\[\]\{\}+\-\/*^]|[^\s,;\(\)\[\]\{\}+\-\/*^]*))/g;

interface TokenDataType {
  token: string;
  remaining: string;
}

export function* tokenizer(str: string) {
  const nextToken = new RegExp(nextTokenRE);
  let res = null as RegExpExecArray | null;
  while (res = nextToken.exec(str)) {
    if (res.length > 1) {
      yield {
        token: res[1],
        remaining: str.slice(nextToken.lastIndex)
      } as TokenDataType;
    } else {
      break;
    }
  }
}