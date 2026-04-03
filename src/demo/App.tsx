import { Element, Frame } from "@craftjs/core";
import { MousePointerSquareDashed, RotateCcw, Sparkles } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { Button as UiButton } from "@/components/ui/button";
import { createCraftResolver } from "@/builder/craft/createCraftResolver";
import { createFetchDocumentRepository } from "@/builder/documents/documentRepository";
import { BuilderEditor } from "@/builder/react/BuilderEditor";
import { BuilderHistoryControls } from "@/builder/react/BuilderHistoryControls";
import { BuilderInspector } from "@/builder/react/BuilderInspector";
import { BuilderPersistenceControls } from "@/builder/react/BuilderPersistenceControls";
import { BuilderProvider } from "@/builder/react/BuilderProvider";
import { BuilderSelectionControls } from "@/builder/react/BuilderSelectionControls";
import { BuilderSidebar } from "@/builder/react/BuilderSidebar";
import { useBuilderDocuments } from "@/builder/react/BuilderDocumentsContext";
import { createDemoBuilder } from "./createDemoBuilder";
import { resolveDemoRepositoryMode } from "./documentRepository";

export function DemoApp() {
  const [builder] = useState(() => createDemoBuilder());
  const repositoryMode = resolveDemoRepositoryMode(import.meta.env.VITE_DOCUMENT_REPOSITORY);
  const documentRepository = useMemo(
    () =>
      repositoryMode === "fetch"
        ? createFetchDocumentRepository({
            endpoint: import.meta.env.VITE_DOCUMENTS_ENDPOINT ?? "http://localhost:4010/api/documents",
          })
        : undefined,
    [repositoryMode],
  );

  return (
    <BuilderProvider builder={builder} documentRepository={documentRepository}>
      <DemoWorkspace builder={builder} repositoryMode={repositoryMode} />
    </BuilderProvider>
  );
}

function DemoWorkspace({
  builder,
  repositoryMode,
}: {
  builder: ReturnType<typeof createDemoBuilder>;
  repositoryMode: ReturnType<typeof resolveDemoRepositoryMode>;
}) {
  const resolver = useMemo(() => createCraftResolver(builder), [builder]);
  const Text = resolver.Text;
  const Button = resolver.Button;
  const { activeDocument, hasStoredDocument, isLoaded, resetDocuments } = useBuilderDocuments();
  const documentMetadata = activeDocument.metadata;

  const handleResetDemo = useCallback(() => {
    void resetDocuments();
  }, [resetDocuments]);

  return (
    <BuilderEditor>
      <div className="grid min-h-svh grid-cols-1 bg-[#e9edf5] text-foreground xl:grid-cols-[23rem_1fr_19rem]">
        <div className="order-2 xl:order-1">
          <BuilderSidebar />
        </div>

        <main className="order-1 flex min-h-svh min-w-0 flex-col bg-[#f5f7fb] xl:order-2">
          <div className="border-b border-black/5 bg-white/80 px-5 py-4 text-left backdrop-blur">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="flex size-12 items-center justify-center rounded-[20px] bg-linear-to-br from-[#3b82f6] via-[#6366f1] to-[#8b5cf6] text-sm font-semibold text-white shadow-[0_14px_36px_rgba(79,70,229,0.28)]">
                    RC
                  </div>

                  <div>
                    <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.28em] text-slate-500">
                      <Sparkles className="size-3.5" />
                      Studio Shell
                    </div>
                    <h1 className="m-0 mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                      React Craft Builder
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                      Plugin-driven block palette, canvas, and inspector workspace.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3">
                  <div className="rounded-[24px] border border-black/5 bg-white p-1 shadow-[0_10px_24px_rgba(15,23,42,0.06)]">
                    <BuilderHistoryControls />
                  </div>
                  <div className="rounded-[24px] border border-black/5 bg-white p-1 shadow-[0_10px_24px_rgba(15,23,42,0.06)]">
                    <BuilderSelectionControls />
                  </div>
                  <div className="rounded-[24px] border border-black/5 bg-white p-1 shadow-[0_10px_24px_rgba(15,23,42,0.06)]">
                    <BuilderPersistenceControls />
                  </div>
                  <UiButton
                    className="rounded-2xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                    onClick={handleResetDemo}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <RotateCcw className="size-4" />
                    Reset Demo
                  </UiButton>
                </div>
              </div>

              <div className="rounded-[26px] border border-black/5 bg-linear-to-br from-white to-slate-50 p-3.5 text-sm text-slate-600 shadow-[0_16px_36px_rgba(15,23,42,0.06)]">
                {!isLoaded
                  ? "Loading document..."
                  : repositoryMode === "fetch"
                    ? "Using fetch-backed document persistence."
                    : hasStoredDocument
                      ? "Restored the last autosaved document from local storage."
                      : "Autosaves document changes locally in your browser."}
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-5">
            <div className="flex h-full min-h-[32rem] flex-col rounded-[30px] border border-black/5 bg-linear-to-br from-white via-[#f8fbff] to-[#eef3ff] p-3.5 shadow-[0_20px_45px_rgba(15,23,42,0.08)]">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-white/70 bg-white/85 px-4 py-2.5 shadow-[0_10px_24px_rgba(15,23,42,0.05)] backdrop-blur">
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-[0.28em] text-slate-500">
                    Canvas
                  </div>
                  <div className="mt-1 text-sm font-semibold text-slate-950">
                    {documentMetadata.title}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                    Desktop Stage
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-600">
                    <MousePointerSquareDashed className="size-3.5" />
                    Drag blocks into the stage
                  </div>
                </div>
              </div>

              <div className="mt-3 flex min-h-0 flex-1 rounded-[26px] border border-white/70 bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.08),_transparent_28%),linear-gradient(180deg,_rgba(255,255,255,0.7),_rgba(248,250,252,0.92))] p-4 shadow-inner shadow-white/60">
                <div className="flex min-h-full w-full items-stretch justify-center overflow-auto rounded-[24px] border border-slate-200/70 bg-[linear-gradient(rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:28px_28px] p-5">
                  <div className="flex min-h-full w-full max-w-[980px] rounded-[26px] border border-black/5 bg-white p-5 shadow-[0_22px_50px_rgba(15,23,42,0.10)]">
                    {activeDocument.nodes ? (
                      <Frame data={activeDocument.nodes} key={activeDocument.id} />
                    ) : (
                      <Frame key={activeDocument.id}>
                        <Element
                          is="div"
                          className="flex min-h-full w-full flex-col items-center justify-center gap-3 rounded-[22px] border border-dashed border-slate-300 bg-[#f8fafc] p-7 text-center"
                          canvas
                        >
                          <Element is={Text} text="Start building your page" />
                          <Element is={Button} label="Primary action" />
                        </Element>
                      </Frame>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <div className="order-3 xl:order-3">
          <BuilderInspector />
        </div>
      </div>
    </BuilderEditor>
  );
}
