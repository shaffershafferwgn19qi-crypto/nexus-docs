import { NextResponse } from "next/server";
import { getDocumentBySlug, publicSharePath } from "@/lib/documents";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: Ctx) {
  const { slug } = await context.params;
  const doc = getDocumentBySlug(slug);
  if (!doc) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  return NextResponse.json({
    document: {
      id: doc.id,
      slug: doc.slug,
      title: doc.title,
      type: doc.type,
      mimeType: doc.mime_type,
      originalName: doc.original_name,
      openCount: doc.open_count,
      lastOpenedAt: doc.last_opened_at,
      createdAt: doc.created_at,
      sharePath: publicSharePath(doc.slug),
      linkUrl: doc.type === "link" ? doc.content : null,
    },
  });
}
