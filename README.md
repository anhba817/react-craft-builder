# React Craft Builder

A plugin-oriented React builder built on top of Craft.js.

## Persistence Defaults

- `BuilderProvider` autosaves to browser `localStorage` by default.
- You can override the built-in local repository with `documentRepositoryOptions`.
- You can replace it entirely by passing a custom `documentRepository`.

## Package Surface

- `react-craft-builder`
- `react-craft-builder/core`
- `react-craft-builder/react`
- `react-craft-builder/craft`
- `react-craft-builder/plugins`
- `react-craft-builder/styles.css`

## Documentation

- user guide: `docs/user-guide.md`
- developer architecture: `docs/developer-architecture.md`
- fetch repository contract: `docs/api/document-repository.md`

## Development

- `npm run dev` starts the demo app.
- `npm run dev:api` starts the mock `/api/documents` server.
- `npm run dev:fetch` starts the demo against the mock fetch repository.
- `npm run build` emits:
  - library bundles in `dist/lib`
  - type declarations in `dist/types`
  - demo output in `dist/demo`
- backend contract for the fetch repository lives in `docs/api/document-repository.md`

## Consumer Styles

Import the packaged stylesheet when using the default shell/components:

```ts
import "react-craft-builder/styles.css";
```

## Publish Checklist

- Run `npm run lint`
- Run `npm run build`
- Run `npm pack --dry-run`
- Review `CHANGELOG.md`
- Publish with `npm publish`

## Notes

- `react`, `react-dom`, and `@craftjs/core` are peer dependencies.
- The demo app lives under `src/demo` and is not part of the package API.
- Automated tests use internal-only build artifacts and helper exports; they are not part of the published package surface.
