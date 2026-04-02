import type { StoredDocumentMigration } from "./persistence";
import {
  convertStoredDocumentToDemoStore,
  createDemoDocumentStore,
  type DemoDocumentStore,
  DEMO_DOCUMENTS_STORAGE_KEY,
  LEGACY_DEMO_DOCUMENT_STORAGE_KEY,
  parseDemoDocumentStore,
  serializeDemoDocumentStore,
} from "./demoDocumentStore";

export type StorageLike = {
  getItem(key: string): string | null;
  removeItem(key: string): void;
  setItem(key: string, value: string): void;
};

export type DocumentRepository = {
  clear(): Promise<void>;
  load(): Promise<DemoDocumentStore>;
  save(store: DemoDocumentStore): Promise<void>;
};

export type LocalDocumentRepositoryOptions = {
  fallbackStorageKey?: string;
  migrations?: StoredDocumentMigration[];
  storage?: StorageLike;
  storageKey?: string;
};

export type FetchDocumentRepositoryOptions = {
  endpoint: string;
  fetchImpl?: typeof fetch;
};

export function createLocalDocumentRepository({
  fallbackStorageKey = LEGACY_DEMO_DOCUMENT_STORAGE_KEY,
  migrations = [],
  storage,
  storageKey = DEMO_DOCUMENTS_STORAGE_KEY,
}: LocalDocumentRepositoryOptions = {}): DocumentRepository {
  const resolvedStorage =
    storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);

  return {
    async clear() {
      resolvedStorage?.removeItem(storageKey);
      resolvedStorage?.removeItem(fallbackStorageKey);
    },
    async load() {
      if (!resolvedStorage) {
        return createDemoDocumentStore();
      }

      const storeValue = resolvedStorage.getItem(storageKey);

      if (storeValue) {
        return parseDemoDocumentStore(storeValue);
      }

      const legacyValue = resolvedStorage.getItem(fallbackStorageKey);

      if (!legacyValue) {
        return createDemoDocumentStore();
      }

      return convertStoredDocumentToDemoStore(legacyValue, { migrations });
    },
    async save(store) {
      resolvedStorage?.setItem(storageKey, serializeDemoDocumentStore(store));
    },
  };
}

export function createFetchDocumentRepository({
  endpoint,
  fetchImpl = fetch,
}: FetchDocumentRepositoryOptions): DocumentRepository {
  return {
    async clear() {
      await fetchImpl(endpoint, { method: "DELETE" });
    },
    async load() {
      const response = await fetchImpl(endpoint, { method: "GET" });

      if (response.status === 404) {
        return createDemoDocumentStore();
      }

      if (!response.ok) {
        throw new Error(`Failed to load documents: ${String(response.status)}`);
      }

      return parseDemoDocumentStore(await response.text());
    },
    async save(store) {
      const response = await fetchImpl(endpoint, {
        body: serializeDemoDocumentStore(store),
        headers: {
          "content-type": "application/json",
        },
        method: "PUT",
      });

      if (!response.ok) {
        throw new Error(`Failed to save documents: ${String(response.status)}`);
      }
    },
  };
}
