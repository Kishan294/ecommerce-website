import { config } from "@workspace/eslint-config/base"
import type { Linter } from "eslint"

const eslintConfig: Linter.Config[] = [
  ...config,
  {
    ignores: [
      "**/node_modules/**",
      "**/.next/**",
      "**/dist/**",
      "**/.turbo/**",
      "**/coverage/**",
      "pnpm-lock.yaml",
    ],
  },
]

export default eslintConfig
