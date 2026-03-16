import { defineConfig } from "vite";
import { resolve }      from "path";

export default defineConfig({
  // publicDir false — kita tidak pakai Vite's public dir feature
  // karena outDir sudah di dalam public/
  publicDir: false,

  build: {
    outDir:      "public/js",
    emptyOutDir: false,
    rollupOptions: {
      input: {
        main:  resolve(__dirname, "src/js/main.js"),
        home:  resolve(__dirname, "src/js/pages/home.js"),
        about: resolve(__dirname, "src/js/pages/about.js"),
        blog:  resolve(__dirname, "src/js/pages/blog.js"),
      },
      output: {
        entryFileNames: "[name].bundle.js",
        chunkFileNames: "chunks/[name]-[hash].js",
        // Jangan extract CSS ke file terpisah — CSS Splide via CDN
        assetFileNames: "assets/[name]-[hash][extname]",
        manualChunks: {
          "vendor-gsap":   ["gsap"],
          "vendor-three":  ["three"],
          "vendor-splide": ["@splidejs/splide"],
        },
      },
    },
    sourcemap: true,
    minify:    false,
  },
  resolve: {
    alias: { "@": resolve(__dirname, "src/js") },
  },
});
