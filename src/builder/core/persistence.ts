import type { SerializedNodes } from "@craftjs/core";

export const BUILDER_DOCUMENT_KIND = "react-craft-builder-document";
export const BUILDER_DOCUMENT_VERSION = 1;

export const DEFAULT_DOCUMENT_TITLE = "Untitled Document";

export type StoredDocumentMetadata = {
  author: string;
  title: string;
  updatedAt: string;
};

export type StoredDocumentEnvelope = {
  kind: typeof BUILDER_DOCUMENT_KIND;
  metadata: StoredDocumentMetadata;
  nodes: SerializedNodes;
  version: number;
};

export type StoredDocumentMigration = {
  fromVersion: number;
  migrate(nodes: SerializedNodes): SerializedNodes;
  toVersion: number;
};

export type ParseStoredDocumentOptions = {
  currentVersion?: number;
  migrations?: StoredDocumentMigration[];
};

export function createStoredDocumentMetadata(
  metadata: Partial<StoredDocumentMetadata> = {},
  date = new Date(),
): StoredDocumentMetadata {
  return {
    author: typeof metadata.author === "string" ? metadata.author : "",
    title:
      typeof metadata.title === "string" && metadata.title.trim().length > 0
        ? metadata.title
        : DEFAULT_DOCUMENT_TITLE,
    updatedAt:
      typeof metadata.updatedAt === "string" && metadata.updatedAt.length > 0
        ? metadata.updatedAt
        : date.toISOString(),
  };
}

function slugifyDocumentTitle(title: string) {
  const normalized = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

  return normalized || "document";
}

export function createStoredDocumentFileName(
  date = new Date(),
  title = DEFAULT_DOCUMENT_TITLE,
): string {
  const year = String(date.getUTCFullYear());
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");

  return `react-craft-builder-${slugifyDocumentTitle(title)}-${year}${month}${day}-${hours}${minutes}.json`;
}

export function serializeDocument(nodes: SerializedNodes): string {
  return JSON.stringify(nodes, null, 2);
}

export function parseSerializedDocument(input: string): SerializedNodes {
  const parsed = JSON.parse(input) as unknown;

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Serialized document must be a JSON object.");
  }

  return parsed as SerializedNodes;
}

export function serializeStoredDocument(
  nodes: SerializedNodes,
  metadata: Partial<StoredDocumentMetadata> = {},
): string {
  const envelope: StoredDocumentEnvelope = {
    kind: BUILDER_DOCUMENT_KIND,
    metadata: createStoredDocumentMetadata(metadata),
    nodes,
    version: BUILDER_DOCUMENT_VERSION,
  };

  return JSON.stringify(envelope, null, 2);
}

function applyStoredDocumentMigrations(
  envelope: StoredDocumentEnvelope,
  {
    currentVersion = BUILDER_DOCUMENT_VERSION,
    migrations = [],
  }: ParseStoredDocumentOptions = {},
): StoredDocumentEnvelope {
  if (envelope.version > currentVersion) {
    throw new Error(`Unsupported stored document version: ${String(envelope.version)}.`);
  }

  let currentEnvelope = envelope;

  while (currentEnvelope.version < currentVersion) {
    const stageMigrations = migrations.filter(
      (candidate) => candidate.fromVersion === currentEnvelope.version,
    );

    if (!stageMigrations.length) {
      throw new Error(
        `No stored document migration found for version ${String(currentEnvelope.version)}.`,
      );
    }

    const nextVersion = stageMigrations[0].toVersion;

    if (stageMigrations.some((migration) => migration.toVersion !== nextVersion)) {
      throw new Error(
        `Stored document migrations from version ${String(currentEnvelope.version)} must share the same target version.`,
      );
    }

    const nextNodes = stageMigrations.reduce(
      (nodes, migration) => migration.migrate(nodes),
      currentEnvelope.nodes,
    );

    currentEnvelope = {
      ...currentEnvelope,
      nodes: nextNodes,
      version: nextVersion,
    };
  }

  return currentEnvelope;
}

export function parseStoredDocument(
  input: string,
  options: ParseStoredDocumentOptions = {},
): StoredDocumentEnvelope {
  const parsed = JSON.parse(input) as
    | (Partial<StoredDocumentEnvelope> & { metadata?: Partial<StoredDocumentMetadata> })
    | null;

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Stored document must be a JSON object.");
  }

  if (parsed.kind !== BUILDER_DOCUMENT_KIND) {
    throw new Error("Stored document kind is invalid.");
  }

  if (typeof parsed.version !== "number") {
    throw new Error("Stored document version is invalid.");
  }

  if (!parsed.nodes || typeof parsed.nodes !== "object" || Array.isArray(parsed.nodes)) {
    throw new Error("Stored document nodes are invalid.");
  }

  const normalizedEnvelope: StoredDocumentEnvelope = {
    kind: BUILDER_DOCUMENT_KIND,
    metadata: createStoredDocumentMetadata(parsed.metadata),
    nodes: parsed.nodes,
    version: parsed.version,
  };

  return applyStoredDocumentMigrations(normalizedEnvelope, options);
}
