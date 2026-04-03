import type { StoredDocumentMigration } from "@/builder/core/persistence";
import {
  BUILDER_DOCUMENTS_STORAGE_KEY,
  convertStoredDocumentToDocumentStore,
  createDocumentStore,
  LEGACY_BUILDER_DOCUMENT_STORAGE_KEY,
  LEGACY_BUILDER_DOCUMENTS_STORAGE_KEY,
  type DocumentStore,
  parseDocumentStore,
  serializeDocumentStore,
} from "./documentStore";

export type StorageLike = {
  getItem(key: string): string | null;
  removeItem(key: string): void;
  setItem(key: string, value: string): void;
};

export type DocumentRepository = {
  clear(): Promise<void>;
  load(): Promise<DocumentStore>;
  save(store: DocumentStore): Promise<void>;
};

export type LocalDocumentRepositoryOptions = {
  fallbackStorageKey?: string;
  fallbackStoreStorageKeys?: string[];
  migrations?: StoredDocumentMigration[];
  storage?: StorageLike;
  storageKey?: string;
};

export type FetchDocumentRepositoryOptions = {
  endpoint: string;
  fetchImpl?: typeof fetch;
};

export function createLocalDocumentRepository({
  fallbackStorageKey = LEGACY_BUILDER_DOCUMENT_STORAGE_KEY,
  fallbackStoreStorageKeys = [LEGACY_BUILDER_DOCUMENTS_STORAGE_KEY],
  migrations = [],
  storage,
  storageKey = BUILDER_DOCUMENTS_STORAGE_KEY,
}: LocalDocumentRepositoryOptions = {}): DocumentRepository {
  const resolvedStorage =
    storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  const allStoreKeys = Array.from(new Set([storageKey, ...fallbackStoreStorageKeys]));

  return {
    async clear() {
      allStoreKeys.forEach((key) => resolvedStorage?.removeItem(key));
      resolvedStorage?.removeItem(fallbackStorageKey);
    },
    async load() {
      if (!resolvedStorage) {
        return createDocumentStore();
      }

      for (const key of allStoreKeys) {
        const storeValue = resolvedStorage.getItem(key);

        if (storeValue) {
          return parseDocumentStore(storeValue);
        }
      }

      const legacyValue = resolvedStorage.getItem(fallbackStorageKey);

      if (!legacyValue) {
        return createDocumentStore();
      }

      return convertStoredDocumentToDocumentStore(legacyValue, { migrations });
    },
    async save(store) {
      resolvedStorage?.setItem(storageKey, serializeDocumentStore(store));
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
        return createDocumentStore();
      }

      if (!response.ok) {
        throw new Error(`Failed to load documents: ${String(response.status)}`);
      }

      return parseDocumentStore(await response.text());
    },
    async save(store) {
      const response = await fetchImpl(endpoint, {
        body: serializeDocumentStore(store),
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
