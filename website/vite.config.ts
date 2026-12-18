import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  /**
   * REF: Vite Docs:
   * https://vitejs.dev/config/shared-options.html#resolve-alias
   */
  resolve: {
    alias: {
      "@scope/simple-login": fileURLToPath(
        new URL("../simple-login/main.ts", import.meta.url),
      ),
    },
  },
});
