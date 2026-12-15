import { test } from "node:test";
import assert from "node:assert/strict";
import { getPublicationConfig } from "../src/config/publication";
import { checkReleaseConfiguration } from "../src/config/readiness";
import robots from "../src/app/robots";
import sitemap from "../src/app/sitemap";

test("publication config fails closed for invalid or private origin without throwing", () => {
  for (const SITE_URL of [
    undefined,
    "",
    "not a URL",
    "http://faculty.edu",
    "https://user:secret@faculty.edu/",
    "https://faculty.edu:8443/",
    "https://faculty.edu/path",
    "https://faculty.edu/?token=secret",
    "https://faculty.edu/#hash",
    "https://localhost",
    "https://127.0.0.1",
    "https://[::1]",
    "https://service.internal",
    "https://example.com",
    "https://site.test",
    "https://-bad.edu",
    "https://bad..edu",
  ]) {
    assert.deepEqual(
      getPublicationConfig({ SITE_URL, SITE_INDEXABLE: "true" }),
      { origin: null, indexable: false },
    );
  }
});

test("publication config normalizes origin and requires explicit indexing flag", () => {
  const SITE_URL = "https://FACULTY.EDU/"; // Synthetic configuration, never institutional data.
  assert.deepEqual(getPublicationConfig({ SITE_URL, SITE_INDEXABLE: "true" }), {
    origin: "https://faculty.edu",
    indexable: true,
  });
  for (const flag of [undefined, "false", "TRUE", "1"])
    assert.equal(
      getPublicationConfig({ SITE_URL, SITE_INDEXABLE: flag }).indexable,
      false,
    );
});

test("readiness distinguishes preview/production and never claims institutional approval", () => {
  assert.equal(
    checkReleaseConfiguration({}, "preview").configurationPassed,
    true,
  );
  assert.equal(
    checkReleaseConfiguration({}, "production").configurationPassed,
    false,
  );
  const config = { SITE_INDEXABLE: "true", SITE_URL: "https://faculty.edu/" };
  assert.equal(
    checkReleaseConfiguration(config, "preview").configurationPassed,
    false,
  );
  const production = checkReleaseConfiguration(config, "production");
  assert.equal(production.configurationPassed, true);
  assert.equal(production.institutionalApproval, "not-assessed");
  assert.ok(production.manualChecks.length > 0);
});

test("readiness rejects unsafe integrations and malformed flags/timeouts without leaking values", () => {
  const report = checkReleaseConfiguration(
    {
      SMART_PORTAL_URL: "https://user:PRIVATE_SECRET@evil.example/",
      RESEARCH_TIMEOUT_MS: "Infinity",
      FACEBOOK_POSTS_ENABLED: "yes",
      CONTENT_REVALIDATE_SECONDS: "86401",
    },
    "preview",
  );
  assert.equal(report.issues.length, 4);
  assert.equal(report.configurationPassed, false);
  assert.equal(JSON.stringify(report).includes("PRIVATE_SECRET"), false);
});

test("invalid configured production URL produces disallow robots and empty sitemap without network or throwing", async () => {
  const previous = {
    url: process.env.SITE_URL,
    flag: process.env.SITE_INDEXABLE,
  };
  try {
    process.env.SITE_URL = "not-a-valid-url";
    process.env.SITE_INDEXABLE = "true";
    assert.deepEqual(robots(), { rules: { userAgent: "*", disallow: "/" } });
    assert.deepEqual(await sitemap(), []);
  } finally {
    if (previous.url === undefined) delete process.env.SITE_URL;
    else process.env.SITE_URL = previous.url;
    if (previous.flag === undefined) delete process.env.SITE_INDEXABLE;
    else process.env.SITE_INDEXABLE = previous.flag;
  }
});
