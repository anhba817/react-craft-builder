# React Craft Builder

A plugin-oriented React builder built on top of Craft.js.

## Package Surface

- `react-craft-builder`
- `react-craft-builder/core`
- `react-craft-builder/react`
- `react-craft-builder/craft`
- `react-craft-builder/plugins`
- `react-craft-builder/styles.css`

## Development

- `npm run dev` starts the demo app.
- `npm run build` emits:
  - library bundles in `dist/lib`
  - type declarations in `dist/types`
  - demo output in `dist/demo`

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
