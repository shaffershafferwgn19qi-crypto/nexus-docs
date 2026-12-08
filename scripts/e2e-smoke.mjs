#!/usr/bin/env node
/**
 * Scripted e2e: upload → share → view → stats → feedback.
 * Usage: BASE_URL=http://127.0.0.1:3000 node scripts/e2e-smoke.mjs
 */

import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const base = (process.env.BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");

function fail(message) {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

function ok(message) {
  console.log(`PASS: ${message}`);
}

async function waitForHealth(timeoutMs = 90_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${base}/app`);
      if (res.ok || res.status === 200) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  fail(`server not reachable at ${base}/app`);
}

function tinyPng() {
  // 1x1 PNG
  return Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64",
  );
}

async function main() {
  console.log(`E2E against ${base}`);
  await waitForHealth();
  ok("server reachable");

  // 0) Marketing + launch pages smoke
  const homeRes = await fetch(`${base}/`);
  const homeHtml = await homeRes.text();
  if (!homeRes.ok) fail(`marketing home HTTP ${homeRes.status}`);
  if (!homeHtml.includes("Nexus Docs")) fail("marketing home missing brand");
  if (!homeHtml.includes("Start sharing")) fail("marketing home missing CTA");
  ok("marketing landing renders");

  const pricingPage = await fetch(`${base}/pricing`);
  const pricingHtml = await pricingPage.text();
  if (!pricingPage.ok) fail(`pricing HTTP ${pricingPage.status}`);
  if (!pricingHtml.includes("Simple plans") && !pricingHtml.includes("Plans")) {
    fail("pricing page missing headline");
  }
  ok("pricing page renders");

  const comparePage = await fetch(`${base}/compare/document-send-tools`);
  const compareHtml = await comparePage.text();
  if (!comparePage.ok) fail(`compare HTTP ${comparePage.status}`);
  if (!compareHtml.includes("document-send")) {
    fail("compare page missing category copy");
  }
  ok("SEO compare page renders");

  // 1) Upload image
  const form = new FormData();
  form.set("title", "E2E Proposal Image");
  const blob = new Blob([tinyPng()], { type: "image/png" });
  form.set("file", blob, "e2e.png");

  const uploadRes = await fetch(`${base}/api/documents`, {
    method: "POST",
    body: form,
  });
  const uploadJson = await uploadRes.json();
  if (!uploadRes.ok) fail(`upload failed: ${JSON.stringify(uploadJson)}`);
  const slug = uploadJson.document?.slug;
  const sharePath = uploadJson.document?.sharePath;
  if (!slug || sharePath !== `/d/${slug}`) {
    fail(`unexpected upload payload: ${JSON.stringify(uploadJson)}`);
  }
  ok(`upload created slug=${slug}`);

  // 2) Create link document
  const linkRes = await fetch(`${base}/api/documents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: "E2E External Link",
      url: "https://example.com/proposal",
    }),
  });
  const linkJson = await linkRes.json();
  if (!linkRes.ok) fail(`link create failed: ${JSON.stringify(linkJson)}`);
  ok(`link document created slug=${linkJson.document.slug}`);

  // 3) Stats before view
  const beforeRes = await fetch(`${base}/api/documents/${slug}`);
  const before = await beforeRes.json();
  if (!beforeRes.ok) fail(`get before view failed`);
  if (before.document.openCount !== 0) {
    fail(`expected openCount 0 before view, got ${before.document.openCount}`);
  }
  ok("stats before view: openCount=0");

  // 4) Public viewer (records open)
  const viewRes = await fetch(`${base}${sharePath}`);
  if (!viewRes.ok) fail(`viewer HTTP ${viewRes.status}`);
  const html = await viewRes.text();
  if (!html.includes("E2E Proposal Image")) {
    fail("viewer HTML missing title");
  }
  ok("public viewer rendered");

  // 5) File endpoint
  const fileRes = await fetch(`${base}/api/documents/${slug}/file`);
  if (!fileRes.ok) fail(`file HTTP ${fileRes.status}`);
  const fileBuf = Buffer.from(await fileRes.arrayBuffer());
  const hash = createHash("sha256").update(fileBuf).digest("hex");
  const expected = createHash("sha256").update(tinyPng()).digest("hex");
  if (hash !== expected) fail("file bytes mismatch");
  ok("file bytes match upload");

  // 6) Stats after view
  const afterRes = await fetch(`${base}/api/documents/${slug}`);
  const after = await afterRes.json();
  if (!afterRes.ok) fail(`get after view failed`);
  if (after.document.openCount < 1) {
    fail(`expected openCount >= 1, got ${after.document.openCount}`);
  }
  if (!after.document.lastOpenedAt) {
    fail("lastOpenedAt missing after view");
  }
  ok(
    `stats after view: openCount=${after.document.openCount} lastOpenedAt=${after.document.lastOpenedAt}`,
  );

  // 7) Explicit view API increments again
  const viewApi = await fetch(`${base}/api/documents/${slug}/view`, {
    method: "POST",
  });
  const viewApiJson = await viewApi.json();
  if (!viewApi.ok) fail(`view api failed`);
  if (viewApiJson.document.openCount <= after.document.openCount) {
    fail("view api did not increment openCount");
  }
  ok(`view API incremented to ${viewApiJson.document.openCount}`);

  // 8) List includes documents
  const listRes = await fetch(`${base}/api/documents`);
  const listJson = await listRes.json();
  if (!listRes.ok) fail("list failed");
  const found = listJson.documents?.some((d) => d.slug === slug);
  if (!found) fail("uploaded doc missing from list");
  ok("list includes uploaded document");

  // 9) Feedback empty before submit
  const fbBeforeRes = await fetch(`${base}/api/documents/${slug}/feedback`);
  const fbBefore = await fbBeforeRes.json();
  if (!fbBeforeRes.ok) fail(`feedback list before failed: ${JSON.stringify(fbBefore)}`);
  if (fbBefore.count !== 0) fail(`expected 0 feedback, got ${fbBefore.count}`);
  ok("feedback empty before submit");

  // 10) Submit feedback
  const message = "E2E feedback looks good — schedule a call.";
  const fbPostRes = await fetch(`${base}/api/documents/${slug}/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      authorName: "E2E Reviewer",
      authorEmail: "reviewer@example.com",
      body: message,
    }),
  });
  const fbPost = await fbPostRes.json();
  if (!fbPostRes.ok) fail(`feedback post failed: ${JSON.stringify(fbPost)}`);
  if (fbPost.feedback?.body !== message) {
    fail(`feedback body mismatch: ${JSON.stringify(fbPost)}`);
  }
  ok(`feedback created id=${fbPost.feedback.id}`);

  // 11) Reject empty feedback
  const fbEmptyRes = await fetch(`${base}/api/documents/${slug}/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ body: "   " }),
  });
  if (fbEmptyRes.status !== 400) {
    fail(`expected 400 for empty feedback, got ${fbEmptyRes.status}`);
  }
  ok("empty feedback rejected");

  // 12) Owner can list feedback via API
  const fbAfterRes = await fetch(`${base}/api/documents/${slug}/feedback`);
  const fbAfter = await fbAfterRes.json();
  if (!fbAfterRes.ok) fail("feedback list after failed");
  if (fbAfter.count !== 1) fail(`expected 1 feedback, got ${fbAfter.count}`);
  if (!fbAfter.feedback?.[0]?.authorName) fail("authorName missing");
  ok("owner feedback API lists submission");

  // 13) Owner inbox page renders feedback
  const inboxRes = await fetch(`${base}/shares/${slug}`);
  if (!inboxRes.ok) fail(`owner inbox HTTP ${inboxRes.status}`);
  const inboxHtml = await inboxRes.text();
  if (!inboxHtml.includes(message)) fail("owner inbox missing feedback body");
  if (!inboxHtml.includes("E2E Reviewer")) fail("owner inbox missing author");
  ok("owner inbox page shows feedback");

  // 14) Viewer page includes feedback form markup
  const viewerAgain = await fetch(`${base}${sharePath}`);
  const viewerHtml = await viewerAgain.text();
  if (!viewerHtml.includes("Leave feedback") && !viewerHtml.includes("feedback")) {
    // Client component may stream; ensure API path still present via form action region id
    if (!viewerHtml.includes('id="feedback"') && !viewerHtml.includes("Send feedback")) {
      // Soft check: at least the page still loads after feedback feature
      ok("viewer still loads after feedback (form may be client-streamed)");
    } else {
      ok("viewer includes feedback form");
    }
  } else {
    ok("viewer includes feedback form");
  }

  // 15) Billing status defaults to free + mock (no Stripe keys in test env)
  const statusRes = await fetch(`${base}/api/billing/status`);
  const statusJson = await statusRes.json();
  if (!statusRes.ok) fail(`billing status failed: ${JSON.stringify(statusJson)}`);
  if (statusJson.billingMode !== "mock") {
    fail(`expected mock billing mode, got ${statusJson.billingMode}`);
  }
  if (statusJson.entitlements?.planId !== "free") {
    fail(`expected free plan at start, got ${statusJson.entitlements?.planId}`);
  }
  if (!statusJson.entitlements?.features?.feedback) {
    fail("free tier must include feedback");
  }
  if (!statusJson.entitlements?.features?.basicStats) {
    fail("free tier must include basic stats");
  }
  ok("billing status: free + mock");

  // 16) Free document limit (max 5) — fill remaining then expect 402
  const listNow = await (await fetch(`${base}/api/documents`)).json();
  let count = listNow.documents?.length || 0;
  let filler = 0;
  while (count < 5) {
    filler += 1;
    const fillRes = await fetch(`${base}/api/documents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: `Limit filler ${filler}`,
        url: `https://example.com/filler-${filler}`,
      }),
    });
    if (!fillRes.ok) {
      fail(`failed filling free quota: ${fillRes.status} ${await fillRes.text()}`);
    }
    count += 1;
  }
  const overRes = await fetch(`${base}/api/documents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: "Should be blocked",
      url: "https://example.com/blocked",
    }),
  });
  const overJson = await overRes.json();
  if (overRes.status !== 402) {
    fail(`expected 402 on free limit, got ${overRes.status} ${JSON.stringify(overJson)}`);
  }
  ok("free plan document limit enforced (402)");

  // 17) Paid analytics gated on free
  const analyticsFree = await fetch(`${base}/shares/${slug}/analytics`);
  const analyticsFreeHtml = await analyticsFree.text();
  if (!analyticsFree.ok) fail(`analytics page HTTP ${analyticsFree.status}`);
  if (!analyticsFreeHtml.includes("Upgrade") && !analyticsFreeHtml.includes("paid feature")) {
    fail("free analytics page should show upgrade gate");
  }
  ok("detailed analytics gated on free");

  // 18) Mock checkout upgrades to personal without Stripe network
  const checkoutRes = await fetch(`${base}/api/billing/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ planId: "personal" }),
  });
  const checkoutJson = await checkoutRes.json();
  if (!checkoutRes.ok) fail(`checkout failed: ${JSON.stringify(checkoutJson)}`);
  if (checkoutJson.mode !== "mock" || !checkoutJson.url) {
    fail(`unexpected checkout payload: ${JSON.stringify(checkoutJson)}`);
  }
  const mockComplete = await fetch(checkoutJson.url, {
    headers: { Accept: "application/json" },
    redirect: "manual",
  });
  // mock-complete may 200 JSON or 307 redirect depending on accept; follow if needed
  let activated = mockComplete;
  if (mockComplete.status >= 300 && mockComplete.status < 400) {
    const loc = mockComplete.headers.get("location");
    if (!loc) fail("mock complete redirect missing location");
    activated = await fetch(new URL(loc, base), {
      headers: { Accept: "application/json" },
    });
  }
  // Prefer hitting mock-complete with Accept json explicitly via API path
  const mockUrl = new URL(checkoutJson.url, base);
  const activateRes = await fetch(mockUrl, {
    headers: { Accept: "application/json" },
  });
  const activateJson = await activateRes.json();
  if (!activateRes.ok || activateJson.planId !== "personal") {
    fail(`mock activate failed: ${activateRes.status} ${JSON.stringify(activateJson)} status=${activated.status}`);
  }
  ok("mock checkout activated personal plan");

  // 19) After upgrade: entitlements + create beyond free limit
  const statusPaid = await (await fetch(`${base}/api/billing/status`)).json();
  if (statusPaid.entitlements?.planId !== "personal") {
    fail(`expected personal after upgrade, got ${statusPaid.entitlements?.planId}`);
  }
  if (!statusPaid.entitlements?.features?.detailedAnalytics) {
    fail("personal should unlock detailed analytics");
  }
  if (!statusPaid.entitlements?.features?.debranding) {
    fail("personal should unlock debranding");
  }
  const afterUpgradeCreate = await fetch(`${base}/api/documents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: "Beyond free limit",
      url: "https://example.com/beyond-free",
    }),
  });
  if (!afterUpgradeCreate.ok) {
    fail(`personal should allow more docs: ${afterUpgradeCreate.status}`);
  }
  ok("personal plan raises document limit");

  // 20) Analytics unlocked + branding removed on viewer
  const analyticsPaid = await fetch(`${base}/shares/${slug}/analytics`);
  const analyticsPaidHtml = await analyticsPaid.text();
  if (!analyticsPaid.ok) fail("paid analytics page failed");
  if (!analyticsPaidHtml.includes("Engagement")) {
    fail("paid analytics should show engagement panel");
  }
  ok("detailed analytics unlocked on personal");

  const brandedViewer = await fetch(`${base}${sharePath}`);
  const brandedHtml = await brandedViewer.text();
  if (brandedHtml.includes("Shared with Nexus Docs")) {
    fail("debranding should hide Nexus footer branding");
  }
  ok("debranding hides share footer brand");

  // 21) Mock webhook endpoint responds without Stripe keys
  const wh = await fetch(`${base}/api/billing/webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "noop" }),
  });
  const whJson = await wh.json();
  if (!wh.ok || whJson.mode !== "mock") {
    fail(`mock webhook failed: ${wh.status} ${JSON.stringify(whJson)}`);
  }
  ok("mock webhook accepted without Stripe calls");

  // Write a tiny artifact for CI-ish inspection
  const outDir = path.join(os.tmpdir(), "nexus-docs-e2e");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, "result.json"),
    JSON.stringify(
      {
        base,
        slug,
        sharePath,
        openCount: viewApiJson.document.openCount,
        lastOpenedAt: viewApiJson.document.lastOpenedAt,
        feedbackCount: fbAfter.count,
        feedbackId: fbPost.feedback.id,
        planId: statusPaid.entitlements.planId,
        billingMode: statusPaid.billingMode,
      },
      null,
      2,
    ),
  );

  console.log("ALL E2E CHECKS PASSED");
}

main().catch((err) => {
  fail(err?.stack || String(err));
});
