import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, loadEnv, Plugin } from 'vite';
import { createRequire } from 'module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

/**
 * Custom resolver plugin ensuring any bare imports in ../src resolve to patient/node_modules
 */
function resolvePatientDepsPlugin(): Plugin {
  const patientNodeModules = path.resolve(__dirname, 'node_modules');
  return {
    name: 'resolve-patient-deps',
    enforce: 'pre',
    resolveId(source) {
      if (source === 'react/jsx-runtime') {
        return path.resolve(patientNodeModules, 'react/jsx-runtime.js');
      }
      if (source === 'react/jsx-dev-runtime') {
        return path.resolve(patientNodeModules, 'react/jsx-dev-runtime.js');
      }
      if (source === 'qrcode') {
        try {
          return require.resolve('qrcode/lib/browser.js', { paths: [patientNodeModules, path.resolve(__dirname, '../node_modules')] });
        } catch {
          return null;
        }
      }
      if (!source.startsWith('.') && !source.startsWith('/') && !source.startsWith('@/')) {
        try {
          return require.resolve(source, { paths: [patientNodeModules] });
        } catch {
          return null;
        }
      }
      return null;
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, '');

  return {
    envDir: __dirname,
    plugins: [resolvePatientDepsPlugin(), react(), tailwindcss()],
    envPrefix: 'VITE_',
    resolve: {
    alias: {
      '@': path.resolve(__dirname, '../src'),
      'react/jsx-runtime': path.resolve(__dirname, 'node_modules/react/jsx-runtime.js'),
      'react/jsx-dev-runtime': path.resolve(__dirname, 'node_modules/react/jsx-dev-runtime.js'),
      'react': path.resolve(__dirname, 'node_modules/react'),
      'react-dom': path.resolve(__dirname, 'node_modules/react-dom'),
      'lucide-react': path.resolve(__dirname, 'node_modules/lucide-react'),
      '@supabase/supabase-js': path.resolve(__dirname, 'node_modules/@supabase/supabase-js'),
      'motion': path.resolve(__dirname, 'node_modules/motion'),
    },
    dedupe: ['react', 'react-dom'],
    },
    server: {
      host: true,
      port: 3001,
      fs: {
        allow: ['..'],
      },
      proxy: {
        '/api': { target: env.VITE_API_PROXY_TARGET || 'http://localhost:3000', changeOrigin: true },
      },
    },
    build: {
      outDir: 'dist',
      chunkSizeWarningLimit: 600,
      // Enable minification and tree-shaking
      minify: 'esbuild',
      target: 'es2015',
      // Enable CSS code splitting
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          // Named entry chunks for better caching
          chunkFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash][extname]',
          // Explicit vendor splitting — each is its own cached chunk
          manualChunks: {
            'vendor-react': ['react', 'react-dom'],
            'vendor-icons': ['lucide-react'],
            'vendor-motion': ['motion'],
            'vendor-supabase': ['@supabase/supabase-js'],
          },
        },
      },
    },
  };
});
