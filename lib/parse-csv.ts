/** The rows of a CSV file, keyed by the titles in its first line. Empty lines are left out. */
export function parseCsv(text: string): Record<string, string>[] {
  const [titles, ...rows] = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((line) => /[^\s,"]/.test(line))
    .map((line) =>
      line
        .split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/)
        .map((value) => value.trim().replace(/^"|"$/g, "").replace(/""/g, '"'))
    );

  return rows.map((row) => Object.fromEntries(titles.map((title, i) => [title, row[i] ?? ""])));
}
