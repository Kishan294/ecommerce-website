# `@workspace/hatchet`

Internal workspace package

## Overview

This is an internal workspace package within the monorepo.

- **Package Type**: `ts-library`
- **Location**: `packages/hatchet`

## Installation & Usage

Add dependency to your application's `package.json`:

```json
"dependencies": {
  "@workspace/hatchet": "workspace:*"
}
```

Import in source files:

```ts
import { hatchetHelper } from "@workspace/hatchet"

console.log(hatchetHelper())
```

## Development Scripts

- `pnpm --filter @workspace/hatchet typecheck`: Run TypeScript compilation check.
- `pnpm --filter @workspace/hatchet lint`: Run ESLint analysis.
- `pnpm --filter @workspace/hatchet format`: Format files using Prettier.
