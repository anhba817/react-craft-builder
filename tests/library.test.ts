import assert from "node:assert/strict";
import type { SerializedNodes } from "@craftjs/core";
import { test } from "vitest";

import * as testing from "../src/testing";

const asSerializedNodes = (nodes: unknown) => nodes as SerializedNodes;

test("template helpers create expected node shapes", () => {
  const textNode = testing.templateNode("Text", { text: "Hello" });
  const stackNode = testing.canvasTemplateNode("Stack", { direction: "vertical" }, [textNode]);

  assert.deepEqual(textNode, {
    props: { text: "Hello" },
    type: "Text",
  });
  assert.deepEqual(stackNode, {
    children: [textNode],
    isCanvas: true,
    props: { direction: "vertical" },
    type: "Stack",
  });
});

test("hero section template expands into nested layout and CTA nodes", () => {
  const heroTree = testing.createHeroSectionTemplate({
    align: "center",
    padding: "xl",
    tone: "accent",
  });

  assert.equal(heroTree.type, "HeroSection");
  assert.equal(heroTree.isCanvas, true);
  assert.equal(heroTree.children?.[0]?.type, "Stack");
  assert.equal(heroTree.children?.[0]?.children?.[0]?.type, "Text");
  assert.equal(heroTree.children?.[0]?.children?.[2]?.type, "Stack");
  assert.equal(heroTree.children?.[0]?.children?.[2]?.children?.[0]?.type, "Button");
  assert.equal(heroTree.children?.[0]?.children?.[2]?.children?.[1]?.type, "Button");
});

test("feature grid template expands into two nested section cards", () => {
  const featureTree = testing.createFeatureGridTemplate({
    padding: "xl",
    tone: "default",
  });

  assert.equal(featureTree.type, "FeatureGrid");
  assert.equal(featureTree.isCanvas, true);

  const rowStack = featureTree.children?.[0]?.children?.[2];
  assert.equal(rowStack?.type, "Stack");
  assert.equal(rowStack?.children?.[0]?.type, "Section");
  assert.equal(rowStack?.children?.[1]?.type, "Section");
});

test("navbar template expands into brand, links, and CTA", () => {
  const navbarTree = testing.createNavbarTemplate({
    padding: "md",
    tone: "default",
  });

  assert.equal(navbarTree.type, "Navbar");
  assert.equal(navbarTree.isCanvas, true);
  assert.equal(navbarTree.children?.[0]?.type, "Stack");
  assert.equal(navbarTree.children?.[0]?.children?.[0]?.type, "Text");
  assert.equal(navbarTree.children?.[0]?.children?.[1]?.type, "Stack");
  assert.equal(navbarTree.children?.[0]?.children?.[2]?.type, "Button");
});

test("renderable children helper ignores empty child collections", () => {
  assert.equal(testing.hasRenderableChildren(null), false);
  assert.equal(testing.hasRenderableChildren([]), false);
  assert.equal(testing.hasRenderableChildren([null, false, undefined]), false);
  assert.equal(testing.hasRenderableChildren("Navbar"), true);
  assert.equal(testing.hasRenderableChildren([null, "Navbar"]), true);
});

test("template node trees resolve registered block components instead of string tags", () => {
  type MockComponent = (() => void) & { displayName: string };

  const NavbarMock = (() => {}) as MockComponent;
  const StackMock = (() => {}) as MockComponent;
  const TextMock = (() => {}) as MockComponent;
  const ButtonMock = (() => {}) as MockComponent;

  NavbarMock.displayName = "Navbar";
  StackMock.displayName = "Stack";
  TextMock.displayName = "Text";
  ButtonMock.displayName = "Button";

  const builder = {
    getBlock(type: string) {
      return {
        Navbar: { component: NavbarMock },
        Stack: { component: StackMock },
        Text: { component: TextMock },
        Button: { component: ButtonMock },
      }[type as "Button" | "Navbar" | "Stack" | "Text"];
    },
  };

  let nextId = 0;
  const query = {
    parseFreshNode({ data }: { data: { isCanvas?: boolean; props?: Record<string, unknown>; type: unknown } }) {
      return {
        toNode() {
          nextId += 1;

          return {
            id: `node-${nextId}`,
            data: {
              custom: {},
              hidden: false,
              isCanvas: Boolean(data.isCanvas),
              linkedNodes: {},
              nodes: [],
              parent: null,
              props: data.props ?? {},
              type: data.type,
            },
          };
        },
      };
    },
    parseReactElement() {
      throw new Error("parseReactElement should not be called for template blocks");
    },
  };

  const block = {
    createNodeTree: () => testing.createNavbarTemplate({ padding: "md", tone: "default" }),
    defaultProps: { padding: "md", tone: "default" },
  };
  const tree = testing.createBlockNodeTree({
    block: block as never,
    builder: builder as never,
    query: query as never,
  });
  const rootNode = tree.nodes[tree.rootNodeId];
  const stackNode = tree.nodes[rootNode.data.nodes[0]];
  const rootType = rootNode.data.type as MockComponent;
  const stackType = stackNode.data.type as MockComponent;

  assert.equal(typeof rootNode.data.type, "function");
  assert.equal(typeof stackNode.data.type, "function");
  assert.equal(rootType.displayName, "Navbar");
  assert.equal(stackType.displayName, "Stack");
});

