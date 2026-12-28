/** The CRM takes 0 up to the points of the question, with at most 2 decimals. */
export function checkPoints(
  typed: string | undefined,
  saved: number | null | undefined,
  max: number
): "unchanged" | "changed" | "wrong" {
  if (typed === undefined) return "unchanged";
  const value = typed.trim();
  // Points can be corrected, but not taken back
  if (!value) return saved == null ? "unchanged" : "wrong";
  if (!/^(\d+(\.\d{1,2})?|\.\d{1,2})$/.test(value) || Number(value) > max) return "wrong";
  return saved != null && Number(value) === Number(saved) ? "unchanged" : "changed";
}
