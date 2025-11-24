// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
// })
// import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react-swc";
// import { resolve } from "path";

// export default defineConfig({
//   plugins: [react()],
//   build: {
//     rollupOptions: {
//       input: {
//         popup: resolve(__dirname, "popup.html"),
//         // content script is JS-only, no HTML entry
//         // content: resolve(__dirname, "src/content/main.tsx")
//         content: resolve(__dirname, "src/content/main.tsx"),
//         background: resolve(__dirname, "src/background/main.ts")
//       },
//       output: {
//         entryFileNames: chunk => {
//           if (chunk.name === "content") return "content.js";
//           if (chunk.name === "popup") return "popup.js";
//           if (chunk.name === "background") return "background.js";
//           return "[name].js";
//         }
//       }
//     },
//     outDir: "dist",
//   },
//   publicDir: "public",
// });

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { crx } from "@crxjs/vite-plugin";
import manifest from "./public/manifest.json";

export default defineConfig({
  plugins: [
    react(),
    crx({ manifest }),
  ],
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});

