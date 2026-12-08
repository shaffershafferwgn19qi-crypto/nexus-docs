import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { getDb, type DocumentRow, type DocumentType } from "./db";
import { uploadsDir } from "./paths";

export function createSlug(): string {
  return randomBytes(9).toString("base64url");
}

export function listDocuments(): DocumentRow[] {
  const rows = getDb()
    .prepare(
      `SELECT id, slug, title, type, content, mime_type, original_name,
              open_count, last_opened_at, created_at
       FROM documents
       ORDER BY datetime(created_at) DESC`,
    )
    .all() as DocumentRow[];
  return rows;
}

export function getDocumentBySlug(slug: string): DocumentRow | null {
  const row = getDb()
    .prepare(
      `SELECT id, slug, title, type, content, mime_type, original_name,
              open_count, last_opened_at, created_at
       FROM documents WHERE slug = ?`,
    )
    .get(slug) as DocumentRow | undefined;
  return row ?? null;
}

export function recordOpen(slug: string): DocumentRow | null {
  const now = new Date().toISOString();
  getDb()
    .prepare(
      `UPDATE documents
       SET open_count = open_count + 1,
           last_opened_at = ?
       WHERE slug = ?`,
    )
    .run(now, slug);
  return getDocumentBySlug(slug);
}

export type CreateLinkInput = {
  title: string;
  url: string;
};

export function createLinkDocument(input: CreateLinkInput): DocumentRow {
  const slug = createSlug();
  const createdAt = new Date().toISOString();
  getDb()
    .prepare(
      `INSERT INTO documents (slug, title, type, content, mime_type, original_name, open_count, last_opened_at, created_at)
       VALUES (?, ?, 'link', ?, NULL, NULL, 0, NULL, ?)`,
    )
    .run(slug, input.title.trim() || input.url, input.url.trim(), createdAt);

  const doc = getDocumentBySlug(slug);
  if (!doc) throw new Error("Failed to create link document");
  return doc;
}

export type CreateUploadInput = {
  title: string;
  type: Exclude<DocumentType, "link">;
  mimeType: string;
  originalName: string;
  bytes: Buffer;
};

export function createUploadDocument(input: CreateUploadInput): DocumentRow {
  const slug = createSlug();
  const createdAt = new Date().toISOString();
  const ext = path.extname(input.originalName) || (input.type === "pdf" ? ".pdf" : "");
  const storedName = `${slug}${ext}`;
  const filePath = path.join(uploadsDir(), storedName);
  fs.writeFileSync(filePath, input.bytes);

  getDb()
    .prepare(
      `INSERT INTO documents (slug, title, type, content, mime_type, original_name, open_count, last_opened_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, NULL, ?)`,
    )
    .run(
      slug,
      input.title.trim() || input.originalName,
      input.type,
      filePath,
      input.mimeType,
      input.originalName,
      createdAt,
    );

  const doc = getDocumentBySlug(slug);
  if (!doc) throw new Error("Failed to create upload document");
  return doc;
}

export function publicSharePath(slug: string): string {
  return `/d/${slug}`;
}
