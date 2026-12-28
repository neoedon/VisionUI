export function save(text: string | Blob, filename: string) {
  const type = filename.endsWith(".json") ? "application/json" : "text/plain";
  const url = URL.createObjectURL(text instanceof Blob ? text : new Blob([text], { type: type + ";charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
