import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

// Uma entrada por view: cada .html de resources/ vira uma página em public/ (o Nginx serve /users → users.html)
const pages = ['index', '404', 'login', 'users', 'profile', 'picture', 'books', 'clubs', 'membership', 'search', 'chat']

export default defineConfig({
    root: 'resources',
    plugins: [react()],
    // Modo HMR (container nodevitehmr, profile "dev"): repassa /api e /socket.io como o Nginx faz
    server: {
        proxy: {
            '/api': {
                target: process.env.VITE_PROXY_API ?? 'http://localhost:3000',
                rewrite: (path) => path.replace(/^\/api/, '')
            },
            '/socket.io': {
                target: process.env.VITE_PROXY_WS ?? 'http://localhost:3001',
                ws: true
            }
        }
    },
    build: {
        outDir: '../public',
        emptyOutDir: true,
        rollupOptions: {
            input: Object.fromEntries(pages.map((page) => [page, resolve(import.meta.dirname, 'resources', `${page}.html`)])),
            output: {
                entryFileNames: 'assets/[name].[hash].js',
                chunkFileNames: 'assets/[name].[hash].js',
                assetFileNames: 'assets/[name].[hash][extname]'
            }
        }
    }
})
