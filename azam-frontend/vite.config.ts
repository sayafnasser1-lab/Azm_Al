import { defineConfig } from "vite";
import { loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync, writeFileSync } from "node:fs";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, root, "VITE_");
  return {
    plugins: [react(), {
      name: "extension-host-permissions",
      closeBundle() {
        const manifestPath = resolve(root, "dist/manifest.json");
        const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
        const baseUrl = mode === "production" ? env.VITE_AZAM_AI_API_BASE_URL : env.VITE_AZAM_AI_API_BASE_URL || env.VITE_AZAM_API_BASE_URL;
        if (baseUrl) {
          const origin = new URL(baseUrl).origin;
          manifest.host_permissions = [`${origin}/*`];
        } else if (mode === "production") {
          manifest.host_permissions = [];
        }
        writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
      },
    }],
    publicDir: "public",
    build: {
      rollupOptions: {
        input: {
          preview: resolve(root, "index.html"),
          sidepanel: resolve(root, "sidepanel.html"),
          dashboard: resolve(root, "dashboard.html"),
        },
      },
    },
  };
});
