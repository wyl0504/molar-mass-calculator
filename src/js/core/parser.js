/**
 * Chemical formula tokenizer + recursive descent parser.
 *
 * Grammar:
 *   Formula  := Compound (HYDRATE NUMBER? Compound)?
 *   Compound := Unit+
 *   Unit     := ELEMENT NUMBER?
 *             | '(' Compound ')' NUMBER?
 *             | '[' Compound ']' NUMBER?
 */

import elements from '../data/elements.js';

const TOKEN_TYPES = {
  ELEMENT: 'ELEMENT',
  NUMBER: 'NUMBER',
  LPAREN: 'LPAREN',
  RPAREN: 'RPAREN',
  LBRACKET: 'LBRACKET',
  RBRACKET: 'RBRACKET',
  HYDRATE: 'HYDRATE'
};

function tokenize(input) {
  const tokens = [];
  let pos = 0;
  const len = input.length;

  while (pos < len) {
    const ch = input[pos];

    // Whitespace: skip
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      pos++;
      continue;
    }

    // Uppercase letter: start of element symbol
    if (ch >= 'A' && ch <= 'Z') {
      let symbol = ch;
      pos++;
      // Optional lowercase second letter
      if (pos < len && input[pos] >= 'a' && input[pos] <= 'z') {
        symbol += input[pos];
        pos++;
      }
      tokens.push({ type: TOKEN_TYPES.ELEMENT, value: symbol, position: pos - symbol.length });
      continue;
    }

    // Digits: subscript number
    if (ch >= '0' && ch <= '9') {
      let num = '';
      while (pos < len && input[pos] >= '0' && input[pos] <= '9') {
        num += input[pos];
        pos++;
      }
      tokens.push({ type: TOKEN_TYPES.NUMBER, value: parseInt(num, 10), position: pos - num.length });
      continue;
    }

    // Parentheses and brackets
    if (ch === '(') { tokens.push({ type: TOKEN_TYPES.LPAREN, position: pos }); pos++; continue; }
    if (ch === ')') { tokens.push({ type: TOKEN_TYPES.RPAREN, position: pos }); pos++; continue; }
    if (ch === '[') { tokens.push({ type: TOKEN_TYPES.LBRACKET, position: pos }); pos++; continue; }
    if (ch === ']') { tokens.push({ type: TOKEN_TYPES.RBRACKET, position: pos }); pos++; continue; }

    // Hydrate separator: middle dot or period
    if (ch === '·' || ch === '.') {
      tokens.push({ type: TOKEN_TYPES.HYDRATE, position: pos });
      pos++;
      continue;
    }

    // Invalid character
    throw new Error(`Invalid character '${ch}' at position ${pos}`);
  }

  return tokens;
}

function makeNode(type, props) {
  return { type, ...props };
}

class ParseContext {
  constructor(tokens) {
    this.tokens = tokens;
    this.pos = 0;
  }

  peek() {
    return this.pos < this.tokens.length ? this.tokens[this.pos] : null;
  }

  consume() {
    return this.tokens[this.pos++];
  }

  expect(type) {
    const token = this.peek();
    if (!token || token.type !== type) {
      throw new Error(`Expected ${type} but got ${token ? token.type : 'end of input'} at position ${token ? token.position : 'end'}`);
    }
    return this.consume();
  }

  isAtEnd() {
    return this.pos >= this.tokens.length;
  }
}

function parseFormula(ctx) {
  const main = parseCompound(ctx);

  // Check for hydrate
  if (!ctx.isAtEnd() && ctx.peek().type === TOKEN_TYPES.HYDRATE) {
    ctx.consume(); // consume HYDRATE

    // Optional water count
    let waterCount = 1;
    if (!ctx.isAtEnd() && ctx.peek().type === TOKEN_TYPES.NUMBER) {
      waterCount = ctx.consume().value;
    }

    const waterCompound = parseCompound(ctx);

    return makeNode('hydrate', { main, waterCount, waterCompound });
  }

  return main;
}

function parseCompound(ctx) {
  const children = [];

  while (!ctx.isAtEnd()) {
    const token = ctx.peek();

    // Stop at closing brackets, hydrate separator
    if (token.type === TOKEN_TYPES.RPAREN ||
        token.type === TOKEN_TYPES.RBRACKET ||
        token.type === TOKEN_TYPES.HYDRATE) {
      break;
    }

    children.push(parseUnit(ctx));
  }

  if (children.length === 0) {
    throw new Error('Expected an element or group');
  }

  if (children.length === 1) return children[0];
  return makeNode('compound', { children });
}

