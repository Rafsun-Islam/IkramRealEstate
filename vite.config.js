import { buildPages } from "./server/build-pages.js";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { env } from "node:process";
import { missingFirebaseKeys } from "./src/lib/firebaseConfig.js";

export default defineConfig(({ command, mode }) => {
  if (
    command === "build" &&
    (env.VERCEL || env.REQUIRE_FIREBASE_CONFIG === "1")
  ) {
    const missing = missingFirebaseKeys(loadEnv(mode, ".", "VITE_"));
    if (missing.length)
      throw new Error("Missing Firebase configuration: " + missing.join(", "));
  }
  return {
    plugins: [react(), buildPages(loadEnv(mode, ".", "VITE_").VITE_SITE_URL)],
    define: {
      "import.meta.env.VERCEL_ANALYTICS": JSON.stringify(Boolean(env.VERCEL)),
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes("/node_modules/@firebase/") ||
              id.includes("/node_modules/firebase/")
            )
              return "firebase";
          },
        },
      },
    },
  };
});
