import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Simple JSON-file persistence. Keeps the demo free of native build steps
// while still exercising a real read/write/persist cycle.
const DATA_FILE = resolve(__dirname, "..", "data", "entries.json");

function ensureStore() {
  const dir = dirname(DATA_FILE);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  if (!existsSync(DATA_FILE)) writeFileSync(DATA_FILE, "[]", "utf8");
}

export function readEntries() {
  ensureStore();
  try {
    const raw = readFileSync(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeEntries(entries) {
  ensureStore();
  writeFileSync(DATA_FILE, JSON.stringify(entries, null, 2), "utf8");
}
