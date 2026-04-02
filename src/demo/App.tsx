import { Element, Frame, type SerializedNodes } from "@craftjs/core";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button as UiButton } from "@/components/ui/button";
import { createCraftResolver } from "@/builder/craft/createCraftResolver";
import {
  createStoredDocumentMetadata,
  DEFAULT_DOCUMENT_TITLE,
  type StoredDocumentMetadata,
} from "@/builder/core/persistence";
import { BuilderEditor } from "@/builder/react/BuilderEditor";
import { BuilderHistoryControls } from "@/builder/react/BuilderHistoryControls";
import { BuilderInspector } from "@/builder/react/BuilderInspector";
import { BuilderPersistencePanel } from "@/builder/react/BuilderPersistencePanel";
import { BuilderProvider } from "@/builder/react/BuilderProvider";
import { BuilderSelectionControls } from "@/builder/react/BuilderSelectionControls";
import { BuilderSidebar } from "@/builder/react/BuilderSidebar";
import { createDemoBuilder } from "./createDemoBuilder";
import {
  createDemoDocumentStore,
  createDemoStoredDocument,
  deleteDemoStoredDocument,
  duplicateDemoStoredDocument,
  renameDemoStoredDocument,
  selectDemoStoredDocument,
  type DemoDocumentStore,
} from "@/builder/core/demoDocumentStore";
import {
  createDemoDocumentRepository,
  resolveDemoRepositoryMode,
} from "@/builder/core/demoRepository";
import { DocumentListPanel } from "./DocumentListPanel";

