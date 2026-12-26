import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  // Relative paths work on GitHub Pages under any repository name.
  base: "./",
  build: {
    // GitHub Pages publishes the docs folder of main, so the build is committed.
    outDir: "docs",
    // Fixed file names overwrite the previous build, so nothing else kept in
    // docs is ever deleted.
    emptyOutDir: false,
    rolldownOptions: {
      output: {
        entryFileNames: "assets/[name].js",
        chunkFileNames: "assets/[name].js",
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
})
