# Document Repository API

This document describes the backend contract expected by
`createFetchDocumentRepository()` in `src/builder/core/documentRepository.ts`.

## Purpose

The fetch repository stores and loads the demo's `DemoDocumentStore` over HTTP.
It is intentionally small:

- `GET` loads the current document store
- `PUT` replaces the current document store
- `DELETE` clears the current document store

## Data Shape

The request and response body is the JSON form of `DemoDocumentStore`.

Top-level shape:

```json
{
  "kind": "react-craft-builder-demo-documents",
  "version": 1,
  "activeDocumentId": "doc-123",
  "documents": [
    {
      "id": "doc-123",
      "metadata": {
        "title": "Landing Page",
        "author": "OpenAI",
        "updatedAt": "2026-04-02T00:00:00.000Z"
      },
      "nodes": {
        "ROOT": {
          "type": { "resolvedName": "div" },
          "isCanvas": true,
          "props": {},
          "parent": null,
          "displayName": "div",
          "custom": {},
          "hidden": false,
          "nodes": [],
          "linkedNodes": {}
        }
      }
    }
  ]
}
```

## Endpoint Behavior

Assume one repository endpoint, for example:

- `/api/documents`

### `GET /api/documents`

Loads the current document store.

Responses:

- `200 OK` with a valid `DemoDocumentStore` JSON body
- `404 Not Found` when no saved store exists yet

Notes:

- The current implementation treats `404` as “start with an empty local store”.
- Any other non-2xx status is treated as an error.

### `PUT /api/documents`

Replaces the current document store.

Request headers:

- `content-type: application/json`

Request body:

- full `DemoDocumentStore` JSON

Responses:

- `200 OK`
- `204 No Content`

Notes:

- The current client performs full-store replacement, not patch updates.

### `DELETE /api/documents`

Clears the current document store.

Responses:

- `200 OK`
- `204 No Content`

## Validation Rules

The backend should validate:

- `kind === "react-craft-builder-demo-documents"`
- `version === 1`
- `documents` is an array
- `activeDocumentId` points to an existing document id

Recommended but optional:

- validate `metadata.updatedAt` as ISO datetime
- enforce a maximum document count or payload size
- reject malformed Craft node payloads early

## Minimal Example

Example Express-style behavior:

```ts
app.get("/api/documents", async (_req, res) => {
  const store = await db.loadDocumentStore();

  if (!store) {
    return res.status(404).end();
  }

  return res.json(store);
});

app.put("/api/documents", async (req, res) => {
  await db.saveDocumentStore(req.body);
  return res.status(204).end();
});

app.delete("/api/documents", async (_req, res) => {
  await db.clearDocumentStore();
  return res.status(204).end();
});
```

## Future Extensions

Possible next API versions:

- per-document endpoints instead of whole-store replacement
- optimistic concurrency via `etag` or revision ids
- multi-user ownership and sharing
- server-side migration on load/save
