import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Router } from "express";

const OPENAPI_FILE = fileURLToPath(
  new URL("../../docs/openapi.yaml", import.meta.url),
);

// Swagger UI files ship in this package; serving them locally keeps the page
// working with no internet connection.
const SWAGGER_UI_DIR = path.dirname(
  createRequire(import.meta.url).resolve("swagger-ui-dist/package.json"),
);

// Absolute asset paths, so that /docs and /docs/ render the same page.
const PAGE = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>mediateka-api docs</title>
    <link rel="stylesheet" href="/docs/swagger-ui.css" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="/docs/swagger-ui-bundle.js"></script>
    <script>
      SwaggerUIBundle({
        url: "/docs/openapi.yaml",
        dom_id: "#swagger-ui",
        validatorUrl: null,
      });
    </script>
  </body>
</html>
`;

export const docsRouter = Router();

docsRouter.get("/", (_req, res) => {
  res.type("html").send(PAGE);
});
docsRouter.get("/openapi.yaml", (_req, res) => {
  res.sendFile(OPENAPI_FILE);
});
// Only the files PAGE uses: the package also ships a sample page that loads a
// demo API from the internet.
for (const file of ["swagger-ui.css", "swagger-ui-bundle.js"]) {
  docsRouter.get(`/${file}`, (_req, res) => {
    res.sendFile(path.join(SWAGGER_UI_DIR, file));
  });
}
