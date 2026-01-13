import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8092,
    allowedHosts: [
      "eye2eye.webby.one",
    ],
  },
  define: {
    'import.meta.env.VITE_API_URL': JSON.stringify(mode === 'development' ? 'http://localhost:3020' : 'https://eye2eyebackend.webby.one'),
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
