import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "./",
  plugins: [{
    name: "defer-dev-reloads",
    apply: "serve" as const,
    configureServer(server) {
      const hot = server.environments.client.hot;
      const original = hot.send.bind(hot) as (payload: { type: string } | string, data?: unknown) => void;
      hot.send = ((payload: { type: string } | string, data?: unknown) => {
        if (typeof payload !== "string" && payload.type === "full-reload") {
          // The game reloads now on the start menu, or after the current flight.
          original("river-run:update", {});
        } else if (typeof payload === "string") {
          original(payload, data);
        } else {
          original(payload);
        }
      }) as typeof hot.send;
    },
  }],
  test: { include: ["tests/**/*.test.ts"], passWithNoTests: true },
});
