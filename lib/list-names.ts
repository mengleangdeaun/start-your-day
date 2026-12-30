/** "Phnom Penh, Siem Reap and 3 more" */
export function listNames(items: { name: string }[]) {
  if (items.length === 0) return "—";
  const names = items.map(({ name }) => name);
  return names.length > 3 ? `${names.slice(0, 2).join(", ")} and ${names.length - 2} more` : names.join(", ");
}
