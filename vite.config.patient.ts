import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import { defineConfig, loadEnv, Plugin } from 'vite';

/**
 * Custom plugin to emit patient.html as index.html in the standalone patient distribution folder
 */
function standalonePatientHtmlPlugin(): Plugin {
  return {
    name: 'standalone-patient-html',
    closeBundle() {
      const outDir = path.resolve(__dirname, 'dist-patient');
      const patientFile = path.resolve(outDir, 'patient.html');
      const indexFile = path.resolve(outDir, 'index.html');
      if (fs.existsSync(patientFile) && !fs.existsSync(indexFile)) {
        fs.copyFileSync(patientFile, indexFile);
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  // The standalone patient app has an independent deployment configuration.
  // Do not load the PMS root .env here: VITE_ values from it are bundled into
  // the patient browser build.
  const patientEnvDir = path.resolve(__dirname, 'patient');
  const env = loadEnv(mode, patientEnvDir, '');

  return {
    cacheDir: process.env.ZENITHRX_QA === 'true' ? 'node_modules/.vite-phase8' : 'node_modules/.vite',
    plugins: [react(), tailwindcss(), standalonePatientHtmlPlugin()],
    envDir: patientEnvDir,
    envPrefix: 'VITE_',
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      host: true,
      port: 3001,
      open: '/patient.html',
      proxy: {
        '/api': { target: env.VITE_API_PROXY_TARGET || 'http://localhost:3000', changeOrigin: true },
      },
    },
    build: {
      outDir: 'dist-patient',
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'patient.html'),
        },
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom'],
            'vendor-icons': ['lucide-react'],
          },
        },
      },
    },
  };
});
