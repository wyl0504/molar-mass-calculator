/**
 * Format a number to 2 decimal places.
 */
export function formatMass(value) {
  return value.toFixed(2);
}

/**
 * Format a number to 4 decimal places (for element subtotals).
 */
export function formatPrecise(value) {
  return value.toFixed(4);
}

/**
 * Format percentage to 2 decimal places.
 */
export function formatPercent(value) {
  return value.toFixed(2);
}

/**
 * Reconstruct a canonical formula string from the AST.
 * Ensures proper capitalization and dot for hydrates.
 * e.g. "cuso4.5h2o" -> "CuSO4·5H2O"
 */
export function reconstructFormula(ast) {
  if (ast.type === 'element') {
    return ast.symbol + (ast.count > 1 ? ast.count : '');
  }
  if (ast.type === 'compound') {
    return ast.children.map(reconstructFormula).join('');
  }
  if (ast.type === 'group') {
    const inner = reconstructFormula(ast.children);
    const sub = ast.subscript > 1 ? ast.subscript : '';
    return '(' + inner + ')' + sub;
  }
  if (ast.type === 'hydrate') {
    const main = reconstructFormula(ast.main);
    const water = reconstructFormula(ast.waterCompound);
    return main + '·' + (ast.waterCount > 1 ? ast.waterCount : '') + water;
  }
  return '';
}

/**
 * Convert a formula string to use unicode subscript digits.
 * e.g. "H2O" -> "H₂O", "C6H12O6" -> "C₆H₁₂O₆"
 */
export function toSubscript(formula) {
  const subs = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
  // Replace digits that appear after a letter or ) or ]
  return formula.replace(/([A-Za-z)\]\)])?(\d+)/g, (match, prefix, digits) => {
    if (!prefix) return match;
    let result = '';
    for (const d of digits) {
      result += subs[d] || d;
    }
    return prefix + result;
  });
}