test("drag payload serialization round-trips safely", () => {
  const payload = testing.serializePaletteDragItem({
    blockType: "HeroSection",
    kind: "new-block",
  });

  assert.deepEqual(testing.parsePaletteDragItem(payload), {
    blockType: "HeroSection",
    kind: "new-block",
  });
  assert.equal(testing.parsePaletteDragItem("not-json"), null);
});

test("drop target resolution follows horizontal canvas layout", () => {
  const targetElement = {} as HTMLElement;
  const ownerDocument = {
    defaultView: {
      getComputedStyle() {
        return {
          display: "flex",
          flexDirection: "row",
          gridAutoFlow: "row",
        };
      },
    },
  };
  const createRect = (left: number, top: number, width: number, height: number) => ({
    bottom: top + height,
    height,
    left,
    right: left + width,
    top,
    width,
    x: left,
    y: top,
    toJSON() {
      return this;
    },
  });
  const canvasRect = createRect(100, 100, 320, 120);
  const firstChildRect = createRect(120, 120, 100, 80);
  const secondChildRect = createRect(240, 120, 100, 80);
  const nodes = {
    ROOT: {
      data: { isCanvas: true, parent: null },
      dom: null,
      id: "ROOT",
    },
    childA: {
      data: { isCanvas: false, parent: "stack" },
      dom: {
        getBoundingClientRect: () => firstChildRect,
      },
      id: "childA",
    },
    childB: {
      data: { isCanvas: false, parent: "stack" },
      dom: {
        getBoundingClientRect: () => secondChildRect,
      },
      id: "childB",
    },
    stack: {
      data: { isCanvas: true, parent: "ROOT" },
      dom: {
        contains(node: unknown) {
          return node === targetElement;
        },
        getBoundingClientRect: () => canvasRect,
        ownerDocument,
      },
      id: "stack",
    },
  };
  const query = {
    getState() {
      return { nodes };
    },
    node(id: keyof typeof nodes) {
      return {
        childNodes() {
          if (id === "ROOT") {
            return ["stack"];
          }

          return id === "stack" ? ["childA", "childB"] : [];
        },
        get() {
          return nodes[id];
        },
        isCanvas() {
          return Boolean(nodes[id].data.isCanvas);
        },
      };
    },
  };

  const target = testing.resolvePaletteDropTarget({
    clientX: 210,
    clientY: 150,
    containerRect: createRect(0, 0, 640, 480) as DOMRect,
    query: query as never,
    selectedId: null,
    targetElement,
  });

  assert.equal(target.axis, "horizontal");
  assert.equal(target.parentId, "stack");
  assert.equal(target.index, 1);
  assert.equal(target.indicator?.lineRect.width, 2);
  assert.equal(target.indicator?.lineRect.height, 80);
});

test("history shortcut helper maps undo and redo correctly", () => {
  assert.equal(
    testing.getHistoryCommand({ ctrlKey: true, key: "z", metaKey: false, shiftKey: false }),
    "undo",
  );
  assert.equal(
    testing.getHistoryCommand({ ctrlKey: false, key: "z", metaKey: true, shiftKey: true }),
    "redo",
  );
  assert.equal(
    testing.getHistoryCommand({ ctrlKey: false, key: "y", metaKey: false, shiftKey: false }),
    null,
  );
});

