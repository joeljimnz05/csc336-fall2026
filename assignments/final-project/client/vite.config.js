import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  build: {
    // Where to put the built files: up one folder, then into server/public
    outDir: "../server/public",
    // Delete the old build before writing the new one
    emptyOutDir: true,
  },
})