// Currency is unknown in a CSV, so numbers are shown without a symbol.
const nf = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });
export const formatNumber = (n: number) => nf.format(n);
export const formatPercent = (n: number | null) => (n === null ? "n/a" : `${n.toFixed(1)}%`);
