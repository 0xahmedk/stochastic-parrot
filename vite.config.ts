import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // Ignore node_modules to reduce file watchers
      ignored: ["**/node_modules/**", "**/.git/**"],
    },
  },
});
