/** Starts the download of a CSV file in the browser. */
export function downloadCsv(filename: string, text: string) {
  // Reading a response as text drops the byte order mark, and Excel needs it to show Khmer
  const url = URL.createObjectURL(new Blob(["\uFEFF", text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
