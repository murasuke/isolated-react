import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from "@tailwindcss/vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  base: "/react/",
  define: { // React 実行時エラー回避のため
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
  build: {
    outDir: "../public/react",
    emptyOutDir: true,
    lib: {
      entry: "src/build.tsx",
      formats: ["es"],
      fileName: () => "assets/index.js",
    },
    rollupOptions: {
      output: {
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
})
