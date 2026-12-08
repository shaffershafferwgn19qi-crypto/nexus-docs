import fs from "node:fs";
import { NextResponse } from "next/server";
import { getDocumentBySlug } from "@/lib/documents";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: Ctx) {
  const { slug } = await context.params;
  const doc = getDocumentBySlug(slug);
  if (!doc || doc.type === "link") {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  if (!fs.existsSync(doc.content)) {
    return NextResponse.json({ error: "file missing" }, { status: 404 });
  }

  const buffer = fs.readFileSync(doc.content);
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": doc.mime_type || "application/octet-stream",
      "Content-Disposition": `inline; filename="${encodeURIComponent(doc.original_name || "file")}"`,
      "Cache-Control": "private, max-age=60",
    },
  });
}
