import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// BASE_PATH dipakai saat deploy ke sub-folder, misalnya GitHub Pages:
//   BASE_PATH=/nama-repo/ npm run build
// Tanpa variabel itu, situs dibangun untuk root domain ('/'), cocok untuk Vercel & Netlify.
// Three.js + R3F dipecah ke chunk sendiri dan baru diunduh saat scene 3D dipasang.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
  },
})
