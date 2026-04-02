import { createServer } from "node:http";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const PORT = Number(process.env.PORT ?? 4010);
const ENDPOINT_PATH = "/api/documents";
const STORAGE_FILE = path.resolve(
  process.cwd(),
  process.env.MOCK_DOCUMENTS_FILE ?? ".omx/mock-documents-store.json",
);

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    "access-control-allow-headers": "content-type",
    "access-control-allow-methods": "GET,PUT,DELETE,OPTIONS",
    "access-control-allow-origin": "*",
    "content-type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(body));
}

function sendEmpty(response, statusCode) {
  response.writeHead(statusCode, {
    "access-control-allow-headers": "content-type",
    "access-control-allow-methods": "GET,PUT,DELETE,OPTIONS",
    "access-control-allow-origin": "*",
  });
  response.end();
}

function readRequestBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";

    request.on("data", (chunk) => {
      body += chunk;
    });

    request.on("end", () => resolve(body));
    request.on("error", reject);
  });
}

const server = createServer(async (request, response) => {
  const requestUrl = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);

  if (request.method === "OPTIONS") {
    sendEmpty(response, 204);
    return;
  }

  if (requestUrl.pathname !== ENDPOINT_PATH) {
    sendJson(response, 404, { error: "Not Found" });
    return;
  }

  try {
    if (request.method === "GET") {
      try {
        const contents = await readFile(STORAGE_FILE, "utf8");
        sendJson(response, 200, JSON.parse(contents));
      } catch (error) {
        if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
          sendEmpty(response, 404);
          return;
        }

        throw error;
      }

      return;
    }

    if (request.method === "PUT") {
      const body = await readRequestBody(request);
      const parsed = JSON.parse(body || "{}");

      await mkdir(path.dirname(STORAGE_FILE), { recursive: true });
      await writeFile(STORAGE_FILE, JSON.stringify(parsed, null, 2));
      sendEmpty(response, 204);
      return;
    }

    if (request.method === "DELETE") {
      await rm(STORAGE_FILE, { force: true });
      sendEmpty(response, 204);
      return;
    }

    sendJson(response, 405, { error: "Method Not Allowed" });
  } catch (error) {
    sendJson(response, 500, {
      error: error instanceof Error ? error.message : "Unknown server error",
    });
  }
});

server.listen(PORT, () => {
  console.log(`Mock document server listening on http://localhost:${PORT}${ENDPOINT_PATH}`);
  console.log(`Persisting data to ${STORAGE_FILE}`);
});
