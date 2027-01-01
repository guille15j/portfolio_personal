import { defineConfig } from "vite";

export default defineConfig({
  root: ".",
  base: "./",
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rolldownOptions: {
      input: { main: "index.html", proyectos: "proyectos.html", notFound: "404.html" },
    },
  },
});