# `@workspace/logger`

using pino for logger

## Overview

This is an internal workspace package within the monorepo.

- **Package Type**: `ts-library`
- **Location**: `packages/logger`

## Installation & Usage

Add dependency to your application's `package.json`:

```json
"dependencies": {
  "@workspace/logger": "workspace:*"
}
```

Import in source files:

```ts
import { loggerHelper } from "@workspace/logger"

console.log(loggerHelper())
```

## Development Scripts

- `pnpm --filter @workspace/logger typecheck`: Run TypeScript compilation check.
- `pnpm --filter @workspace/logger lint`: Run ESLint analysis.
- `pnpm --filter @workspace/logger format`: Format files using Prettier.
