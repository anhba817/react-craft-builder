# React Craft Builder User Guide

This guide shows how to install, compose, and ship an editor with `react-craft-builder`.

## What the package gives you

- a plugin-driven block registry
- Craft.js resolver generation from registered blocks
- ready-made React shell components for a sidebar, inspector, history controls, and document import/export
- built-in local autosave via `BuilderProvider`, plus repository helpers and versioned document envelopes

```mermaid
flowchart LR
  A[Install package] --> B[Create builder]
  B --> C[Register plugins]
  C --> D[Wrap app with BuilderProvider]
  D --> E[Render BuilderEditor]
  E --> F[Add sidebar + canvas + inspector]
  F --> G[Persist document JSON]
```

## Install

`react`, `react-dom`, and `@craftjs/core` are peer dependencies.

```bash
npm install react-craft-builder @craftjs/core react react-dom
```

If you use the packaged UI shell, also import the packaged stylesheet:

```ts
import "react-craft-builder/styles.css";
```

## Package entry points

Use the narrowest entry point that fits your integration:

- `react-craft-builder` for the full surface
- `react-craft-builder/core` for builder, persistence, and block definitions
- `react-craft-builder/react` for the ready-made editor shell components
- `react-craft-builder/craft` for resolver generation
- `react-craft-builder/plugins` for the built-in plugins

## Minimal setup

The core setup is:

1. create a builder
2. register plugins
3. wrap your UI in `BuilderProvider`
4. render `BuilderEditor`
5. place your Craft `Frame` inside the editor

```tsx
import { Element, Frame } from "@craftjs/core";
import { useMemo } from "react";
import { createBuilder } from "react-craft-builder/core";
import { createCraftResolver } from "react-craft-builder/craft";
import {
  BuilderEditor,
  BuilderInspector,
  BuilderProvider,
  BuilderSidebar,
} from "react-craft-builder/react";
import {
  buttonPlugin,
  stackPlugin,
  textPlugin,
} from "react-craft-builder/plugins";
import "react-craft-builder/styles.css";

const builder = createBuilder({
  plugins: [stackPlugin, textPlugin, buttonPlugin],
});

export function App() {
  const resolver = useMemo(() => createCraftResolver(builder), []);
  const Stack = resolver.Stack;
  const Text = resolver.Text;
  const Button = resolver.Button;

  return (
    <BuilderProvider builder={builder}>
      <BuilderEditor>
        <div className="grid min-h-screen grid-cols-[18rem_1fr_20rem]">
          <BuilderSidebar />

          <main className="p-6">
            <Frame>
              <Element is={Stack} align="stretch" canvas direction="vertical" gap="md" padding="lg">
                <Element is={Text} text="Start building" />
                <Element is={Button} label="Call to action" />
              </Element>
            </Frame>
          </main>

          <BuilderInspector />
        </div>
      </BuilderEditor>
    </BuilderProvider>
  );
}
```

## Recommended screen layout

The package does not force an app shell, but the built-in components are designed to work well in a three-column layout.

```mermaid
flowchart LR
  S[BuilderSidebar] --> C[Builder canvas]
  C --> I[BuilderInspector]
  C --> P[BuilderPersistenceControls optional]
  C --> H[BuilderHistoryControls optional]
  C --> SC[BuilderSelectionControls optional]
```

Typical responsibilities:

- `BuilderSidebar` lists insertable blocks from registered plugins
- `BuilderEditor` creates the Craft editor and injects the generated resolver
- `BuilderInspector` shows controls and commands for the selected block
- `BuilderHistoryControls` wires undo and redo buttons plus keyboard shortcuts
- `BuilderSelectionControls` moves selection up and down the node tree
- `BuilderPersistenceControls` imports and exports the versioned document envelope

## Choosing plugins

The plugin list defines what users can insert and what migrations and commands exist.

Built-in plugins exported from `react-craft-builder/plugins`:

- `textPlugin`
- `buttonPlugin`
- `imagePlugin`
- `stackPlugin`
- `sectionPlugin`
- `heroPlugin`
- `featureGridPlugin`
- `cardPlugin`
- `navbarPlugin`

The order of plugins does not change rendering behavior, but it does determine registration order.

## Add your own plugin

A custom plugin can register blocks, editor commands, and stored-document migrations.

