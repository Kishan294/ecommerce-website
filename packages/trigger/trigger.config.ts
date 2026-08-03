import { defineConfig } from "@trigger.dev/sdk"
import { logger as appLogger } from "@workspace/logger"

export default defineConfig({
  project: "proj_ecommerce_marketplace",
  runtime: "node-24",
  logLevel: "log",
  // Specify task directories relative to packages/trigger
  dirs: ["./src/tasks"],
  maxDuration: 300,
  retries: {
    enabledInDev: true,
    default: {
      maxAttempts: 3,
      minTimeoutInMs: 1000,
      maxTimeoutInMs: 10000,
      factor: 2,
      randomize: true,
    },
  },
  // Task lifecycle callbacks for monitoring & observability via @workspace/logger
  onStart: async ({ ctx }) => {
    appLogger.info(
      {
        taskId: ctx.task.id,
        runId: ctx.run.id,
        environment: ctx.environment.slug,
      },
      `[Trigger.dev] Task started`
    )
  },
  onSuccess: async ({ ctx }) => {
    const durationMs = Date.now() - new Date(ctx.run.startedAt).getTime()
    appLogger.info(
      { taskId: ctx.task.id, runId: ctx.run.id, durationMs },
      `[Trigger.dev] Task completed successfully`
    )
  },
  onFailure: async ({ ctx, error }) => {
    appLogger.error(
      { taskId: ctx.task.id, runId: ctx.run.id, err: error },
      `[Trigger.dev] Task execution failed`
    )
  },
  build: {
    external: ["@workspace/db"],
    autoDetectExternal: true,
    keepNames: true,
  },
})
