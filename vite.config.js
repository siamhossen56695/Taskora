import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Honor PORT when something else already holds 5173, so a second instance
    // can run alongside the first instead of failing to bind.
    port: Number(process.env.PORT) || 5173,
    open: false,
  },
})
