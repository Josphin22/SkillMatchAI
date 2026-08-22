import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    build: {
        // Increase chunk size warning limit to 1000 kB (from default 500 kB)
        chunkSizeWarningLimit: 1000,

        rollupOptions: {
            output: {
                // Manual chunking strategy to split vendor libraries
                manualChunks: {
                    // React core libraries
                    'react-vendor': ['react', 'react-dom', 'react-router-dom'],

                    // UI and animation libraries
                    'ui-vendor': [
                        'framer-motion',
                        'lucide-react',
                        'clsx',
                        'tailwind-merge'
                    ],

                    // Charts library (often large)
                    'charts-vendor': ['recharts'],

                    // Form and validation libraries
                    'form-vendor': ['react-hook-form', 'yup'],

                    // Utilities
                    'utils-vendor': ['axios', 'date-fns', 'zustand']
                },

                // Naming pattern for chunks
                chunkFileNames: 'assets/[name]-[hash].js',
                entryFileNames: 'assets/[name]-[hash].js',
                assetFileNames: 'assets/[name]-[hash].[ext]'
            }
        },

        // Enable CSS code splitting
        cssCodeSplit: true,

        // Source maps for production debugging (optional, can be set to false for smaller builds)
        sourcemap: false,

        // Use esbuild for minification (faster and default for Vite)
        minify: 'esbuild'
    }
})
