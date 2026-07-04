import { fileURLToPath, URL } from "node:url";
import path from "node:path";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";
import ui from "@nuxt/ui/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    ui({
      prefix: "Nuxt",
      components: {
        dirs: [
          path.resolve("src/app/components"),
          path.resolve("src/app/layouts")
        ]
      }
    }),
    tailwindcss()
  ],
  base: "/",
  root: path.resolve("src/app"),
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("src", import.meta.url)),
      "#src": fileURLToPath(new URL("src", import.meta.url))
    }
  },
  publicDir: fileURLToPath(new URL("public", import.meta.url)),
  build: {
    manifest: true,
    outDir: path.resolve("build/client"),
    rollupOptions: {
      input: {
        main: "./src/app/index.html"
      }
    }
  },
  optimizeDeps: {
    force: true
  }
});
