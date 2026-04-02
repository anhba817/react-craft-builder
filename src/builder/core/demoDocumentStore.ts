import type { SerializedNodes } from "@craftjs/core";
import {
  createStoredDocumentMetadata,
  parseStoredDocument,
  type ParseStoredDocumentOptions,
  type StoredDocumentMetadata,
} from "./persistence";

export const DEMO_DOCUMENTS_KIND = "react-craft-builder-demo-documents";
export const DEMO_DOCUMENTS_VERSION = 1;
export const DEMO_DOCUMENTS_STORAGE_KEY = "react-craft-builder.demo.documents";
export const LEGACY_DEMO_DOCUMENT_STORAGE_KEY = "react-craft-builder.demo.document";

export type DemoStoredDocumentRecord = {
  id: string;
  metadata: StoredDocumentMetadata;
  nodes: SerializedNodes | null;
};

export type DemoDocumentStore = {
  activeDocumentId: string;
  documents: DemoStoredDocumentRecord[];
  kind: typeof DEMO_DOCUMENTS_KIND;
  version: number;
};

function createDemoDocumentId(date = new Date()) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `doc-${date.getTime()}`;
}

export function createDemoStoredDocumentRecord(
  {
    id = createDemoDocumentId(),
    metadata,
    nodes = null,
  }: {
    id?: string;
    metadata?: Partial<StoredDocumentMetadata>;
    nodes?: SerializedNodes | null;
  } = {},
  date = new Date(),
): DemoStoredDocumentRecord {
  return {
    id,
    metadata: createStoredDocumentMetadata(metadata, date),
    nodes,
  };
}

export function createDemoDocumentStore(
  documents: DemoStoredDocumentRecord[] = [createDemoStoredDocumentRecord()],
  activeDocumentId = documents[0]?.id,
): DemoDocumentStore {
  const nextDocuments = documents.length ? documents : [createDemoStoredDocumentRecord()];
  const nextActiveDocumentId =
    activeDocumentId && nextDocuments.some((document) => document.id === activeDocumentId)
      ? activeDocumentId
      : nextDocuments[0].id;

  return {
    activeDocumentId: nextActiveDocumentId,
    documents: nextDocuments,
    kind: DEMO_DOCUMENTS_KIND,
    version: DEMO_DOCUMENTS_VERSION,
  };
}

export function serializeDemoDocumentStore(store: DemoDocumentStore): string {
  return JSON.stringify(store, null, 2);
}

export function parseDemoDocumentStore(input: string): DemoDocumentStore {
  const parsed = JSON.parse(input) as Partial<DemoDocumentStore> | null;

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Demo document store must be a JSON object.");
  }

  if (parsed.kind !== DEMO_DOCUMENTS_KIND) {
    throw new Error("Demo document store kind is invalid.");
  }

  if (parsed.version !== DEMO_DOCUMENTS_VERSION) {
    throw new Error(`Unsupported demo document store version: ${String(parsed.version)}.`);
  }

  if (!Array.isArray(parsed.documents)) {
    throw new Error("Demo document list is invalid.");
  }

  const documents = parsed.documents.map((document) =>
    createDemoStoredDocumentRecord({
      id: document.id,
      metadata: document.metadata,
      nodes: document.nodes ?? null,
    }),
  );

  return createDemoDocumentStore(documents, parsed.activeDocumentId);
}

export function convertStoredDocumentToDemoStore(
  input: string,
  options: ParseStoredDocumentOptions = {},
): DemoDocumentStore {
  const parsed = parseStoredDocument(input, options);
  const document = createDemoStoredDocumentRecord({
    metadata: parsed.metadata,
    nodes: parsed.nodes,
  });

  return createDemoDocumentStore([document], document.id);
}

export function upsertDemoStoredDocument(
  store: DemoDocumentStore,
  document: DemoStoredDocumentRecord,
): DemoDocumentStore {
  const existingIndex = store.documents.findIndex((item) => item.id === document.id);
  const nextDocuments = [...store.documents];

  if (existingIndex >= 0) {
    nextDocuments[existingIndex] = document;
  } else {
    nextDocuments.push(document);
  }

  return createDemoDocumentStore(nextDocuments, document.id);
}

export function createDemoStoredDocument(
  store: DemoDocumentStore,
  metadata: Partial<StoredDocumentMetadata> = {},
): DemoDocumentStore {
  const document = createDemoStoredDocumentRecord({ metadata });
  return createDemoDocumentStore([...store.documents, document], document.id);
}

export function duplicateDemoStoredDocument(
  store: DemoDocumentStore,
  documentId: string,
  date = new Date(),
): DemoDocumentStore {
  const sourceDocument = store.documents.find((document) => document.id === documentId);

  if (!sourceDocument) {
    return store;
  }

  const duplicatedDocument = createDemoStoredDocumentRecord(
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

  return createDemoDocumentStore([...store.documents, duplicatedDocument], duplicatedDocument.id);
}

export function renameDemoStoredDocument(
  store: DemoDocumentStore,
  documentId: string,
  title: string,
  date = new Date(),
): DemoDocumentStore {
  const nextTitle = title.trim();

  if (!nextTitle) {
    return store;
  }

  return createDemoDocumentStore(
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

export function deleteDemoStoredDocument(store: DemoDocumentStore, documentId: string): DemoDocumentStore {
  const remaining = store.documents.filter((document) => document.id !== documentId);

  if (!remaining.length) {
    return createDemoDocumentStore();
  }

  const nextActiveDocumentId =
    store.activeDocumentId === documentId ? remaining[0].id : store.activeDocumentId;

  return createDemoDocumentStore(remaining, nextActiveDocumentId);
}

export function selectDemoStoredDocument(
  store: DemoDocumentStore,
  documentId: string,
): DemoDocumentStore {
  return createDemoDocumentStore(store.documents, documentId);
}
