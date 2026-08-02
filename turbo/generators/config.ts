import { execSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import type { PlopTypes } from "@turbo/gen"

export default function generator(plop: PlopTypes.NodePlopAPI): void {
  // Register custom Handlebars helper for conditional comparisons
  plop.setHelper("eq", (a: unknown, b: unknown) => a === b)

  plop.setGenerator("package", {
    description:
      "Adds a new workspace TypeScript or React package to the monorepo",
    prompts: [
      {
        type: "input",
        name: "name",
        message: "What is the name of the package?",
        validate: (input: string) => {
          if (!input || input.trim() === "") {
            return "Package name is required"
          }
          if (input.includes(" ")) {
            return "Package name cannot contain spaces"
          }
          if (!/^[a-zA-Z0-9-]+$/.test(input)) {
            return "Package name can only contain letters, numbers, and hyphens"
          }
          const formattedName = input
            .replace(/([a-z])([A-Z])/g, "$1-$2")
            .replace(/[\s_]+/g, "-")
            .toLowerCase()

          const targetDir = path.join(process.cwd(), "packages", formattedName)
          if (fs.existsSync(targetDir)) {
            return `Package directory "packages/${formattedName}" already exists`
          }
          return true
        },
      },
      {
        type: "input",
        name: "description",
        message: "What is the description of the package?",
        default: "Internal workspace package",
      },
      {
        type: "list",
        name: "type",
        message: "What type of package is this?",
        choices: [
          { name: "TypeScript Utility Library (Pure TS)", value: "ts-library" },
          {
            name: "React Component Library (UI / React 19)",
            value: "react-library",
          },
        ],
        default: "ts-library",
      },
      {
        type: "confirm",
        name: "addAppDependency",
        message: "Add this new package as a dependency to apps/web?",
        default: false,
      },
    ],
    actions: (data) => {
      const actionsList: PlopTypes.ActionType[] = [
        {
          type: "add",
          path: "packages/{{kebabCase name}}/package.json",
          templateFile: "templates/package.json.hbs",
        },
        {
          type: "add",
          path: "packages/{{kebabCase name}}/tsconfig.json",
          templateFile: "templates/tsconfig.json.hbs",
        },
        {
          type: "add",
          path: "packages/{{kebabCase name}}/eslint.config.js",
          templateFile: "templates/eslint.config.js.hbs",
        },
        {
          type: "add",
          path: "packages/{{kebabCase name}}/src/index.ts",
          templateFile: "templates/index.ts.hbs",
        },
        {
          type: "add",
          path: "packages/{{kebabCase name}}/README.md",
          templateFile: "templates/README.md.hbs",
        },
      ]

      if (data?.type === "react-library") {
        actionsList.push({
          type: "add",
          path: "packages/{{kebabCase name}}/src/components/{{pascalCase name}}.tsx",
          templateFile: "templates/component.tsx.hbs",
        })
      }

      if (data?.addAppDependency) {
        actionsList.push(async (answers) => {
          const rawName = (answers as { name?: string }).name
          if (!rawName) return "Skipped adding app dependency: name missing"

          const pkgName = plop.getHelper("kebabCase")(rawName)
          const webPkgPath = path.join(process.cwd(), "apps/web/package.json")
          if (fs.existsSync(webPkgPath)) {
            const content = JSON.parse(fs.readFileSync(webPkgPath, "utf8"))
            content.dependencies = content.dependencies || {}
            const fullPkgName = `@workspace/${pkgName}`
            content.dependencies[fullPkgName] = "workspace:*"

            const sortedDeps: Record<string, string> = {}
            Object.keys(content.dependencies)
              .sort()
              .forEach((key) => {
                sortedDeps[key] = content.dependencies[key]
              })
            content.dependencies = sortedDeps

            fs.writeFileSync(
              webPkgPath,
              JSON.stringify(content, null, 2) + "\n"
            )
            return `Added ${fullPkgName} to apps/web/package.json`
          }
          return "Could not find apps/web/package.json"
        })
      }

      // Automatically sync dependencies and workspace links using pnpm install
      actionsList.push(() => {
        try {
          execSync("pnpm install", { stdio: "inherit", cwd: process.cwd() })
          return "Successfully installed dependencies and updated workspace symlinks with pnpm install"
        } catch (error) {
          return `Installed package files, but pnpm install encountered an issue: ${error instanceof Error ? error.message : String(error)}`
        }
      })

      return actionsList
    },
  })
}
