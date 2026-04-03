import type { SerializedNodes } from "@craftjs/core";
import {
  createStoredDocumentMetadata,
  parseStoredDocument,
  type ParseStoredDocumentOptions,
  type StoredDocumentMetadata,
} from "@/builder/core/persistence";

export const BUILDER_DOCUMENTS_KIND = "react-craft-builder-documents";
export const LEGACY_BUILDER_DOCUMENTS_KIND = "react-craft-builder-demo-documents";
export const BUILDER_DOCUMENTS_VERSION = 1;
export const BUILDER_DOCUMENTS_STORAGE_KEY = "react-craft-builder.documents";
export const LEGACY_BUILDER_DOCUMENTS_STORAGE_KEY = "react-craft-builder.demo.documents";
export const LEGACY_BUILDER_DOCUMENT_STORAGE_KEY = "react-craft-builder.demo.document";

export type StoredDocumentRecord = {
  id: string;
  metadata: StoredDocumentMetadata;
  nodes: SerializedNodes | null;
};

export type DocumentStore = {
  activeDocumentId: string;
  documents: StoredDocumentRecord[];
  kind: typeof BUILDER_DOCUMENTS_KIND;
  version: number;
};

function createDocumentId(date = new Date()) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `doc-${date.getTime()}`;
}

export function createStoredDocumentRecord(
  {
    id = createDocumentId(),
    metadata,
    nodes = null,
  }: {
    id?: string;
    metadata?: Partial<StoredDocumentMetadata>;
    nodes?: SerializedNodes | null;
  } = {},
  date = new Date(),
): StoredDocumentRecord {
  return {
    id,
    metadata: createStoredDocumentMetadata(metadata, date),
    nodes,
  };
}

export function createDocumentStore(
  documents: StoredDocumentRecord[] = [createStoredDocumentRecord()],
  activeDocumentId = documents[0]?.id,
): DocumentStore {
  const nextDocuments = documents.length ? documents : [createStoredDocumentRecord()];
  const nextActiveDocumentId =
    activeDocumentId && nextDocuments.some((document) => document.id === activeDocumentId)
      ? activeDocumentId
      : nextDocuments[0].id;

  return {
    activeDocumentId: nextActiveDocumentId,
    documents: nextDocuments,
    kind: BUILDER_DOCUMENTS_KIND,
    version: BUILDER_DOCUMENTS_VERSION,
  };
}

export function serializeDocumentStore(store: DocumentStore): string {
  return JSON.stringify(store, null, 2);
}

export function parseDocumentStore(input: string): DocumentStore {
  const parsed = JSON.parse(input) as Partial<DocumentStore> | null;

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Document store must be a JSON object.");
  }

  if (
    parsed.kind !== BUILDER_DOCUMENTS_KIND
    && parsed.kind !== LEGACY_BUILDER_DOCUMENTS_KIND
  ) {
    throw new Error("Document store kind is invalid.");
  }

  if (parsed.version !== BUILDER_DOCUMENTS_VERSION) {
    throw new Error(`Unsupported document store version: ${String(parsed.version)}.`);
  }

  if (!Array.isArray(parsed.documents)) {
    throw new Error("Document list is invalid.");
  }

  const documents = parsed.documents.map((document) =>
    createStoredDocumentRecord({
      id: document.id,
      metadata: document.metadata,
      nodes: document.nodes ?? null,
    }),
  );

  return createDocumentStore(documents, parsed.activeDocumentId);
}

export function convertStoredDocumentToDocumentStore(
  input: string,
  options: ParseStoredDocumentOptions = {},
): DocumentStore {
  const parsed = parseStoredDocument(input, options);
  const document = createStoredDocumentRecord({
    metadata: parsed.metadata,
    nodes: parsed.nodes,
  });

  return createDocumentStore([document], document.id);
}

export function upsertStoredDocument(
  store: DocumentStore,
  document: StoredDocumentRecord,
): DocumentStore {
  const existingIndex = store.documents.findIndex((item) => item.id === document.id);
  const nextDocuments = [...store.documents];

  if (existingIndex >= 0) {
    nextDocuments[existingIndex] = document;
  } else {
    nextDocuments.push(document);
  }

  return createDocumentStore(nextDocuments, document.id);
}

export function createStoredDocument(
  store: DocumentStore,
  metadata: Partial<StoredDocumentMetadata> = {},
): DocumentStore {
  const document = createStoredDocumentRecord({ metadata });
  return createDocumentStore([...store.documents, document], document.id);
}

export function duplicateStoredDocument(
  store: DocumentStore,
  documentId: string,
  date = new Date(),
): DocumentStore {
  const sourceDocument = store.documents.find((document) => document.id === documentId);

  if (!sourceDocument) {
    return store;
  }

  const duplicatedDocument = createStoredDocumentRecord(
    {
      metadata: {
        ...sourceDocument.metadata,
        title: `${sourceDocument.metadata.title} Copy`,
        updatedAt: date.toISOString(),
      },
      nodes: sourceDocument.nodes,
    },
    date,
  );

  return createDocumentStore([...store.documents, duplicatedDocument], duplicatedDocument.id);
}

export function renameStoredDocument(
  store: DocumentStore,
  documentId: string,
  title: string,
  date = new Date(),
): DocumentStore {
  const nextTitle = title.trim();

  if (!nextTitle) {
    return store;
  }

  return createDocumentStore(
    store.documents.map((document) =>
      document.id === documentId
        ? {
            ...document,
            metadata: {
              ...document.metadata,
              title: nextTitle,
              updatedAt: date.toISOString(),
            },
          }
        : document,
    ),
    store.activeDocumentId,
  );
}

export function deleteStoredDocument(store: DocumentStore, documentId: string): DocumentStore {
  const remaining = store.documents.filter((document) => document.id !== documentId);

  if (!remaining.length) {
    return createDocumentStore();
  }

  const nextActiveDocumentId =
    store.activeDocumentId === documentId ? remaining[0].id : store.activeDocumentId;

  return createDocumentStore(remaining, nextActiveDocumentId);
}

export function selectStoredDocument(
  store: DocumentStore,
  documentId: string,
): DocumentStore {
  return createDocumentStore(store.documents, documentId);
}
