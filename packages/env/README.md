# `@workspace/env`

using t3-oss for env setup

## Overview

This is an internal workspace package within the monorepo.

- **Package Type**: `ts-library`
- **Location**: `packages/env`

## Installation & Usage

Add dependency to your application's `package.json`:

```json
"dependencies": {
  "@workspace/env": "workspace:*"
}
```

Import in source files:

```ts
import { envHelper } from "@workspace/env"

console.log(envHelper())
```

## Development Scripts

- `pnpm --filter @workspace/env typecheck`: Run TypeScript compilation check.
- `pnpm --filter @workspace/env lint`: Run ESLint analysis.
- `pnpm --filter @workspace/env format`: Format files using Prettier.
