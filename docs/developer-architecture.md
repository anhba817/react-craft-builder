# React Craft Builder Architecture and Implementation Notes

This document is for maintainers and integrators extending the library itself.

## Architecture overview

`react-craft-builder` is split into four practical layers:

```mermaid
flowchart TD
  A[core layer] --> B[craft adapter]
  B --> C[react shell]
  A --> D[persistence]
  A --> E[plugins and blocks]
  E --> B
  D --> C
```

- **core** builds and exposes the registry-backed `Builder`
- **blocks/plugins** define block schemas, controls, commands, and migrations
- **craft adapter** turns normalized block definitions into a Craft.js resolver and node trees
- **react shell** provides the ready-made editor UI around Craft.js
- **persistence** serializes versioned document envelopes and builder document stores

## Package surface

Published entry points are intentionally narrow:

- `src/index.ts` re-exports the public surface
- `src/core.ts` exposes builder, block types, and persistence utilities
- `src/craft.ts` exposes the resolver adapter
- `src/react.ts` exposes UI shell components and hooks
- `src/plugins.ts` exposes the built-in plugins

Implementation detail: `src/testing.ts` exists for automated tests and build tooling, not as part of the documented package surface.

## Registration model

The builder is created once, then plugins eagerly populate a registry.

```mermaid
sequenceDiagram
  participant App
  participant Builder as createBuilder
  participant Registry as BuilderRegistry
  participant Plugin

  App->>Builder: createBuilder({ plugins })
  Builder->>Registry: new BuilderRegistry()
  loop each plugin
    Builder->>Plugin: register(api)
    Plugin->>Registry: registerBlock / registerCommand / registerMigration
  end
  Builder-->>App: Builder facade
```

Important behaviors from `src/builder/core/createBuilder.ts` and `src/builder/core/registry.ts`:

- plugin ids must be unique
- block types must be unique after normalization
- command ids must be unique
- migrations are stored by `fromVersion` and returned in ascending stage order

The returned `Builder` is a read-only facade over the registry. All mutation happens during plugin registration.

## Block definition lifecycle

Blocks start as author-facing definitions and end as normalized registered blocks.

```mermaid
flowchart LR
  A[BlockDefinition] --> B[normalizeBlockDefinition]
  B --> C[RegisteredBlock]
  C --> D[createCraftResolver]
  C --> E[createBlockNodeTree]
  C --> F[BuilderSidebar metadata]
  C --> G[BuilderInspector controls]
```

`normalizeBlockDefinition()` in `src/builder/core/normalizeBlock.ts` standardizes the contract so downstream code can assume:

- every block has a stable `type`, `name`, `category`, and `defaultProps`
- every block can produce a React element through `createElement`
- optional `createNodeTree` is converted into a consistent callable shape
- editor metadata such as `controls`, `preview`, `insert`, and `craft` is always read from the normalized form

## Two insertion paths

Blocks can be inserted in one of two ways:

1. **single-node path** via `createElement`
2. **template path** via `createNodeTree`

The logic lives in `src/builder/craft/createNodeTree.ts`.

Use the template path when a block should create nested starter structure. Use the element path for simple leaf nodes or single canvas nodes.

Examples in the current codebase:

- `TextBlock` uses the simple component path
- `StackBlock` and `SectionBlock` use `Element ... canvas` wrappers
- larger layout blocks such as hero, navbar, and feature grid rely on template factories for richer initial trees

## Craft.js adapter boundary

`createCraftResolver()` in `src/builder/craft/createCraftResolver.tsx` is the main seam between library-specific block definitions and Craft.js.

It maps each `RegisteredBlock` to a Craft `UserComponent` and copies these concerns into `component.craft`:

- `displayName`
- `name`
- `defaultProps`
- `isCanvas`
- `related.settings`
- `rules`

Implementation notice: the adapter wraps boolean `canDrag` values into functions and forwards `canDrop` and `canMoveIn` if present. If you add new rule semantics, this file is the place that translates them.

## React shell responsibilities

The React layer is intentionally thin and builder-driven.

```mermaid
flowchart TD
  A[BuilderProvider] --> B[BuilderContext]
  A --> G[BuilderDocumentsContext]
  B --> C[BuilderEditor]
  G --> C
  B --> D[BuilderSidebar]
  B --> E[BuilderInspector]
  G --> F[BuilderPersistenceControls]
```

Key responsibilities:

