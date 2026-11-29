import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    server: {
        port: 3000, // Keeps your dev server on http://localhost:3000 },
        base: '/eco-bites/',
    }
});