test("selection shortcut helper maps editing commands correctly", () => {
  assert.equal(
    testing.getSelectionCommand({ ctrlKey: true, key: "c", metaKey: false, shiftKey: false }),
    "copy",
  );
  assert.equal(
    testing.getSelectionCommand({ ctrlKey: true, key: "v", metaKey: false, shiftKey: false }),
    "paste",
  );
  assert.equal(
    testing.getSelectionCommand({ ctrlKey: true, key: "d", metaKey: false, shiftKey: false }),
    "duplicate",
  );
  assert.equal(
    testing.getSelectionCommand({ ctrlKey: false, key: "Delete", metaKey: false, shiftKey: false }),
    "delete",
  );
  assert.equal(
    testing.getSelectionCommand({ ctrlKey: false, key: "ArrowLeft", metaKey: false, shiftKey: false }),
    "selectParent",
  );
});

test("document persistence helpers serialize and parse JSON", () => {
  const serializedNodes = asSerializedNodes({
    ROOT: {
      hidden: false,
      isCanvas: true,
      linkedNodes: {},
      nodes: [],
      parent: null,
      props: {},
      displayName: "div",
      type: { resolvedName: "div" },
    },
  });

  const output = testing.serializeDocument(serializedNodes);
  const parsed = testing.parseSerializedDocument(output);

  assert.deepEqual(parsed, serializedNodes);
  assert.throws(() => testing.parseSerializedDocument("[]"), {
    message: "Serialized document must be a JSON object.",
  });
});

test("stored document helpers round-trip a versioned envelope", () => {
  const serializedNodes = asSerializedNodes({
    ROOT: {
      hidden: false,
      isCanvas: true,
      linkedNodes: {},
      nodes: [],
      parent: null,
      props: {},
      displayName: "div",
      type: { resolvedName: "div" },
    },
  });

  const stored = testing.serializeStoredDocument(serializedNodes, {
    author: "OpenAI",
    title: "Landing Page",
    updatedAt: "2026-04-01T12:00:00.000Z",
  });
  const parsed = testing.parseStoredDocument(stored);

  assert.equal(parsed.kind, testing.BUILDER_DOCUMENT_KIND);
  assert.equal(parsed.version, testing.BUILDER_DOCUMENT_VERSION);
  assert.deepEqual(parsed.metadata, {
    author: "OpenAI",
    title: "Landing Page",
    updatedAt: "2026-04-01T12:00:00.000Z",
  });
  assert.deepEqual(parsed.nodes, serializedNodes);
  assert.throws(() =>
    testing.parseStoredDocument(
      JSON.stringify({ kind: "wrong-kind", nodes: serializedNodes, version: 1 }),
    ),
  {
    message: "Stored document kind is invalid.",
  });
});

test("stored document migrations upgrade older envelopes", () => {
  const serializedNodes = asSerializedNodes({
    ROOT: {
      hidden: false,
      isCanvas: true,
      linkedNodes: {},
      nodes: [],
      parent: null,
      props: { migrated: false },
      displayName: "div",
      type: { resolvedName: "div" },
    },
  });

  const builder = testing.createBuilder({
    plugins: [
      {
        id: "migration.test",
        version: "1.0.0",
        register(api) {
          api.registerMigration({
            fromVersion: 0,
            migrate(nodes) {
              return {
                ...nodes,
                ROOT: {
                  ...nodes.ROOT,
                  props: {
                    ...nodes.ROOT.props,
                    migrated: true,
                  },
                },
              };
            },
            toVersion: 1,
          });
        },
      },
    ],
  });

  const upgraded = testing.parseStoredDocument(
    JSON.stringify({
      kind: testing.BUILDER_DOCUMENT_KIND,
      nodes: serializedNodes,
      version: 0,
    }),
    {
      migrations: builder.getMigrations(),
    },
  );

  assert.equal(upgraded.version, testing.BUILDER_DOCUMENT_VERSION);
  assert.equal(upgraded.nodes.ROOT.props.migrated, true);
  assert.throws(
    () =>
      testing.parseStoredDocument(
        JSON.stringify({
          kind: testing.BUILDER_DOCUMENT_KIND,
          nodes: serializedNodes,
          version: 0,
        }),
      ),
    {
      message: "No stored document migration found for version 0.",
    },
  );
});

