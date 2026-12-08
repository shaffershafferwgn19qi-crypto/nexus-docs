import { NextResponse } from "next/server";
import { getDocumentBySlug } from "@/lib/documents";
import {
  createFeedback,
  listFeedbackForSlug,
  serializeFeedback,
} from "@/lib/feedback";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: Ctx) {
  const { slug } = await context.params;
  const doc = getDocumentBySlug(slug);
  if (!doc) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const feedback = listFeedbackForSlug(slug).map(serializeFeedback);
  return NextResponse.json({
    slug,
    count: feedback.length,
    feedback,
  });
}

export async function POST(request: Request, context: Ctx) {
  const { slug } = await context.params;
  const doc = getDocumentBySlug(slug);
  if (!doc) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    let authorName = "";
    let authorEmail = "";
    let body = "";

    if (contentType.includes("application/json")) {
      const payload = (await request.json()) as {
        authorName?: string;
        authorEmail?: string;
        body?: string;
        message?: string;
      };
      authorName = String(payload.authorName || "");
      authorEmail = String(payload.authorEmail || "");
      body = String(payload.body || payload.message || "");
    } else {
      const form = await request.formData();
      authorName = String(form.get("authorName") || form.get("name") || "");
      authorEmail = String(form.get("authorEmail") || form.get("email") || "");
      body = String(form.get("body") || form.get("message") || "");
    }

    const row = createFeedback({
      slug,
      authorName,
      authorEmail,
      body,
    });

    return NextResponse.json(
      { feedback: serializeFeedback(row) },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "feedback failed";
    const status =
      message === "Document not found"
        ? 404
        : message.includes("required") ||
            message.includes("invalid") ||
            message.includes("too long")
          ? 400
          : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
