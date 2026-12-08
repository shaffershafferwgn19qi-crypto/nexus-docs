import { getDb, type FeedbackRow } from "./db";
import { getDocumentBySlug } from "./documents";

export type CreateFeedbackInput = {
  slug: string;
  authorName?: string;
  authorEmail?: string;
  body: string;
};

export function serializeFeedback(row: FeedbackRow) {
  return {
    id: row.id,
    documentId: row.document_id,
    authorName: row.author_name,
    authorEmail: row.author_email,
    body: row.body,
    createdAt: row.created_at,
  };
}

export function listFeedbackForSlug(slug: string): FeedbackRow[] {
  const doc = getDocumentBySlug(slug);
  if (!doc) return [];

  return getDb()
    .prepare(
      `SELECT id, document_id, author_name, author_email, body, created_at
       FROM feedback
       WHERE document_id = ?
       ORDER BY datetime(created_at) DESC, id DESC`,
    )
    .all(doc.id) as FeedbackRow[];
}

export function countFeedbackForDocumentIds(
  documentIds: number[],
): Map<number, number> {
  const counts = new Map<number, number>();
  if (documentIds.length === 0) return counts;

  const placeholders = documentIds.map(() => "?").join(", ");
  const rows = getDb()
    .prepare(
      `SELECT document_id, COUNT(*) AS count
       FROM feedback
       WHERE document_id IN (${placeholders})
       GROUP BY document_id`,
    )
    .all(...documentIds) as Array<{ document_id: number; count: number }>;

  for (const row of rows) {
    counts.set(row.document_id, row.count);
  }
  return counts;
}

export function createFeedback(input: CreateFeedbackInput): FeedbackRow {
  const doc = getDocumentBySlug(input.slug);
  if (!doc) {
    throw new Error("Document not found");
  }

  const body = input.body.trim();
  if (!body) {
    throw new Error("Feedback body is required");
  }
  if (body.length > 5000) {
    throw new Error("Feedback is too long (max 5000 characters)");
  }

  const authorName = (input.authorName || "").trim().slice(0, 120) || null;
  const authorEmail = (input.authorEmail || "").trim().slice(0, 200) || null;
  if (authorEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authorEmail)) {
    throw new Error("Email looks invalid");
  }

  const createdAt = new Date().toISOString();
  const result = getDb()
    .prepare(
      `INSERT INTO feedback (document_id, author_name, author_email, body, created_at)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(doc.id, authorName, authorEmail, body, createdAt);

  const row = getDb()
    .prepare(
      `SELECT id, document_id, author_name, author_email, body, created_at
       FROM feedback WHERE id = ?`,
    )
    .get(Number(result.lastInsertRowid)) as FeedbackRow | undefined;

  if (!row) throw new Error("Failed to create feedback");
  return row;
}
