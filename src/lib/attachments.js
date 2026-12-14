export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

export function inferMimeType(file) {
  if (file?.type) return file.type;
  const name = String(file?.name || "").toLowerCase();
  if (name.endsWith(".pdf")) return "application/pdf";
  if (name.endsWith(".png")) return "image/png";
  if (name.endsWith(".jpg") || name.endsWith(".jpeg")) return "image/jpeg";
  if (name.endsWith(".webp")) return "image/webp";
  if (name.endsWith(".gif")) return "image/gif";
  if (name.endsWith(".csv")) return "text/csv";
  if (name.endsWith(".md")) return "text/markdown";
  if (name.endsWith(".json")) return "application/json";
  return "text/plain";
}

export function readAttachment(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("No file selected."));
      return;
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      reject(new Error(`${file.name} exceeds the 10MB limit.`));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const comma = result.indexOf(",");
      const data = comma >= 0 ? result.slice(comma + 1) : result;
      if (!data) {
        reject(new Error(`Could not read ${file.name}.`));
        return;
      }
      resolve({
        name: file.name,
        mimeType: inferMimeType(file),
        data,
      });
    };
    reader.onerror = () => {
      reject(reader.error || new Error(`Failed to read ${file.name}.`));
    };
    reader.readAsDataURL(file);
  });
}
