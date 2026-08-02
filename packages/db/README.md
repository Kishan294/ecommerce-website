# `@workspace/db`

using drizzle to setup schema

## Overview

This is an internal workspace package within the monorepo.

- **Package Type**: `ts-library`
- **Location**: `packages/db`

## Installation & Usage

Add dependency to your application's `package.json`:

```json
"dependencies": {
  "@workspace/db": "workspace:*"
}
```

Import in source files:

```ts
import { dbHelper } from "@workspace/db"

console.log(dbHelper())
```

## Development Scripts

- `pnpm --filter @workspace/db typecheck`: Run TypeScript compilation check.
- `pnpm --filter @workspace/db lint`: Run ESLint analysis.
- `pnpm --filter @workspace/db format`: Format files using Prettier.
