/** Pure helpers for the personal progress dashboard. */
export function percentage(value, total) {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}
export function countCompleted(items, predicate = item => Boolean(item.done)) {
  return items.filter(predicate).length;
}
