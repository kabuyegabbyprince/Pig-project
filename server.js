/* eslint-disable @typescript-eslint/no-require-imports */
const path = require("path");
const fs = require("fs");

const port = parseInt(process.env.PORT || "3000", 10);
const hostname = process.env.HOSTNAME || "0.0.0.0";

const standaloneServer = path.join(__dirname, ".next", "standalone", "server.js");

if (fs.existsSync(standaloneServer)) {
  process.env.PORT = String(port);
  process.env.HOSTNAME = hostname;
  process.chdir(path.join(__dirname, ".next", "standalone"));
  require(standaloneServer);
} else {
  const { createServer } = require("http");
  const { parse } = require("url");
  const next = require("next");

  const dev = process.env.NODE_ENV !== "production";
  const app = next({ dev, hostname, port, dir: __dirname });
  const handle = app.getRequestHandler();

  app
    .prepare()
    .then(() => {
      createServer(async (req, res) => {
        try {
          const parsedUrl = parse(req.url, true);
          await handle(req, res, parsedUrl);
        } catch (err) {
          console.error("Error occurred handling", req.url, err);
          res.statusCode = 500;
          res.end("Internal Server Error");
        }
      })
        .once("error", (err) => {
          console.error("Server error:", err);
          process.exit(1);
        })
        .listen(port, hostname, () => {
          console.log(`> Server ready on http://${hostname}:${port}`);
        });
    })
    .catch((err) => {
      console.error("Failed to start server:", err);
      process.exit(1);
    });
}
