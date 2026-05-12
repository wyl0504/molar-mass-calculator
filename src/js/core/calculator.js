import elements from '../data/elements.js';

/**
 * Walk the parse tree and compute molar mass.
 * @param {object} ast - Parse tree from parser.js
 * @returns {{ totalMass: number, breakdown: Array, formula: string }}
 */
export function calculate(ast) {
  const elementCounts = new Map();

  function walk(node, multiplier) {
    if (node.type === 'element') {
      const el = elements[node.symbol];
      if (!el) {
        throw new Error(`Unknown element: '${node.symbol}'`);
      }
      const total = node.count * multiplier;
      const current = elementCounts.get(node.symbol) || 0;
      elementCounts.set(node.symbol, current + total);
      return el.atomicMass * total;
    }

    if (node.type === 'compound') {
      let sum = 0;
      for (const child of node.children) {
        sum += walk(child, multiplier);
      }
      return sum;
    }

    if (node.type === 'group') {
      return walk(node.children, multiplier * node.subscript);
    }

    if (node.type === 'hydrate') {
      return walk(node.main, multiplier) + walk(node.waterCompound, multiplier * node.waterCount);
    }

    throw new Error(`Unknown node type: ${node.type}`);
  }

  const totalMass = walk(ast, 1);

  // Build breakdown array sorted by mass percentage descending
  const breakdown = [];
  for (const [symbol, count] of elementCounts) {
    const el = elements[symbol];
    const subtotal = el.atomicMass * count;
    breakdown.push({
      symbol: el.symbol,
      name: el.name,
      atomicNumber: el.atomicNumber,
      atomicMass: el.atomicMass,
      count,
      subtotal,
      percentage: (subtotal / totalMass) * 100
    });
  }

  breakdown.sort((a, b) => b.percentage - a.percentage);

  return { totalMass, breakdown };
}
