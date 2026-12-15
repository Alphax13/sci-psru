import { readdirSync, readFileSync, copyFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

// Next 16 Windows exports can nest segment payloads where the router expects
// dot-separated filenames (vercel/next.js#85374). Copy only those generated
// payloads to their expected sibling names; retain original files.
export function normalizeStaticSegments(root) {
  const files = [];
  function walk(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) throw new Error("Symlink in static export");
      const path = join(directory, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile() && entry.name.endsWith(".txt")) files.push(path);
    }
  }
  walk(root);
  let copied = 0;
  for (const path of files) {
    const parts = relative(root, path).split(sep);
    const index = parts.findIndex((part) => part.startsWith("__next."));
    if (index < 0 || index === parts.length - 1) continue;
    const destination = join(root, ...parts.slice(0, index), parts.slice(index).join("."));
    try {
      const existing = readFileSync(destination);
      if (!existing.equals(readFileSync(path))) throw new Error("Static segment filename collision");
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      copyFileSync(path, destination);
      copied++;
    }
  }
  return copied;
}