- `BuilderProvider` injects builder, document, and clipboard context and defaults autosave to `localStorage`
- `BuilderEditor` creates Craft `Editor`, owns resolver injection, and forwards node changes into the active document store
- `BuilderSidebar` groups insertable blocks by category and handles click or drag insertion
- `BuilderInspector` reads the current Craft selection and renders block settings plus selection-scoped commands
- `GeneratedBlockSettings` turns `controls` metadata into a generic inspector form
- `BuilderPersistenceControls` provides import/export/download actions for the active document from context by default

Implementation notice: `BuilderEditorProps` intentionally omit `resolver`. This prevents the UI shell from drifting away from the current builder registration state.

## Drag-and-drop validation

Palette insertion is guarded in `src/builder/react/BuilderEditor.tsx` before node trees are added.

Validation currently checks:

- target node must be a Craft canvas
- incoming block `craft.rules.canDrop`, if defined
- target block `craft.rules.canMoveIn`, if defined

This creates a predictable rule order:

1. editor-level canvas check
2. source block veto
3. destination block veto

If future behavior needs richer placement semantics, extend the drop-target resolution in `src/builder/react/dnd/dropTarget.ts` and keep validation colocated with insertion.

## Persistence model

There are two JSON shapes in the repository. Keeping them distinct avoids subtle bugs.

```mermaid
flowchart TD
  A[Craft SerializedNodes] --> B[StoredDocumentEnvelope]
  B --> C[Import/export file flow]

  D[DocumentStore] --> E[Local/fetch repository flow]
  E --> F[BuilderProvider multi-document state]
```

### 1. Stored document envelope

Defined in `src/builder/core/persistence.ts`.

Purpose:

- single-document import/export
- document metadata such as title and author
- versioned migrations

Important rules:

- `kind` must equal `react-craft-builder-document`
- `version` must be a supported number
- parsing applies migrations stage by stage until the current version is reached
- all migrations from the same `fromVersion` must share the same `toVersion`

### 2. Document store

Defined in `src/builder/documents/documentStore.ts`.

Purpose:

- multi-document builder state
- active document tracking
- local or fetch-backed persistence for the editor shell

Implementation notice: the local repository also knows how to read legacy demo storage keys and convert an older single-document local-storage payload into the current document store using the stored-document migration pipeline.

## Migrations

Current migration examples live in:

- `src/blocks/content/button/buttonMigration.ts`
- `src/blocks/content/image/imageMigration.ts`

Guidelines for future migrations:

- keep migrations pure over `SerializedNodes`
- make them idempotent where practical
- register them in the owning plugin so behavior travels with the block
- bump document versions intentionally and wire parser options everywhere documents are loaded

## Commands and inspector behavior

Plugins may register editor commands in addition to blocks.

Current examples:

- `text.append-exclamation` in `src/plugins/text/index.ts`
- `button.toggle-loading` in `src/plugins/button/index.ts`

`BuilderInspector` resolves command visibility using:

- current selection
- command scope
- selected block type

This means commands are a lightweight extension point for selection-aware actions without forcing custom inspector UI for every block.

## Extension points

The safest extension seams are:

- add a new plugin
- add or replace a block definition
- add a new migration in the owning plugin
- extend `GeneratedBlockSettings` only if control metadata must grow
- extend shell components without bypassing `BuilderProvider` or `BuilderEditor`

Less stable seams:

- demo-only persistence helpers
- internal DnD payload shapes
- test-only exports in `src/testing.ts`

## Implementation notices for contributors

- Keep `builder` creation outside hot render paths; registration is eager, not incremental.
- Prefer adding behavior through plugins instead of special cases in shell components.
- Keep public exports aligned with `src/index.ts`, `src/core.ts`, `src/craft.ts`, `src/react.ts`, and `src/plugins.ts`.
- When adding a block, decide early whether it is a leaf, a canvas, or a template-driven multi-node insert.
- When changing stored document formats, update migrations and every parsing call site together.
- Remember that the fetch repository persists the full document store, not a single document envelope.
- Avoid leaking internal-only testing helpers into the published docs unless they are intentionally promoted.

## Suggested reading order for maintainers

1. `src/builder/core/createBuilder.ts`
2. `src/builder/core/registry.ts`
3. `src/builder/core/normalizeBlock.ts`
4. `src/builder/craft/createCraftResolver.tsx`
5. `src/builder/craft/createNodeTree.ts`
6. `src/builder/react/BuilderEditor.tsx`
7. `src/builder/core/persistence.ts`
8. `src/builder/documents/documentStore.ts`

## Related docs

- user guide: `docs/user-guide.md`
- repository API: `docs/api/document-repository.md`
- package overview: `README.md`
