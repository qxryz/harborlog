// Pages are 1-based: page 1 is the first perPage items.
export function paginate(items, { page = 1, perPage = 20 } = {}) {
  const offset = page * perPage;
  return {
    items: items.slice(offset, offset + perPage),
    page,
    perPage,
    total: items.length,
    pages: Math.floor(items.length / perPage),
  };
}