function parseUnit(ctx) {
  const token = ctx.peek();

  if (!token) {
    throw new Error('Unexpected end of formula');
  }

  if (token.type === TOKEN_TYPES.ELEMENT) {
    ctx.consume();
    if (!elements[token.value]) {
      throw new Error(`Unknown element: '${token.value}'`);
    }
    let count = 1;
    if (!ctx.isAtEnd() && ctx.peek().type === TOKEN_TYPES.NUMBER) {
      count = ctx.consume().value;
    }
    return makeNode('element', { symbol: token.value, count });
  }

  if (token.type === TOKEN_TYPES.LPAREN) {
    ctx.consume();
    const subFormula = parseCompound(ctx);
    ctx.expect(TOKEN_TYPES.RPAREN);
    let subscript = 1;
    if (!ctx.isAtEnd() && ctx.peek().type === TOKEN_TYPES.NUMBER) {
      subscript = ctx.consume().value;
    }
    return makeNode('group', { children: subFormula, subscript });
  }

  if (token.type === TOKEN_TYPES.LBRACKET) {
    ctx.consume();
    const subFormula = parseCompound(ctx);
    ctx.expect(TOKEN_TYPES.RBRACKET);
    let subscript = 1;
    if (!ctx.isAtEnd() && ctx.peek().type === TOKEN_TYPES.NUMBER) {
      subscript = ctx.consume().value;
    }
    return makeNode('group', { children: subFormula, subscript });
  }

  throw new Error(`Unexpected token '${token.type}' at position ${token.position}`);
}

/**
 * Normalize user input: fix capitalization and separators.
 * "h2o" -> "H2O", "cuso4.5h2o" -> "CuSO4·5H2O"
 */
function normalize(input) {
  // Strip trailing charge indicators: NH4+ → NH4, SO4-- → SO4, Fe+++ → Fe
  input = input.replace(/[+-]+$/, '');

  let result = '';
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    // Look at the already-normalized result, not the original input
    const prev = result.length > 0 ? result[result.length - 1] : null;

    if (ch === '.') {
      result += '·';
      continue;
    }

    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) {
      const isLetter = (c) => c && ((c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z'));
      const isStart = result.length === 0 || !isLetter(prev);

      // Uppercase mid-input = user intentionally started a new element
      if (ch >= 'A' && ch <= 'Z' && !isStart) {
        result += ch;
        continue;
      }

      if (isStart) {
        result += ch.toUpperCase();
        continue;
      }

      const prevIsUpper = prev && prev >= 'A' && prev <= 'Z';
      const prevIsLower = prev && prev >= 'a' && prev <= 'z';

      if (prevIsLower) {
        result += ch.toUpperCase();
        continue;
      }

      if (prevIsUpper) {
        const candidate = prev + ch.toLowerCase();
        const el = elements[candidate];
        // Only match common elements (Z <= 98) to avoid ambiguity
        // with superheavy elements like Cn, Nh that no student uses
        if (el && el.atomicNumber <= 98) {
          result += ch.toLowerCase();
          continue;
        }
        result += ch.toUpperCase();
        continue;
      }

      result += ch;
      continue;
    }

    result += ch;
  }
  return result;
}

/**
 * Parse a chemical formula string into an AST.
 * @param {string} input - e.g. "H2O", "Ca(OH)2", "CuSO4·5H2O"
 * @returns {object} AST root node
 */
/**
 * Aggressive normalization: treat every letter as if it needs normalization.
 * Used as fallback when standard normalize produces an invalid formula.
 */
function normalizeAggressive(input) {
  let result = '';
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const prev = result.length > 0 ? result[result.length - 1] : null;

    if (ch === '.') { result += '·'; continue; }

    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) {
      const isLetter = (c) => c && ((c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z'));
      const isStart = result.length === 0 || !isLetter(prev);

      if (isStart) { result += ch.toUpperCase(); continue; }

      const prevIsUpper = prev && prev >= 'A' && prev <= 'Z';
      const prevIsLower = prev && prev >= 'a' && prev <= 'z';

      if (prevIsLower) { result += ch.toUpperCase(); continue; }

      if (prevIsUpper) {
        const candidate = prev + ch.toLowerCase();
        const el = elements[candidate];
        if (el && el.atomicNumber <= 98) { result += ch.toLowerCase(); continue; }
        result += ch.toUpperCase(); continue;
      }

      result += ch; continue;
    }
    result += ch;
  }
  return result;
}

export function parse(input) {
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    throw new Error('Please enter a chemical formula');
  }

  // Try standard normalization first (respects user's uppercase choices)
  const tryParse = (normalized) => {
    const tokens = tokenize(normalized);
    const ctx = new ParseContext(tokens);
    const ast = parseFormula(ctx);
    if (!ctx.isAtEnd()) {
      throw new Error(`Unexpected token '${ctx.peek().type}' at position ${ctx.peek().position}`);
    }
    return ast;
  };

  try {
    return tryParse(normalize(trimmed));
  } catch (e1) {
    // Fallback: aggressive normalization for all-caps inputs like "FE2O3"
    if (trimmed !== normalize(trimmed) || /[A-Z]{2,}/.test(trimmed)) {
      try {
        return tryParse(normalizeAggressive(trimmed));
      } catch (e2) {
        // Throw the original error
      }
    }
    throw e1;
  }
}

export { TOKEN_TYPES, tokenize };
