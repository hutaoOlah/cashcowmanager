import { defineConfig, type ConfigEnv, type UserConfig } from 'vite'
import viteReact from '@vitejs/plugin-react'
import { imagetools } from 'vite-imagetools'
import viteCompression from 'vite-plugin-compression'
import { visualizer } from 'rollup-plugin-visualizer'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

import { TanStackRouterVite } from '@tanstack/router-plugin/vite'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execSync } from 'node:child_process'
import fs from 'node:fs'

// https://vitejs.dev/config/
const __dirname = dirname(fileURLToPath(import.meta.url))

const imagePresets: Record<string, string> = {
  hero: 'w=640;960;1280;1600;1920&format=avif;webp;png&as=srcset',
  banner: 'w=480;960;1440&format=avif;webp;png&as=srcset',
  card: 'w=320;640&format=webp;png&as=srcset',
  mobile: 'w=360;720;768&format=webp;png&as=srcset',
  web: 'w=1024;1160;1240;1320;1440;1560;1680;1800;1920&format=avif;webp;png&as=srcset',
}

function readGitBranch(): string | undefined {
  try {
    return execSync('git rev-parse --abbrev-ref HEAD', {
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim()
  } catch {
    return undefined
  }
}

function normalizeEnvBranch(branchRaw: string | undefined): 'main' | 'test' | 'dev' {
  const b = (branchRaw || '').trim().toLowerCase()
  if (b === 'main' || b === 'master') return 'main'
  if (b === 'test' || b.includes('test')) return 'test'
  if (b === 'dev' || b.includes('dev')) return 'dev'
  return 'main'
}

function resolveAddressesAlias(__dirnamePath: string): { envBranch: 'main' | 'test' | 'dev'; aliasPath: string } {
  const branchRaw = process.env.VITE_BRANCH || process.env.GIT_BRANCH || readGitBranch()
  const envBranch = normalizeEnvBranch(branchRaw)
  const preferred = resolve(__dirnamePath, `./src/walletContract/addresses.${envBranch}.ts`)
  const fallback = resolve(__dirnamePath, './src/walletContract/addresses.ts')
  return { envBranch, aliasPath: fs.existsSync(preferred) ? preferred : fallback }
}

export default defineConfig((_env: ConfigEnv): UserConfig => {
  const { envBranch, aliasPath } = resolveAddressesAlias(__dirname)
  const analyze = process.env.ANALYZE === 'true'

  return {
    plugins: [
      nodePolyfills({
        include: ['buffer'],
        globals: {
          Buffer: true,
          global: true,
        },
      }),
      TanStackRouterVite({ autoCodeSplitting: true }),
      viteReact(),
      imagetools({
        // 只处理位图资源，避免 svg import 变成源码字符串导致 <img src> 不显示
        include: ['**/*.{png,jpg,jpeg,webp,avif,gif}'],
        defaultDirectives: (url) => {
          for (const [preset, directives] of Object.entries(imagePresets)) {
            if (url.searchParams.has(preset)) {
              return new URLSearchParams(directives)
            }
          }
          return new URLSearchParams()
        },
      }),
      viteCompression({
        verbose: true,
        disable: false,
        threshold: 10240,
        algorithm: 'gzip',
        ext: '.gz',
      }),
      analyze &&
        visualizer({
          filename: 'dist/stats.html',
          open: true,
          gzipSize: true,
          brotliSize: true,
          template: 'treemap',
        }),
    ],
    resolve: {
      alias: {
        '@': resolve(__dirname, './src'),
        '@thridPart': resolve(__dirname, './thridPart'),
        // 根据 git 分支(main/test/dev)自动指向不同的地址配置文件
        '@addresses': aliasPath,
        // @onekeyfe/hd-core 与 @metamask/utils 依赖 lodash 但未声明，需显式解析避免打包后出现裸 import
        lodash: resolve(__dirname, 'node_modules/lodash/lodash.js'),
        buffer: resolve(__dirname, 'node_modules/buffer/index.js'),
      },
      dedupe: ['react', 'react-dom', 'lodash', 'buffer'],
    },
    define: {
      __ADDRESSES_ENV_BRANCH__: JSON.stringify(envBranch),
    },
    server: {
      host: '0.0.0.0',
    },
    build: {
      chunkSizeWarningLimit: 1000,
      target: 'es2020',
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true,
        },
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'lodash',
        'buffer',
        '@reown/appkit',
        'wagmi',
        'viem',
        '@onekeyfe/hd-common-connect-sdk',
        '@onekeyfe/hd-core',
        '@onekeyfe/hd-shared',
      ],
    },
  }
})