import type { StoredDocumentMigration } from "./persistence";
import {
  createFetchDocumentRepository,
  createLocalDocumentRepository,
  type DocumentRepository,
} from "./documentRepository";
import {
  DEMO_DOCUMENTS_STORAGE_KEY,
  LEGACY_DEMO_DOCUMENT_STORAGE_KEY,
} from "./demoDocumentStore";

export type DemoRepositoryMode = "fetch" | "local";

export function resolveDemoRepositoryMode(value?: string): DemoRepositoryMode {
  return value === "fetch" ? "fetch" : "local";
}

export function createDemoDocumentRepository({
  endpoint,
  migrations = [],
  mode,
}: {
  endpoint: string;
  migrations?: StoredDocumentMigration[];
  mode: DemoRepositoryMode;
}): DocumentRepository {
  if (mode === "fetch") {
    return createFetchDocumentRepository({ endpoint });
  }

  return createLocalDocumentRepository({
    fallbackStorageKey: LEGACY_DEMO_DOCUMENT_STORAGE_KEY,
    migrations,
    storageKey: DEMO_DOCUMENTS_STORAGE_KEY,
  });
}
