import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' keeps the built bundle portable: it works when deployed at a
// domain root, a subpath, or GitHub Pages without any config change.
export default defineConfig({
  plugins: [react()],
  base: './',
})