test("button migration upgrades legacy children prop into current label schema", () => {
  const serializedNodes = asSerializedNodes({
    ROOT: {
      hidden: false,
      isCanvas: true,
      linkedNodes: {},
      nodes: ["button-1"],
      parent: null,
      props: {},
      displayName: "div",
      type: { resolvedName: "div" },
    },
    "button-1": {
      hidden: false,
      isCanvas: false,
      linkedNodes: {},
      nodes: [],
      parent: "ROOT",
      props: {
        children: "Legacy CTA",
      },
      displayName: "Button",
      type: { resolvedName: "Button" },
    },
  });

  const builder = testing.createBuilder({
    plugins: [
      {
        id: "migration.button",
        version: "1.0.0",
        register(api) {
          api.registerMigration({
            fromVersion: 0,
            migrate(nodes) {
              return testing.migrateLegacyButtonNodes(nodes);
            },
            toVersion: 1,
          });
        },
      },
    ],
  });

  const upgraded = testing.parseStoredDocument(
    JSON.stringify({
      kind: testing.BUILDER_DOCUMENT_KIND,
      nodes: serializedNodes,
      version: 0,
    }),
    {
      migrations: builder.getMigrations(),
    },
  );

  assert.deepEqual(upgraded.nodes["button-1"].props, {
    disabled: false,
    isLoading: false,
    label: "Legacy CTA",
    size: "default",
    type: "button",
    variant: "default",
  });
});

test("multiple block migrations from the same version compose together", () => {
  const serializedNodes = asSerializedNodes({
    ROOT: {
      hidden: false,
      isCanvas: true,
      linkedNodes: {},
      nodes: ["button-1", "image-1"],
      parent: null,
      props: {},
      displayName: "div",
      type: { resolvedName: "div" },
    },
    "button-1": {
      hidden: false,
      isCanvas: false,
      linkedNodes: {},
      nodes: [],
      parent: "ROOT",
      props: { children: "Legacy CTA" },
      displayName: "Button",
      type: { resolvedName: "Button" },
    },
    "image-1": {
      hidden: false,
      isCanvas: false,
      linkedNodes: {},
      nodes: [],
      parent: "ROOT",
      props: { url: "https://example.com/legacy.png" },
      displayName: "Image",
      type: { resolvedName: "Image" },
    },
  });

  const builder = testing.createBuilder({
    plugins: [
      {
        id: "migration.combo",
        version: "1.0.0",
        register(api) {
          api.registerMigration({
            fromVersion: 0,
            migrate(nodes) {
              return testing.migrateLegacyButtonNodes(nodes);
            },
            toVersion: 1,
          });
          api.registerMigration({
            fromVersion: 0,
            migrate(nodes) {
              return testing.migrateLegacyImageNodes(nodes);
            },
            toVersion: 1,
          });
        },
      },
    ],
  });

  const upgraded = testing.parseStoredDocument(
    JSON.stringify({
      kind: testing.BUILDER_DOCUMENT_KIND,
      nodes: serializedNodes,
      version: 0,
    }),
    {
      migrations: builder.getMigrations(),
    },
  );

  assert.equal(upgraded.version, testing.BUILDER_DOCUMENT_VERSION);
  assert.equal(upgraded.nodes["button-1"].props.label, "Legacy CTA");
  assert.equal(upgraded.nodes["image-1"].props.src, "https://example.com/legacy.png");
});

test("stored document file names are deterministic", () => {
  const fileName = testing.createStoredDocumentFileName(
    new Date("2026-04-01T13:45:00.000Z"),
    "Landing Page",
  );

  assert.equal(fileName, "react-craft-builder-landing-page-20260401-1345.json");
});

test("stored document metadata defaults remain backward-compatible", () => {
  const parsed = testing.parseStoredDocument(
    JSON.stringify({
      kind: testing.BUILDER_DOCUMENT_KIND,
      nodes: {
        ROOT: {
          hidden: false,
          isCanvas: true,
          linkedNodes: {},
          nodes: [],
          parent: null,
          props: {},
          type: { resolvedName: "div" },
        },
      },
      version: 1,
    }),
  );

  assert.equal(parsed.metadata.title, testing.DEFAULT_DOCUMENT_TITLE);
  assert.equal(parsed.metadata.author, "");
  assert.equal(typeof parsed.metadata.updatedAt, "string");
});

test("document store can create, select, and persist multiple documents", () => {
  const initialStore = testing.createDocumentStore();
  const nextStore = testing.createStoredDocument(initialStore, {
    title: "Second Draft",
  });
  const selectedStore = testing.selectStoredDocument(nextStore, initialStore.activeDocumentId);
  const serialized = testing.serializeDocumentStore(selectedStore);
  const parsed = testing.parseDocumentStore(serialized);

  assert.equal(nextStore.documents.length, 2);
  assert.equal(nextStore.activeDocumentId, nextStore.documents[1].id);
  assert.equal(parsed.documents[1].metadata.title, "Second Draft");
  assert.equal(parsed.activeDocumentId, initialStore.activeDocumentId);
});

