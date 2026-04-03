import type { SerializedNodes } from "@craftjs/core";
import { createContext, useContext } from "react";
import type { StoredDocumentMetadata } from "@/builder/core/persistence";
import type { DocumentStore, StoredDocumentRecord } from "@/builder/documents/documentStore";

export type BuilderDocumentsValue = {
  activeDocument: StoredDocumentRecord;
  createDocument(metadata?: Partial<StoredDocumentMetadata>): void;
  deleteDocument(documentId: string): void;
  documentStore: DocumentStore;
  duplicateDocument(documentId: string): void;
  hasStoredDocument: boolean;
  isLoaded: boolean;
  renameDocument(documentId: string, title: string): void;
  resetDocuments(): Promise<void>;
  selectDocument(documentId: string): void;
  updateActiveDocumentMetadata(metadata: StoredDocumentMetadata): void;
  updateActiveDocumentNodes(nodes: SerializedNodes): void;
};

export const BuilderDocumentsContext = createContext<BuilderDocumentsValue | null>(null);

export function useBuilderDocuments() {
  const documents = useContext(BuilderDocumentsContext);

  if (!documents) {
    throw new Error("useBuilderDocuments must be used within a BuilderProvider");
  }

  return documents;
}
