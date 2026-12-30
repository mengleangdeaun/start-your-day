/** Starts the download of a file in the browser. */
export function downloadFile(filename: string, file: Blob) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/** Starts the download of a CSV file in the browser. */
export function downloadCsv(filename: string, text: string) {
  // Reading a response as text drops the byte order mark, and Excel needs it to show Khmer
  downloadFile(filename, new Blob(["\uFEFF", text], { type: "text/csv;charset=utf-8" }));
}