test("document store can duplicate an existing document", () => {
  const initialStore = testing.createDocumentStore([
    testing.createStoredDocumentRecord({
      id: "doc-1",
      metadata: {
        author: "OpenAI",
        title: "Landing Page",
        updatedAt: "2026-04-01T12:00:00.000Z",
      },
      nodes: asSerializedNodes({ ROOT: { hidden: false, isCanvas: true, linkedNodes: {}, nodes: [], parent: null, props: {}, displayName: "div", type: { resolvedName: "div" } } }),
    }),
  ], "doc-1");

  const duplicatedStore = testing.duplicateStoredDocument(
    initialStore,
    "doc-1",
    new Date("2026-04-01T13:00:00.000Z"),
  );

  assert.equal(duplicatedStore.documents.length, 2);
  assert.equal(duplicatedStore.activeDocumentId, duplicatedStore.documents[1].id);
  assert.equal(duplicatedStore.documents[1].metadata.title, "Landing Page Copy");
  assert.equal(duplicatedStore.documents[1].metadata.updatedAt, "2026-04-01T13:00:00.000Z");
  assert.deepEqual(duplicatedStore.documents[1].nodes, duplicatedStore.documents[0].nodes);
});

test("document store can rename a document", () => {
  const initialStore = testing.createDocumentStore([
    testing.createStoredDocumentRecord({
      id: "doc-1",
      metadata: {
        author: "OpenAI",
        title: "Landing Page",
        updatedAt: "2026-04-01T12:00:00.000Z",
      },
      nodes: null,
    }),
  ], "doc-1");

  const renamedStore = testing.renameStoredDocument(
    initialStore,
    "doc-1",
    "Pricing Draft",
    new Date("2026-04-01T13:30:00.000Z"),
  );

  assert.equal(renamedStore.documents[0].metadata.title, "Pricing Draft");
  assert.equal(renamedStore.documents[0].metadata.updatedAt, "2026-04-01T13:30:00.000Z");
});

test("local document repository saves and loads document stores", async () => {
  const storage = new Map<string, string>();
  const repository = testing.createLocalDocumentRepository({
    storage: {
      getItem(key: string) {
        return storage.get(key) ?? null;
      },
      removeItem(key: string) {
        storage.delete(key);
      },
      setItem(key: string, value: string) {
        storage.set(key, value);
      },
    },
  });
  const store = testing.createDocumentStore();

  await repository.save(store);
  const loaded = await repository.load();

  assert.deepEqual(loaded, store);
});

test("fetch document repository loads and saves through fetch", async () => {
  const calls: Array<{ init: RequestInit; url: string }> = [];
  const fetchImpl: typeof fetch = async (input, init = {}) => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;

    calls.push({ init, url });

    if (init.method === "GET") {
      return new Response(
        testing.serializeDocumentStore(testing.createDocumentStore()),
        { status: 200 },
      );
    }

    return new Response(null, { status: 200 });
  };

  const repository = testing.createFetchDocumentRepository({
    endpoint: "/api/documents",
    fetchImpl,
  });

  await repository.load();
  await repository.save(testing.createDocumentStore());

  assert.equal(calls[0].url, "/api/documents");
  assert.equal(calls[0].init.method, "GET");
  assert.equal(calls[1].init.method, "PUT");
});

test("local document repository reads legacy document-store keys", async () => {
  const legacyStore = testing.createDocumentStore();
  const storage = new Map<string, string>([
    [
      testing.LEGACY_BUILDER_DOCUMENTS_STORAGE_KEY,
      JSON.stringify({
        ...legacyStore,
        kind: testing.LEGACY_BUILDER_DOCUMENTS_KIND,
      }),
    ],
  ]);
  const repository = testing.createLocalDocumentRepository({
    storage: {
      getItem(key: string) {
        return storage.get(key) ?? null;
      },
      removeItem(key: string) {
        storage.delete(key);
      },
      setItem(key: string, value: string) {
        storage.set(key, value);
      },
    },
  });

  const loaded = await repository.load();

  assert.equal(loaded.kind, testing.BUILDER_DOCUMENTS_KIND);
  assert.deepEqual(loaded.documents, legacyStore.documents);
});
