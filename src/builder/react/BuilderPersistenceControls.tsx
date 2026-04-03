import { useEditor } from "@craftjs/core";
import type { ChangeEvent } from "react";
import { useRef, useState } from "react";
import { Download, FolderUp, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  type StoredDocumentMetadata,
  parseStoredDocument,
  serializeStoredDocument,
} from "@/builder/core/persistence";
import { useBuilder } from "./BuilderContext";
import { useBuilderDocuments } from "./BuilderDocumentsContext";

export type BuilderPersistenceControlsProps = {
  metadata?: StoredDocumentMetadata;
  onMetadataChange?(metadata: StoredDocumentMetadata): void;
};

export function BuilderPersistenceControls({
  metadata,
  onMetadataChange,
}: BuilderPersistenceControlsProps) {
  const builder = useBuilder();
  const { activeDocument, updateActiveDocumentMetadata } = useBuilderDocuments();
  const resolvedMetadata = metadata ?? activeDocument.metadata;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importMode, setImportMode] = useState<"file" | "text">("file");
  const [importValue, setImportValue] = useState("");
  const [isImportOpen, setIsImportOpen] = useState(false);
  const { actions, query } = useEditor();
  const handleMetadataChange = onMetadataChange ?? updateActiveDocumentMetadata;

  const importDocument = (serialized: string) => {
    const parsed = parseStoredDocument(serialized, {
      migrations: builder.getMigrations(),
    });

    handleMetadataChange(parsed.metadata);
    actions.deserialize(parsed.nodes);
  };

  const resetImportState = () => {
    setImportError(null);
    setImportMode("file");
    setImportValue("");
  };

  const handleImportOpenChange = (open: boolean) => {
    setIsImportOpen(open);

    if (!open) {
      resetImportState();
    }
  };

  const handleExport = async () => {
    const serialized = serializeStoredDocument(query.getSerializedNodes(), resolvedMetadata);

    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(serialized);
        setMessage("Versioned document copied to clipboard.");
      } catch {
        setMessage("Unable to copy document to clipboard.");
      }
    } else {
      setMessage("Clipboard export is unavailable in this browser.");
    }
  };

  const handleImportText = () => {
    try {
      importDocument(importValue);
      setMessage("Versioned document imported.");
      handleImportOpenChange(false);
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "Failed to import document.");
    }
  };

  const handleDownload = () => {
    if (typeof document === "undefined") {
      return;
    }

    const serialized = serializeStoredDocument(query.getSerializedNodes(), resolvedMetadata);
    const blob = new Blob([serialized], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `${resolvedMetadata.title || "document"}.json`;
    anchor.click();

    URL.revokeObjectURL(url);
    setMessage("Versioned document downloaded.");
  };

  const handleOpenFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      const text = await file.text();
      importDocument(text);
      setMessage(`Loaded and imported ${file.name}.`);
      handleImportOpenChange(false);
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "Failed to load document file.");
    } finally {
      event.target.value = "";
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          className="rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-none hover:bg-slate-50 hover:text-slate-950"
          onClick={handleExport}
          size="sm"
          type="button"
          variant="outline"
        >
          <Share2 className="size-4" />
          Export
        </Button>
        <Button
          className="rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-none hover:bg-slate-50 hover:text-slate-950"
          onClick={handleDownload}
          size="sm"
          type="button"
          variant="outline"
        >
          <Download className="size-4" />
          Download
        </Button>
        <Button
          className="rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-none hover:bg-slate-50 hover:text-slate-950"
          onClick={() => handleImportOpenChange(true)}
          size="sm"
          type="button"
          variant="outline"
        >
          <FolderUp className="size-4" />
          Import
        </Button>
      </div>

      <div aria-live="polite" className="sr-only">
        {message ?? ""}
      </div>

      <Dialog onOpenChange={handleImportOpenChange} open={isImportOpen}>
        <DialogContent className="rounded-[28px] border border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.18)]">
          <DialogHeader>
            <div className="inline-flex w-fit items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.24em] text-blue-600">
              Document Import
            </div>
            <DialogTitle className="mt-2">Import document</DialogTitle>
            <DialogDescription className="max-w-md">
              Choose a JSON file or paste a versioned document envelope.
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-[24px] border border-slate-200 bg-slate-50/80 p-3">
            <div className="flex flex-wrap gap-2">
              <Button
                className="rounded-2xl"
                onClick={() => setImportMode("file")}
                size="sm"
                type="button"
                variant={importMode === "file" ? "default" : "outline"}
              >
                Import from File
              </Button>
              <Button
                className="rounded-2xl"
                onClick={() => setImportMode("text")}
                size="sm"
                type="button"
                variant={importMode === "text" ? "default" : "outline"}
              >
                Paste JSON
              </Button>
            </div>
          </div>

          {importMode === "file" ? (
            <div className="space-y-3">
              <input
                accept="application/json,.json"
                className="hidden"
                onChange={handleFileChange}
                ref={fileInputRef}
                type="file"
              />
              <div className="rounded-[24px] border border-slate-200 bg-linear-to-br from-slate-50 to-white p-4 text-sm text-slate-600">
                <div className="font-medium text-slate-900">Import from file</div>
                <div className="mt-1 text-sm text-slate-500">
                  Select a `.json` file to import it into the current document.
                </div>
              </div>
              <Button className="rounded-2xl" onClick={handleOpenFile} type="button" variant="outline">
                Choose JSON File
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-[24px] border border-slate-200 bg-linear-to-br from-slate-50 to-white p-4 text-sm text-slate-600">
                <div className="font-medium text-slate-900">Paste a document envelope</div>
                <div className="mt-1 text-sm text-slate-500">
                  Use this when you already have the exported JSON contents.
                </div>
              </div>
              <textarea
                className="min-h-48 w-full rounded-[24px] border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-900 outline-none transition focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/15"
                onChange={(event) => setImportValue(event.target.value)}
                placeholder="Paste versioned document JSON envelope"
                value={importValue}
              />
            </div>
          )}

          {importError ? (
            <div className="rounded-[18px] border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
              {importError}
            </div>
          ) : null}

          <DialogFooter>
            <Button
              className="rounded-2xl"
              onClick={() => handleImportOpenChange(false)}
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
            {importMode === "text" ? (
              <Button
                className="rounded-2xl"
                disabled={importValue.trim().length === 0}
                onClick={handleImportText}
                type="button"
              >
                Import JSON
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
