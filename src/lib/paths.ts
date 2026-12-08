import fs from "node:fs";
import path from "node:path";

export function dataRoot(): string {
  return process.env.NEXUS_DATA_DIR
    ? path.resolve(process.env.NEXUS_DATA_DIR)
    : path.join(process.cwd(), "data");
}

export function uploadsDir(): string {
  const dir = path.join(dataRoot(), "uploads");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function dbPath(): string {
  const root = dataRoot();
  fs.mkdirSync(root, { recursive: true });
  return path.join(root, "nexus.db");
}
