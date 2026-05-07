export function normalizePagination(page?: number, limit?: number) {
  const safePage = Math.max(1, page ?? 1);
  const rawLimit = limit ?? 10;
  const safeLimit = Math.min(100, Math.max(1, rawLimit));
  return { page: safePage, limit: safeLimit };
}