```ts
import type { BuilderPlugin } from "react-craft-builder/core";

export const promoPlugin: BuilderPlugin = {
  id: "plugin.promo",
  version: "1.0.0",
  register(api) {
    api.registerBlock(PromoBlock);
    api.registerCommand({
      id: "promo.highlight",
      name: "Highlight Promo",
      scope: "selection",
      targetBlockTypes: ["Promo"],
      execute(context) {
        if (!context.selectedId) {
          return;
        }

        context.actions.setProp(context.selectedId, (props) => {
          props.tone = "accent";
        });
      },
    });
  },
};
```

Use custom plugins when you want to:

- remove built-in blocks you do not need
- add product-specific blocks
- add selection-scoped actions
- evolve persisted documents with migrations

## Persistence options

There are two related but different persistence concepts:

- the versioned **stored document envelope** used by `serializeStoredDocument` and `parseStoredDocument`
- the built-in **document store** used by `BuilderProvider` autosave and repository helpers

```mermaid
flowchart TD
  A[Craft serialized nodes] --> B[serializeStoredDocument]
  B --> C[Stored document envelope JSON]
  C --> D[BuilderPersistenceControls]

  E[Document store] --> F[BuilderProvider default local storage]
  E --> G[createFetchDocumentRepository]
```

### Built-in local autosave

`BuilderProvider` uses a browser `localStorage` repository by default, so basic autosave works without extra setup.

```tsx
<BuilderProvider builder={builder}>
  <BuilderEditor>{/* ... */}</BuilderEditor>
</BuilderProvider>
```

Customize the built-in local repository when you need a different key or storage implementation.

```tsx
<BuilderProvider
  builder={builder}
  documentRepositoryOptions={{
    migrations: builder.getMigrations(),
    storageKey: "acme.builder.documents",
  }}
>
  <BuilderEditor>{/* ... */}</BuilderEditor>
</BuilderProvider>
```

### Custom repository

Pass your own repository when autosave should use an API or a custom storage backend.

```ts
import { createFetchDocumentRepository } from "react-craft-builder/core";

const repository = createFetchDocumentRepository({
  endpoint: "/api/documents",
});
```

```tsx
<BuilderProvider builder={builder} documentRepository={repository}>
  <BuilderEditor>{/* ... */}</BuilderEditor>
</BuilderProvider>
```

The repository contract is intentionally small:

```ts
import type {
  DocumentRepository,
  DocumentStore,
} from "react-craft-builder/core";

const repository: DocumentRepository = {
  async clear() {
    // remove persisted document store
  },
  async load(): Promise<DocumentStore> {
    // return the current document store
  },
  async save(store: DocumentStore) {
    // persist the full document store
  },
};
```

The expected API contract is documented in `docs/api/document-repository.md`.

### Manual import/export

Use the persistence helpers directly when you want full control over storage.

```ts
import {
  parseStoredDocument,
  serializeStoredDocument,
} from "react-craft-builder/core";

const json = serializeStoredDocument(query.getSerializedNodes(), {
  author: "Your app",
  title: "Landing Page",
});

const parsed = parseStoredDocument(json, {
  migrations: builder.getMigrations(),
});
```

## How editing works at runtime

- users insert blocks by clicking in `BuilderSidebar` or dragging from it
- `BuilderEditor` turns registered blocks into a Craft resolver
- insertions become Craft node trees built from each block definition
- `BuilderInspector` edits selected node props through generated controls or custom settings
- document export/import uses versioned JSON so migrations can run on load

## Good integration defaults

- keep the `builder` instance stable for the lifetime of the editor
- pass `builder.getMigrations()` anywhere you parse stored documents
- import `react-craft-builder/styles.css` if you use the packaged shell
- start with the built-in plugins, then remove or replace plugins as your product surface becomes clearer

## Common pitfalls

- Do not pass a custom `resolver` to `BuilderEditor`; it owns resolver generation from the builder.
- Do not forget `BuilderProvider`; the shell components read the builder from context.
- Do not parse stored documents without migrations once you have shipped format changes.
- Do not assume the fetch repository stores one document envelope; it stores the full document store.

## Next references

- package overview: `README.md`
- backend contract: `docs/api/document-repository.md`
- developer internals: `docs/developer-architecture.md`
