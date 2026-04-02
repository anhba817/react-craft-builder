import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import type { DemoStoredDocumentRecord } from "@/builder/core/demoDocumentStore";

export type DocumentListPanelProps = {
  activeDocumentId: string;
  documents: DemoStoredDocumentRecord[];
  onCreate(): void;
  onDelete(documentId: string): void;
  onDuplicate(documentId: string): void;
  onRename(documentId: string, title: string): void;
  onSelect(documentId: string): void;
};

export function DocumentListPanel({
  activeDocumentId,
  documents,
  onCreate,
  onDelete,
  onDuplicate,
  onRename,
  onSelect,
}: DocumentListPanelProps) {
  const [editingDocumentId, setEditingDocumentId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [query, setQuery] = useState("");
  const filteredDocuments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return documents;
    }

    return documents.filter((document) => {
      const haystack = `${document.metadata.title} ${document.metadata.author}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [documents, query]);

  const startRenaming = (document: DemoStoredDocumentRecord) => {
    setEditingDocumentId(document.id);
    setEditingTitle(document.metadata.title);
  };

  const commitRename = (documentId: string) => {
    onRename(documentId, editingTitle);
    setEditingDocumentId(null);
    setEditingTitle("");
  };

  return (
    <section className="rounded-xl border bg-background p-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-medium text-foreground">Documents</div>
          <div className="text-xs text-muted-foreground">
            Switch between locally saved drafts.
          </div>
        </div>

        <Button onClick={onCreate} size="sm" type="button" variant="outline">
          New
        </Button>
      </div>

      <input
        className="mt-3 w-full rounded-md border bg-card px-3 py-2 text-sm"
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search documents"
        type="text"
        value={query}
      />

      <div className="mt-3 space-y-2">
        {filteredDocuments.map((document) => {
          const isActive = document.id === activeDocumentId;

          return (
            <div
              key={document.id}
              className={
                isActive
                  ? "flex items-center justify-between gap-2 rounded-lg border border-primary/50 bg-primary/5 px-3 py-2"
                  : "flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
              }
            >
              <button
                className="min-w-0 flex-1 text-left"
                onClick={() => onSelect(document.id)}
                type="button"
              >
                {editingDocumentId === document.id ? (
                  <input
                    autoFocus
                    className="w-full rounded-md border bg-card px-2 py-1 text-sm font-medium text-foreground"
                    onBlur={() => commitRename(document.id)}
                    onChange={(event) => setEditingTitle(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        commitRename(document.id);
                      }

                      if (event.key === "Escape") {
                        setEditingDocumentId(null);
                        setEditingTitle("");
                      }
                    }}
                    type="text"
                    value={editingTitle}
                  />
                ) : (
                  <div className="truncate text-sm font-medium text-foreground">
                    {document.metadata.title}
                  </div>
                )}
                <div className="truncate text-xs text-muted-foreground">
                  {document.metadata.updatedAt}
                </div>
              </button>

              <div className="flex gap-2">
                <Button
                  onClick={() => startRenaming(document)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  Rename
                </Button>
                <Button
                  onClick={() => onDuplicate(document.id)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  Duplicate
                </Button>
                <Button
                  onClick={() => onDelete(document.id)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  Delete
                </Button>
              </div>
            </div>
          );
        })}

        {!filteredDocuments.length ? (
          <div className="rounded-lg border border-dashed px-3 py-4 text-sm text-muted-foreground">
            No documents match your search.
          </div>
        ) : null}
      </div>
    </section>
  );
}
