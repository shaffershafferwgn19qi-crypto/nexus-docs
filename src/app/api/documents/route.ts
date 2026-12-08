import { NextResponse } from "next/server";
import {
  createLinkDocument,
  createUploadDocument,
  listDocuments,
  publicSharePath,
} from "@/lib/documents";
import { LimitExceededError, assertCanCreateDocument } from "@/lib/entitlements";

function serialize(doc: ReturnType<typeof listDocuments>[number]) {
  return {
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
  };
}

export async function GET() {
  const docs = listDocuments().map(serialize);
  return NextResponse.json({ documents: docs });
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") || "";

  try {
    assertCanCreateDocument();

    if (contentType.includes("application/json")) {
      const body = (await request.json()) as {
        title?: string;
        url?: string;
      };
      const url = (body.url || "").trim();
      if (!url) {
        return NextResponse.json({ error: "url is required" }, { status: 400 });
      }
      let parsed: URL;
      try {
        parsed = new URL(url);
      } catch {
        return NextResponse.json({ error: "url must be absolute" }, { status: 400 });
      }
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return NextResponse.json(
          { error: "url must be http or https" },
          { status: 400 },
        );
      }
      const doc = createLinkDocument({
        title: (body.title || "").trim() || parsed.hostname,
        url: parsed.toString(),
      });
      return NextResponse.json({ document: serialize(doc) }, { status: 201 });
    }

    const form = await request.formData();
    const title = String(form.get("title") || "");
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "file is required" }, { status: 400 });
    }

    const mime = file.type || "application/octet-stream";
    const name = file.name || "upload";
    let type: "pdf" | "image" | null = null;

    if (mime === "application/pdf" || name.toLowerCase().endsWith(".pdf")) {
      type = "pdf";
    } else if (mime.startsWith("image/")) {
      type = "image";
    }

    if (!type) {
      return NextResponse.json(
        { error: "Only PDF or image uploads are supported" },
        { status: 400 },
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.byteLength === 0) {
      return NextResponse.json({ error: "file is empty" }, { status: 400 });
    }
    if (bytes.byteLength > 25 * 1024 * 1024) {
      return NextResponse.json(
        { error: "file exceeds 25MB limit" },
        { status: 400 },
      );
    }

    const doc = createUploadDocument({
      title: title || name,
      type,
      mimeType: type === "pdf" ? "application/pdf" : mime,
      originalName: name,
      bytes,
    });

    return NextResponse.json({ document: serialize(doc) }, { status: 201 });
  } catch (error) {
    if (error instanceof LimitExceededError) {
      return NextResponse.json(
        { error: error.message, code: "PLAN_LIMIT", upgradePath: "/pricing" },
        { status: 402 },
      );
    }
    const message = error instanceof Error ? error.message : "upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
