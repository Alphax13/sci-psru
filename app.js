/* eslint-disable @typescript-eslint/no-require-imports -- cPanel Passenger loads app.js as CommonJS. */
const { createServer } = require("node:http");
const { existsSync } = require("node:fs");
const { join } = require("node:path");

// Passenger's default entry point. Keep `npm start` for the normal Next server.
const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 22 || (major === 22 && minor < 13)) {
  throw new Error("SCI PSRU requires Node.js 22.13 or later.");
}
if (!existsSync(join(__dirname, ".next", "BUILD_ID"))) {
  throw new Error(
    "Build the application on this server with npm run build first.",
  );
}
process.env.NODE_ENV = "production";
const next = require("next");
const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}
const application = next({ dev: false, dir: __dirname });
const handle = application.getRequestHandler();

application
  .prepare()
  .then(() => {
    const server = createServer(async (request, response) => {
      try {
        await handle(request, response);
      } catch {
        console.error("SCI PSRU request failed.");
        if (!response.headersSent) {
          response.statusCode = 500;
          response.end("Internal server error");
        } else response.destroy();
      }
    });
    server.on("error", () => {
      console.error("SCI PSRU could not start its HTTP server.");
      process.exit(1);
    });
    // Passenger intercepts listen() to use its managed socket; no public port is needed.
    server.listen(port, "127.0.0.1", () => {
      console.log("SCI PSRU production application ready.");
    });
  })
  .catch(() => {
    console.error("SCI PSRU could not prepare its production build.");
    process.exit(1);
  });
