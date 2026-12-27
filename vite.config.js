import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Vite sozlamalari: React va Tailwind CSS v4 plaginlari
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