export function DemoApp() {
  const [builder] = useState(() => createDemoBuilder());
  const repositoryMode = resolveDemoRepositoryMode(import.meta.env.VITE_DOCUMENT_REPOSITORY);
  const repository = useMemo(
    () =>
      createDemoDocumentRepository({
        endpoint:
          import.meta.env.VITE_DOCUMENTS_ENDPOINT ?? "http://localhost:4010/api/documents",
        migrations: builder.getMigrations(),
        mode: repositoryMode,
      }),
    [builder, repositoryMode],
  );
  const [documentStore, setDocumentStore] = useState<DemoDocumentStore>(() =>
    createDemoDocumentStore(),
  );
  const [isStoreLoaded, setIsStoreLoaded] = useState(false);
  const resolver = useMemo(() => createCraftResolver(builder), [builder]);
  const Text = resolver.Text;
  const Button = resolver.Button;
  const activeDocument =
    documentStore.documents.find((document) => document.id === documentStore.activeDocumentId) ??
    documentStore.documents[0];
  const documentMetadata = activeDocument.metadata;
  const hasStoredDocument = activeDocument.nodes !== null;

  useEffect(() => {
    let isMounted = true;

    void repository
      .load()
      .then((loadedStore) => {
        if (!isMounted) {
          return;
        }

        setDocumentStore(loadedStore);
        setIsStoreLoaded(true);
      })
      .catch(() => {
        if (!isMounted) {
          return;
        }

        setDocumentStore(createDemoDocumentStore());
        setIsStoreLoaded(true);
      });

    return () => {
      isMounted = false;
    };
  }, [repository]);

  const persistDocumentStore = useCallback((nextStore: DemoDocumentStore) => {
    void repository.save(nextStore);
  }, [repository]);

  const handleMetadataChange = useCallback((metadata: StoredDocumentMetadata) => {
    setDocumentStore((currentStore) => {
      const nextStore = {
        ...currentStore,
        documents: currentStore.documents.map((document) =>
          document.id === currentStore.activeDocumentId ? { ...document, metadata } : document,
        ),
      };

      persistDocumentStore(nextStore);
      return nextStore;
    });
  }, [persistDocumentStore]);

  const handleNodesChange = useCallback((query: { getSerializedNodes(): SerializedNodes }) => {
    setDocumentStore((currentStore) => {
      const nextMetadata = createStoredDocumentMetadata({
        ...documentMetadata,
        updatedAt: new Date().toISOString(),
      });
      const nextStore = {
        ...currentStore,
        documents: currentStore.documents.map((document) =>
          document.id === currentStore.activeDocumentId
            ? {
                ...document,
                metadata: nextMetadata,
                nodes: query.getSerializedNodes(),
              }
            : document,
        ),
      };

      persistDocumentStore(nextStore);
      return nextStore;
    });
  }, [documentMetadata, persistDocumentStore]);

  const handleCreateDocument = useCallback(() => {
    setDocumentStore((currentStore) => {
      const untitledCount = currentStore.documents.filter((document) =>
        document.metadata.title.startsWith(DEFAULT_DOCUMENT_TITLE),
      ).length;
      const title =
        untitledCount === 0
          ? DEFAULT_DOCUMENT_TITLE
          : `${DEFAULT_DOCUMENT_TITLE} ${String(untitledCount + 1)}`;
      const nextStore = createDemoStoredDocument(currentStore, { title });

      persistDocumentStore(nextStore);
      return nextStore;
    });
  }, [persistDocumentStore]);

  const handleDeleteDocument = useCallback((documentId: string) => {
    setDocumentStore((currentStore) => {
      const nextStore = deleteDemoStoredDocument(currentStore, documentId);
      persistDocumentStore(nextStore);
      return nextStore;
    });
  }, [persistDocumentStore]);

  const handleDuplicateDocument = useCallback((documentId: string) => {
    setDocumentStore((currentStore) => {
      const nextStore = duplicateDemoStoredDocument(currentStore, documentId);
      persistDocumentStore(nextStore);
      return nextStore;
    });
  }, [persistDocumentStore]);

  const handleRenameDocument = useCallback((documentId: string, title: string) => {
    setDocumentStore((currentStore) => {
      const nextStore = renameDemoStoredDocument(currentStore, documentId, title);
      persistDocumentStore(nextStore);
      return nextStore;
    });
  }, [persistDocumentStore]);

  const handleSelectDocument = useCallback((documentId: string) => {
    setDocumentStore((currentStore) => {
      const nextStore = selectDemoStoredDocument(currentStore, documentId);
      persistDocumentStore(nextStore);
      return nextStore;
    });
  }, [persistDocumentStore]);

  const handleResetDemo = useCallback(() => {
    void repository.clear().finally(() => {
      window.location.reload();
    });
  }, [repository]);

  return (
    <BuilderProvider builder={builder}>
      <BuilderEditor onNodesChange={handleNodesChange}>
        <div className="grid min-h-svh grid-cols-[18rem_1fr_20rem] bg-background text-foreground">
          <BuilderSidebar />

          <main className="flex min-h-svh flex-col bg-muted/20">
            <div className="border-b px-6 py-4 text-left">
              <h1 className="m-0 text-2xl">React Craft Builder</h1>
              <p className="text-sm text-muted-foreground">
                Plugin-driven block palette and inspector shell.
              </p>
              <div className="mt-3 flex items-center justify-between gap-4">
                <div className="text-xs text-muted-foreground">
                  {!isStoreLoaded
                    ? "Loading documents..."
                    : repositoryMode === "fetch"
                      ? "Using fetch-backed document persistence."
                    : hasStoredDocument
                      ? "Restored the last autosaved document from local storage."
                      : "Autosaves document changes locally in your browser."}
                </div>
                <div className="flex items-center gap-2">
                  <BuilderHistoryControls />
                  <BuilderSelectionControls />
                  <UiButton onClick={handleResetDemo} size="sm" type="button" variant="outline">
                    Reset Demo
                  </UiButton>
                </div>
              </div>
              <div className="mt-4">
                <DocumentListPanel
                  activeDocumentId={activeDocument.id}
                  documents={documentStore.documents}
                  onCreate={handleCreateDocument}
                  onDelete={handleDeleteDocument}
                  onDuplicate={handleDuplicateDocument}
                  onRename={handleRenameDocument}
                  onSelect={handleSelectDocument}
                />
              </div>
              <div className="mt-4">
                <BuilderPersistencePanel
                  metadata={documentMetadata}
                  onMetadataChange={handleMetadataChange}
                />
              </div>
            </div>

            <div className="flex-1 p-6">
              <div className="flex h-full min-h-[32rem] rounded-2xl border bg-card p-6 shadow-sm">
                {activeDocument.nodes ? (
                  <Frame data={activeDocument.nodes} key={activeDocument.id} />
                ) : (
                  <Frame key={activeDocument.id}>
                    <Element
                      is="div"
                      className="flex min-h-full w-full flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-background p-6"
                      canvas
                    >
                      <Element is={Text} text="Edit me" />
                      <Element is={Button} label="Click me" />
                    </Element>
                  </Frame>
                )}
              </div>
            </div>
          </main>

          <BuilderInspector />
        </div>
      </BuilderEditor>
    </BuilderProvider>
  );
}
