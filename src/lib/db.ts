import { DatabaseSync } from "node:sqlite";
import { dbPath } from "./paths";

let db: DatabaseSync | null = null;

export type DocumentType = "pdf" | "image" | "link";

export type DocumentRow = {
  id: number;
  slug: string;
  title: string;
  type: DocumentType;
  /** Absolute or relative filesystem path for pdf/image; URL for link */
  content: string;
  mime_type: string | null;
  original_name: string | null;
  open_count: number;
  last_opened_at: string | null;
  created_at: string;
};

export type FeedbackRow = {
  id: number;
  document_id: number;
  author_name: string | null;
  author_email: string | null;
  body: string;
  created_at: string;
};

export function getDb(): DatabaseSync {
  if (db) return db;

  const database = new DatabaseSync(dbPath());
  database.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('pdf', 'image', 'link')),
      content TEXT NOT NULL,
      mime_type TEXT,
      original_name TEXT,
      open_count INTEGER NOT NULL DEFAULT 0,
      last_opened_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      document_id INTEGER NOT NULL,
      author_name TEXT,
      author_email TEXT,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_feedback_document_id
      ON feedback(document_id);
  `);

  db = database;
  return database;
}
