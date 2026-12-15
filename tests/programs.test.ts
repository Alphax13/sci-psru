import { test } from "node:test";
import assert from "node:assert/strict";
import base from "../src/config/programs.verified.json";
import details from "../src/config/programs.details.json";
import evidence from "../src/config/program-documents.verified.json";
import {
  parseProgramCatalog,
  safeProgramDocument,
} from "../src/features/programs/model";
import {
  parseProgramQuery,
  programsHref,
  filterPrograms,
} from "../src/features/programs/query";
import { getPrograms } from "../src/lib/integrations/programs";
test("catalogue has stable unique routes and explicit unknown admission status", () => {
  const result = parseProgramCatalog(base, details, evidence);
  assert.equal(result.items.length, base.items.length);
  assert.equal(
    new Set(result.items.map((p) => p.slug)).size,
    result.items.length,
  );
  for (const p of result.items) assert.equal(p.admissionStatus, "unknown");
});
test("every published summary has a checked PDF and source page", () => {
  const { items } = parseProgramCatalog(base, details, evidence);
  assert.equal(items.filter((p) => p.overview).length, 9);
  for (const p of items.filter((p) => p.overview || p.careerPaths)) {
    assert.equal(p.document?.status, "checked");
    assert.ok(p.overviewPage && p.careersPage);
    assert.ok(safeProgramDocument(p.document!.pdfUrl!, "pdf"));
  }
});
test("conflicting cover and missing graduate PDFs never publish unsupported summaries or download links", () => {
  const { items } = parseProgramCatalog(base, details, evidence);
  const health = items.find((p) => p.slug === "public-health")!;
  assert.equal(health.document?.status, "review-required");
  assert.equal(health.pdfUrl, null);
  assert.equal(health.document?.pdfUrl, null);
  assert.equal(health.overview, null);
  assert.equal(health.careerPaths, null);
  for (const p of items.filter((p) => p.level !== "bachelor")) {
    assert.equal(p.document, null);
    assert.equal(p.overview, null);
    assert.equal(p.careerPaths, null);
  }
});
test("document allowlist rejects credentials, non-PDF routes, arbitrary query and offsite hosts", () => {
  const good = evidence.documents.u1;
  assert.ok(safeProgramDocument(good.viewerUrl, "viewer"));
  assert.ok(safeProgramDocument(good.pdfUrl!, "pdf"));
  for (const url of [
    "javascript:alert(1)",
    "https://drive.usercontent.google.com.evil.example/uc?id=test&export=download",
    good.pdfUrl! + "&redirect=https://evil.example",
    good.pdfUrl!.replace("https://", "https://user:pass@"),
    good.pdfUrl!.replace("/uc?", "/other?"),
  ])
    assert.equal(safeProgramDocument(url, "pdf"), false);
});
test("catalogue rejects mismatched PDF identity and content without evidence", () => {
  const wrong = structuredClone(evidence);
  wrong.documents.u1.pdfUrl = evidence.documents.u2.pdfUrl;
  assert.throws(() => parseProgramCatalog(base, details, wrong));
  const unsupported = structuredClone(details);
  unsupported.records.u1.overviewPage = null as unknown as number;
  assert.throws(() => parseProgramCatalog(base, unsupported, evidence));
  const duplicate = structuredClone(details);
  duplicate.records.u2.slug = duplicate.records.u1.slug;
  assert.throws(() => parseProgramCatalog(base, duplicate, evidence));
});
test("search combines Thai names, curriculum years and degree level without claiming admission availability", () => {
  const { items } = parseProgramCatalog(base, details, evidence);
  assert.equal(
    filterPrograms(items, { q: "เคมี 2569", level: "all" })[0].slug,
    "chemistry",
  );
  assert.equal(
    filterPrograms(items, { q: "คหกรรมศาสตร์", level: "master" }).length,
    1,
  );
  assert.equal(
    filterPrograms(items, { q: "ไม่มีหลักสูตรนี้", level: "all" }).length,
    0,
  );
  assert.equal(
    filterPrograms(items, { q: "2570", level: "all" })[0].slug,
    "physics-medical-equipment",
  );
});
test("query parsing bounds input and links preserve search/level safely", () => {
  assert.deepEqual(
    parseProgramQuery({ q: "  เคมี\n2569 ", level: "bachelor" }),
    { q: "เคมี 2569", level: "bachelor" },
  );
  assert.equal(
    parseProgramQuery({ level: "not-a-level", q: "x".repeat(200) }).q.length,
    120,
  );
  assert.equal(parseProgramQuery({ level: "not-a-level" }).level, "all");
  const url = new URL(
    programsHref({ q: "เคมี & วิจัย", level: "master" }),
    "https://local.example",
  );
  assert.equal(url.searchParams.get("q"), "เคมี & วิจัย");
  assert.equal(url.searchParams.get("level"), "master");
  assert.equal(programsHref({ q: "", level: "all" }), "/programs");
});
test("disabled programs return unavailable, empty items and unknown freshness", async () => {
  const previous = process.env.PROGRAMS_ENABLED;
  try {
    process.env.PROGRAMS_ENABLED = "false";
    const result = await getPrograms();
    assert.equal(result.state, "unavailable");
    assert.deepEqual(result.items, []);
    assert.equal(result.checkedAt, null);
  } finally {
    if (previous === undefined) delete process.env.PROGRAMS_ENABLED;
    else process.env.PROGRAMS_ENABLED = previous;
  }
});
