import { useEditor } from "@craftjs/core";
import {
  ArrowRight,
  ChevronRight,
  FileStack,
  GripVertical,
  Image as ImageIcon,
  LayoutGrid,
  Layers3,
  MousePointerClick,
  Palette,
  PanelTop,
  Plus,
  Rows3,
  Search,
  Settings2,
  Sparkles,
  SquareStack,
  Type,
} from "lucide-react";
import type { DragEvent } from "react";
import { useMemo, useState } from "react";
import type { BuilderInsertItem } from "@/builder/core/types";
import { cn } from "@/lib/utils";
import {
  BUILDER_DND_MIME,
  serializePaletteDragItem,
} from "./dnd/payload";
import { useBuilder } from "./BuilderContext";

const railItems = [
  { icon: Plus, id: "add", isActive: true, label: "Add" },
  { icon: FileStack, id: "pages", label: "Pages" },
  { icon: Layers3, id: "layers", label: "Layers" },
  { icon: Palette, id: "theme", label: "Theme" },
  { icon: Settings2, id: "settings", label: "Settings" },
];

const orderedCategories = ["layout", "content", "media", "advanced"] as const;

const categoryMeta: Record<BuilderInsertItem["category"], { eyebrow: string; hint: string }> = {
  advanced: {
    eyebrow: "Advanced",
    hint: "Special blocks and richer interactions.",
  },
  content: {
    eyebrow: "Content",
    hint: "Copy, calls to action, and supporting elements.",
  },
  layout: {
    eyebrow: "Sections",
    hint: "Page structure, containers, and large compositions.",
  },
  media: {
    eyebrow: "Media",
    hint: "Visual assets and imagery.",
  },
};

function getBlockIcon(block: BuilderInsertItem) {
  switch (block.type) {
    case "Button":
      return MousePointerClick;
    case "Card":
      return SquareStack;
    case "FeatureGrid":
      return LayoutGrid;
    case "HeroSection":
      return Sparkles;
    case "Image":
      return ImageIcon;
    case "Navbar":
      return PanelTop;
    case "Section":
      return PanelTop;
    case "Stack":
      return Rows3;
    case "Text":
      return Type;
    default:
      return block.category === "media" ? ImageIcon : LayoutGrid;
  }
}

