import type { NextConfig } from "next";

const LEGACY_ROUTES = {
  "/dashboard": "/today",
  "/quests": "/lists",
  "/categories": "/attributes",
  "/habit-lists": "/attributes",
  "/history": "/activity-log",
};

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  async redirects() {
    return Object.entries(LEGACY_ROUTES).map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    }));
  },
};

export default nextConfig;
