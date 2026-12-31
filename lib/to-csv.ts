/** Excel runs a value that starts like this as a formula */
const isFormula = (value: string) => /^[=+\-@\t\r]/.test(value);

/** The text of a CSV file. The first row holds the titles. */
export const toCsv = (rows: string[][]) =>
  rows
    .map((row) => row.map((value) => `"${(isFormula(value) ? `'${value}` : value).replaceAll('"', '""')}"`).join(","))
    .join("\r\n");
