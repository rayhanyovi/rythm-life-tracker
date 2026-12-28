import { existsSync } from "node:fs";

import { defineConfig } from "prisma/config";
import { getDatabaseUrl, getDirectUrl } from "./lib/env";

for (const path of [".env.local", ".env"]) {
  if (existsSync(path)) {
    // Variables already in the environment win over file values.
    process.loadEnvFile(path);
  }
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  // The CLI prefers the direct connection: migrations cannot run through Neon's
  // pooler. The app itself connects with DATABASE_URL in lib/db.ts.
  datasource: {
    url: getDirectUrl() ?? getDatabaseUrl(),
  },
});