export function BuilderSidebar({ className }: { className?: string }) {
  const builder = useBuilder();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<"all" | BuilderInsertItem["category"]>("all");
  const [collapsedCategories, setCollapsedCategories] = useState<
    Partial<Record<BuilderInsertItem["category"], boolean>>
  >({});
  const insertableBlocks = useMemo(() => builder.getInsertableBlocks(), [builder]);
  const { actions, selectedId } = useEditor((state) => ({
    selectedId: Array.from(state.events.selected).at(-1) ?? null,
  }));

  const availableCategories = useMemo(
    () => orderedCategories.filter((category) => insertableBlocks.some((block) => block.category === category)),
    [insertableBlocks],
  );

  const normalizedSearch = search.trim().toLowerCase();

  const groupedBlocks = useMemo(() => {
    const filteredBlocks = insertableBlocks.filter((block) => {
      if (activeCategory !== "all" && block.category !== activeCategory) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      const searchIndex = [
        block.name,
        block.insert?.description,
        block.insert?.keywords?.join(" "),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchIndex.includes(normalizedSearch);
    });

    return orderedCategories
      .map((category) => [
        category,
        filteredBlocks.filter((block) => block.category === category),
      ] as const)
      .filter(([, blocks]) => blocks.length > 0);
  }, [activeCategory, insertableBlocks, normalizedSearch]);

  const resultCount = useMemo(
    () => groupedBlocks.reduce((count, [, blocks]) => count + blocks.length, 0),
    [groupedBlocks],
  );

  const handleDragStart =
    (blockType: string) => (event: DragEvent<HTMLButtonElement>) => {
      event.dataTransfer.effectAllowed = "copy";
      event.dataTransfer.setData(
        BUILDER_DND_MIME,
        serializePaletteDragItem({ kind: "new-block", blockType }),
      );
      event.dataTransfer.setData("text/plain", blockType);
    };

  const toggleCategory = (category: BuilderInsertItem["category"]) => {
    setCollapsedCategories((current) => ({
      ...current,
      [category]: !current[category],
    }));
  };

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-b border-slate-800 bg-[#111827] text-left text-slate-50 xl:flex-row xl:border-r xl:border-b-0",
        className,
      )}
    >
      <div className="flex h-16 w-full items-center gap-3 border-b border-slate-800 bg-[#0b1220] px-3 xl:h-auto xl:w-16 xl:flex-col xl:items-center xl:gap-3 xl:border-r xl:border-b-0 xl:px-2 xl:py-4">
        <div className="flex size-9 items-center justify-center rounded-2xl bg-linear-to-br from-[#3b82f6] via-[#6366f1] to-[#8b5cf6] text-sm font-semibold shadow-lg shadow-blue-950/30 xl:size-10">
          RC
        </div>

        <div className="flex flex-1 items-center gap-2 xl:mt-2 xl:flex-none xl:flex-col">
          {railItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                aria-current={item.isActive ? "page" : undefined}
                className={cn(
                  "flex size-10 items-center justify-center rounded-2xl border border-transparent text-slate-400 transition hover:border-slate-700 hover:bg-slate-800/80 hover:text-slate-100",
                  item.isActive && "border-blue-400/30 bg-slate-800 text-slate-50 shadow-inner shadow-blue-500/10",
                )}
                type="button"
              >
                <Icon className="size-4" />
                <span className="sr-only">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden rounded-2xl border border-slate-800 bg-slate-900/60 px-2 py-3 text-center text-[10px] font-medium uppercase tracking-[0.24em] text-slate-500 xl:mt-auto xl:block">
          Studio
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-b border-slate-800 px-4 py-4">
          <div className="text-[11px] font-medium uppercase tracking-[0.28em] text-slate-500">
            Add Panel
          </div>
          <div className="mt-2 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-white">Blocks</h2>
              <p className="mt-1 text-sm text-slate-400">
                Drag blocks onto the canvas. Click-to-add is removed.
              </p>
            </div>

            <div className="rounded-full border border-slate-700 bg-slate-900/70 px-2.5 py-1 text-xs font-medium text-slate-300">
              {resultCount} items
            </div>
          </div>

          <label className="mt-3 flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-300 focus-within:border-blue-400/60 focus-within:ring-2 focus-within:ring-blue-500/20">
            <Search className="size-4 text-slate-500" />
            <input
              className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search blocks"
              type="search"
              value={search}
            />
          </label>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition",
                activeCategory === "all"
                  ? "border-blue-400/30 bg-blue-500/15 text-blue-100"
                  : "border-slate-700 bg-slate-900/70 text-slate-400 hover:border-slate-600 hover:text-slate-100",
              )}
              onClick={() => setActiveCategory("all")}
              type="button"
            >
              All
            </button>

            {availableCategories.map((category) => (
              <button
                key={category}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-medium capitalize transition",
                  activeCategory === category
                    ? "border-blue-400/30 bg-blue-500/15 text-blue-100"
                    : "border-slate-700 bg-slate-900/70 text-slate-400 hover:border-slate-600 hover:text-slate-100",
                )}
                onClick={() => setActiveCategory(category)}
                type="button"
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
          {groupedBlocks.length ? (
            groupedBlocks.map(([category, blocks]) => (
              <section key={category} className="space-y-2.5">
                <button
                  aria-controls={`sidebar-category-${category}`}
                  aria-expanded={!collapsedCategories[category]}
                  className="flex w-full items-start justify-between gap-3 rounded-2xl text-left transition hover:bg-slate-900/40"
                  onClick={() => toggleCategory(category)}
                  type="button"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-slate-800 bg-slate-900/70 text-slate-500">
                      <ChevronRight
                        className={cn(
                          "size-4 transition-transform duration-200",
                          collapsedCategories[category] ? "rotate-0" : "rotate-90",
                        )}
                      />
                    </div>

                    <div>
                      <div className="text-[11px] font-medium uppercase tracking-[0.28em] text-slate-500">
                        {categoryMeta[category].eyebrow}
                      </div>
                      <p className="mt-1 hidden text-sm text-slate-400 xl:block">{categoryMeta[category].hint}</p>
                    </div>
                  </div>

                  <div className="rounded-full border border-slate-800 bg-slate-900/70 px-2 py-1 text-xs text-slate-500">
                    {blocks.length}
                  </div>
                </button>

                {!collapsedCategories[category] ? (
                  <div className="space-y-2.5" id={`sidebar-category-${category}`}>
                    {blocks.map((block) => {
                      const Icon = getBlockIcon(block);

                      return (
                        <button
                          key={block.type}
                          className="group flex w-full cursor-grab items-center gap-3 rounded-[20px] border border-slate-800 bg-slate-900/80 px-3 py-2.5 text-left transition hover:border-slate-600 hover:bg-slate-900 active:cursor-grabbing xl:block xl:rounded-[26px] xl:px-3.5 xl:py-3.5"
                          draggable
                          onDragStart={handleDragStart(block.type)}
                          title="Drag onto the canvas to insert"
                          type="button"
                        >
                          <div className="flex min-w-0 flex-1 items-center justify-between gap-3 xl:items-start">
                            <div className="flex min-w-0 items-center gap-3 xl:items-start">
                              <div className="flex size-9 shrink-0 items-center justify-center rounded-2xl border border-slate-700 bg-slate-800 text-slate-200 transition group-hover:border-slate-500 group-hover:text-white xl:mt-0.5">
                                <Icon className="size-4" />
                              </div>

                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="truncate text-sm font-semibold text-white">{block.name}</span>
                                  {block.premium ? (
                                    <span className="hidden rounded-full border border-amber-400/20 bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-200 xl:inline-flex">
                                      Pro
                                    </span>
                                  ) : null}
                                </div>

                                <p className="mt-1 hidden text-[13px] leading-5 text-slate-400 xl:block">
                                  {block.insert?.description ?? "Drag to insert this block."}
                                </p>
                              </div>
                            </div>

                            <div className="hidden flex-col items-end gap-2 text-slate-500 transition group-hover:text-slate-300 xl:flex">
                              <GripVertical className="size-4" />
                              <ArrowRight className="size-4" />
                            </div>
                          </div>

                          {block.insert?.keywords?.length ? (
                            <div className="mt-3 hidden flex-wrap gap-2 xl:flex">
                              {block.insert.keywords.slice(0, 3).map((keyword) => (
                                <span
                                  key={keyword}
                                  className="rounded-full border border-slate-800 bg-slate-950/60 px-2.5 py-1 text-[11px] text-slate-500"
                                >
                                  {keyword}
                                </span>
                              ))}
                            </div>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </section>
            ))
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-900/50 px-4 py-8 text-center">
              <div className="text-sm font-medium text-slate-200">No blocks match that search.</div>
              <p className="mt-2 text-sm text-slate-500">
                Try a broader keyword or switch back to all categories.
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-slate-800 px-4 py-3.5">
          <div className="rounded-[26px] border border-slate-800 bg-slate-900/70 p-3.5">
            <div className="text-sm font-medium text-white">Drag and drop only</div>
            <p className="mt-1 text-sm leading-5 text-slate-400">
              {selectedId
                ? "Drop near the selected canvas or section to place the next block."
                : "Pick a block and drag it onto the page to insert it."}
            </p>

            <button
              className="mt-3 inline-flex w-full items-center justify-center rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-900 hover:text-white"
              onClick={() => actions.clearEvents()}
              type="button"
            >
              Clear selection
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
