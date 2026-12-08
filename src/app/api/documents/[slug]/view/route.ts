import { NextResponse } from "next/server";
import { publicSharePath, recordOpen } from "@/lib/documents";

type Ctx = { params: Promise<{ slug: string }> };

export async function POST(_request: Request, context: Ctx) {
  const { slug } = await context.params;
  const doc = recordOpen(slug);
  if (!doc) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  return NextResponse.json({
    document: {
      slug: doc.slug,
      openCount: doc.open_count,
      lastOpenedAt: doc.last_opened_at,
      sharePath: publicSharePath(doc.slug),
    },
  });
}
