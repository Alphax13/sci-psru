import { checkReleaseConfiguration } from "../src/config/readiness";

const args = process.argv.slice(2);
if (args.some((arg) => arg !== "--production")) {
  console.error("Usage: npm run check:release -- [--production]");
  process.exitCode = 2;
} else {
  // Deliberately reads shell environment only; never reads/prints secret files.
  const report = checkReleaseConfiguration(
    process.env,
    args.includes("--production") ? "production" : "preview",
  );
  console.log(JSON.stringify(report, null, 2));
  if (!report.configurationPassed) process.exitCode = 1;
}
