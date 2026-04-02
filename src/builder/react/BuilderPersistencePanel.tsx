import { useEditor } from "@craftjs/core";
import type { ChangeEvent } from "react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  createStoredDocumentFileName,
  type StoredDocumentMetadata,
  parseStoredDocument,
  serializeStoredDocument,
} from "@/builder/core/persistence";
import { useBuilder } from "./BuilderContext";

export type BuilderPersistencePanelProps = {
  metadata: StoredDocumentMetadata;
  onMetadataChange(metadata: StoredDocumentMetadata): void;
};

export function BuilderPersistencePanel({
  metadata,
  onMetadataChange,
}: BuilderPersistencePanelProps) {
  const builder = useBuilder();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [value, setValue] = useState("");
  const { actions, query } = useEditor();

  const handleExport = async () => {
    const serialized = serializeStoredDocument(query.getSerializedNodes(), metadata);
    setValue(serialized);
    setMessage("Versioned document exported to the panel.");

    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(serialized);
        setMessage("Versioned document exported and copied to clipboard.");
      } catch {
        setMessage("Versioned document exported to the panel.");
      }
    }
  };

  const handleImport = () => {
    try {
      const parsed = parseStoredDocument(value, {
        migrations: builder.getMigrations(),
      });
      onMetadataChange(parsed.metadata);
      actions.deserialize(parsed.nodes);
      setMessage("Versioned document imported.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to import document.");
    }
  };

  const handleDownload = () => {
    if (typeof document === "undefined") {
      return;
    }

    const serialized = serializeStoredDocument(query.getSerializedNodes(), metadata);
    const blob = new Blob([serialized], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = createStoredDocumentFileName(new Date(), metadata.title);
    anchor.click();

    URL.revokeObjectURL(url);
    setValue(serialized);
    setMessage("Versioned document downloaded.");
  };

  const handleOpenFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      const text = await file.text();
      setValue(text);

      const parsed = parseStoredDocument(text, {
        migrations: builder.getMigrations(),
      });

      onMetadataChange(parsed.metadata);
      actions.deserialize(parsed.nodes);
      setMessage(`Loaded and imported ${file.name}.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to load document file.");
    } finally {
      event.target.value = "";
    }
  };

  const handleMetadataFieldChange =
    (field: keyof StoredDocumentMetadata) =>
    (event: ChangeEvent<HTMLInputElement>) => {
      onMetadataChange({
        ...metadata,
        [field]: event.target.value,
      });
    };

  return (
    <section className="rounded-xl border bg-background p-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-medium text-foreground">Document JSON</div>
          <div className="text-xs text-muted-foreground">
            Export, download, or upload the versioned document envelope.
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={handleExport} size="sm" type="button" variant="outline">
            Export
          </Button>
          <Button onClick={handleDownload} size="sm" type="button" variant="outline">
            Download
          </Button>
          <Button onClick={handleOpenFile} size="sm" type="button" variant="outline">
            Open File
          </Button>
          <Button onClick={handleImport} size="sm" type="button">
            Import
          </Button>
        </div>
      </div>

      <input
        accept="application/json,.json"
        className="hidden"
        onChange={handleFileChange}
        ref={fileInputRef}
        type="file"
      />

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm text-foreground">
          <span className="font-medium">Title</span>
          <input
            className="rounded-md border bg-card px-3 py-2"
            onChange={handleMetadataFieldChange("title")}
            placeholder="Document title"
            type="text"
            value={metadata.title}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm text-foreground">
          <span className="font-medium">Author</span>
          <input
            className="rounded-md border bg-card px-3 py-2"
            onChange={handleMetadataFieldChange("author")}
            placeholder="Author name"
            type="text"
            value={metadata.author}
          />
        </label>
      </div>

      <textarea
        className="mt-3 min-h-40 w-full rounded-lg border bg-card p-3 font-mono text-xs"
        onChange={(event) => setValue(event.target.value)}
        placeholder="Versioned document JSON envelope"
        value={value}
      />

      {message ? <div className="mt-2 text-xs text-muted-foreground">{message}</div> : null}
    </section>
  );
}
