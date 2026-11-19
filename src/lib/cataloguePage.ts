/** Bound rendered catalogue work without truncating search or barcode lookup. */
export function cataloguePage<T>(items: readonly T[], requestedPage: number, size = 40) {
  if (!Number.isInteger(size) || size < 1) throw new Error('Page size must be a positive integer');
  const pages = Math.max(1, Math.ceil(items.length / size));
  const page = Math.min(pages - 1, Math.max(0, Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 0));
  return {items: items.slice(page * size, (page + 1) * size), page, pages};
}
