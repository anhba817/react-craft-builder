import type { SerializedNodes } from "@craftjs/core";
import type { PropsWithChildren } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Builder } from "@/builder/core/types";
import {
  DEFAULT_DOCUMENT_TITLE,
  createStoredDocumentMetadata,
  type StoredDocumentMetadata,
} from "@/builder/core/persistence";
import {
  createLocalDocumentRepository,
  type DocumentRepository,
  type LocalDocumentRepositoryOptions,
} from "@/builder/documents/documentRepository";
import {
  createDocumentStore,
  createStoredDocument,
  deleteStoredDocument,
  type DocumentStore,
  duplicateStoredDocument,
  renameStoredDocument,
  selectStoredDocument,
} from "@/builder/documents/documentStore";
import { BuilderClipboardProvider } from "./BuilderClipboardProvider";
import { BuilderContext } from "./BuilderContext";
import { BuilderDocumentsContext } from "./BuilderDocumentsContext";

export type BuilderProviderProps = PropsWithChildren<{
  builder: Builder;
  documentRepository?: DocumentRepository;
  documentRepositoryOptions?: LocalDocumentRepositoryOptions;
}>;

function getNextDocumentTitle(currentStore: ReturnType<typeof createDocumentStore>) {
  const untitledCount = currentStore.documents.filter((document) =>
    document.metadata.title.startsWith(DEFAULT_DOCUMENT_TITLE),
  ).length;

  return untitledCount === 0
    ? DEFAULT_DOCUMENT_TITLE
    : `${DEFAULT_DOCUMENT_TITLE} ${String(untitledCount + 1)}`;
}

export function BuilderProvider({
  builder,
  documentRepository,
  documentRepositoryOptions,
  children,
}: BuilderProviderProps) {
  const repository = useMemo(
    () => documentRepository ?? createLocalDocumentRepository(documentRepositoryOptions),
    [documentRepository, documentRepositoryOptions],
  );
  const [documentStore, setDocumentStore] = useState(() => createDocumentStore());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;

    void repository
      .load()
      .then((loadedStore) => {
        if (!isMounted) {
          return;
        }

        setDocumentStore(loadedStore);
        setIsLoaded(true);
      })
      .catch(() => {
        if (!isMounted) {
          return;
        }

        setDocumentStore(createDocumentStore());
        setIsLoaded(true);
      });

    return () => {
      isMounted = false;
    };
  }, [repository]);

  const updateStore = useCallback((updater: (currentStore: DocumentStore) => DocumentStore) => {
    setDocumentStore((currentStore) => {
      const nextStore = updater(currentStore);
      void repository.save(nextStore);
      return nextStore;
    });
  }, [repository]);

  const updateActiveDocumentMetadata = useCallback((metadata: StoredDocumentMetadata) => {
    updateStore((currentStore) => ({
      ...currentStore,
      documents: currentStore.documents.map((document) =>
        document.id === currentStore.activeDocumentId ? { ...document, metadata } : document,
      ),
    }));
  }, [updateStore]);

  const updateActiveDocumentNodes = useCallback((nodes: SerializedNodes) => {
    updateStore((currentStore) => {
      const activeDocument =
        currentStore.documents.find((document) => document.id === currentStore.activeDocumentId)
        ?? currentStore.documents[0];

      if (!activeDocument) {
        return currentStore;
      }

      const metadata = createStoredDocumentMetadata({
        ...activeDocument.metadata,
        updatedAt: new Date().toISOString(),
      });

      return {
        ...currentStore,
        documents: currentStore.documents.map((document) =>
          document.id === activeDocument.id
            ? {
                ...document,
                metadata,
                nodes,
              }
            : document,
        ),
      };
    });
  }, [updateStore]);

  const activeDocument =
    documentStore.documents.find((document) => document.id === documentStore.activeDocumentId)
    ?? documentStore.documents[0];

  const documentsValue = useMemo(() => ({
    activeDocument,
    createDocument(metadata: Partial<StoredDocumentMetadata> = {}) {
      updateStore((currentStore) => createStoredDocument(currentStore, {
        title: getNextDocumentTitle(currentStore),
        ...metadata,
      }));
    },
    deleteDocument(documentId: string) {
      updateStore((currentStore) => deleteStoredDocument(currentStore, documentId));
    },
    documentStore,
    duplicateDocument(documentId: string) {
      updateStore((currentStore) => duplicateStoredDocument(currentStore, documentId));
    },
    hasStoredDocument: activeDocument.nodes !== null,
    isLoaded,
    renameDocument(documentId: string, title: string) {
      updateStore((currentStore) => renameStoredDocument(currentStore, documentId, title));
    },
    async resetDocuments() {
      await repository.clear();
      setDocumentStore(createDocumentStore());
      setIsLoaded(true);
    },
    selectDocument(documentId: string) {
      updateStore((currentStore) => selectStoredDocument(currentStore, documentId));
    },
    updateActiveDocumentMetadata,
    updateActiveDocumentNodes,
  }), [
    activeDocument,
    documentStore,
    isLoaded,
    repository,
    updateActiveDocumentMetadata,
    updateActiveDocumentNodes,
    updateStore,
  ]);

  return (
    <BuilderContext.Provider value={builder}>
      <BuilderDocumentsContext.Provider value={documentsValue}>
        <BuilderClipboardProvider>{children}</BuilderClipboardProvider>
      </BuilderDocumentsContext.Provider>
    </BuilderContext.Provider>
  );
}
