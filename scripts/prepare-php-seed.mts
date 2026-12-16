import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const temp = mkdtempSync(join(tmpdir(), "sci-php-seed-"));
// Seed only the verified repository snapshots, never an editor's live database.
process.env.CMS_DATABASE = join(temp, "snapshot.sqlite");
const { db, records } = await import("../src/lib/cms/db");
try {
  const { getPrograms } = await import("../src/lib/integrations/programs");
  const { getPersonnel } = await import("../src/lib/integrations/personnel");
  const { getFacultyPages } =
    await import("../src/lib/integrations/faculty-pages");
  const { getFacebookPosts } = await import("../src/lib/integrations/facebook");
  const { getFacebookAlbum } =
    await import("../src/lib/integrations/facebook-album");
  const { getSmartServices } = await import("../src/lib/integrations/smart");
  const { latestNews, categories } = await import("../src/lib/cms/news");
  const state = {
    programs: await getPrograms(),
    personnel: getPersonnel(),
    pages: getFacultyPages(),
    facebook: getFacebookPosts(),
    album: getFacebookAlbum(),
    services: await getSmartServices(),
    news: latestNews(),
    categories: categories(),
    researchNews: latestNews(7),
  };
  const content = [
    "programs",
    "details",
    "documents",
    "pages",
    "groups",
    "people",
    "facebook",
    "album",
    "meta",
    "services",
  ].flatMap((section) =>
    records(section).map((row) => ({
      section,
      code: row.code,
      payload: row.data,
    })),
  );
  mkdirSync("frontend/data", { recursive: true });
  writeFileSync("frontend/data/site.json", JSON.stringify(state));
  writeFileSync(
    "backend/database/seed-data.json",
    JSON.stringify({ state, content, categories: state.categories.items }),
  );
  console.log(
    "Verified baseline exported; no private articles, hashes or sessions included",
  );
} finally {
  db().close();
  rmSync(temp, { recursive: true, force: true });
}
