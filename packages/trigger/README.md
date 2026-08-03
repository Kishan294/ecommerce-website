# `@workspace/trigger`

using trigger dev for background jobs

## Overview

This is an internal workspace package within the monorepo.

- **Package Type**: `ts-library`
- **Location**: `packages/trigger`

## Installation & Usage

Add dependency to your application's `package.json`:

```json
"dependencies": {
  "@workspace/trigger": "workspace:*"
}
```

Import in source files:

```ts
import { triggerHelper } from "@workspace/trigger"

console.log(triggerHelper())
```

## Development Scripts

- `pnpm --filter @workspace/trigger typecheck`: Run TypeScript compilation check.
- `pnpm --filter @workspace/trigger lint`: Run ESLint analysis.
- `pnpm --filter @workspace/trigger format`: Format files using Prettier.
