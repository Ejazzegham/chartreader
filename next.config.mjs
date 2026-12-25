import webpack from 'webpack';
import { fileURLToPath } from 'node:url';

// PoiReader = the same React Native code, drawn in the browser by react-native-web, inside a Next.js site.
const NATIVE_ONLY = ['expo-notifications', 'expo-local-authentication', 'expo-image-manipulator', 'expo-audio', 'expo-updates', '@react-native-google-signin/google-signin', 'react-native-webview'];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,                // the app starts timers and sockets; strict mode would start them twice in development
  trailingSlash: false,
  transpilePackages: ['react-native', 'react-native-web', 'react-native-svg', 'react-native-safe-area-context', 'expo', 'expo-asset', 'expo-constants', 'expo-crypto', 'expo-font', 'expo-keep-awake', 'expo-modules-core', 'expo-image-picker', 'expo-secure-store', 'expo-splash-screen', 'expo-status-bar', '@expo/vector-icons', '@react-native-async-storage/async-storage'],
  typescript: { ignoreBuildErrors: true }, // the app is checked with `npx tsc --noEmit` (npm run typecheck); the website build should not stop for a type warning
  async redirects() { return [{ source: '/tradingview', destination: '/markets', permanent: true }]; },
  async rewrites() {
    return [ // clean addresses for the plain HTML pages in /public
      { source: '/mailer', destination: 'https://genuine-pika-2ac700.netlify.app/.netlify/functions/auth-mail' }, // account emails (same address netlify.toml used)
      { source: '/privacy', destination: '/privacy.html' },
      { source: '/terms', destination: '/terms.html' },
      { source: '/disclaimer', destination: '/disclaimer.html' },
      { source: '/delete-account', destination: '/delete-account.html' },
    ];
  },
  webpack(config, { webpack: wp }) {
    // 1. react-native -> react-native-web, and the .web.tsx files win over the phone files (like Metro did)
    config.resolve.alias = { ...config.resolve.alias, 'react-native$': fileURLToPath(new URL('./shims/react-native-web.js', import.meta.url)), expo$: fileURLToPath(new URL('./shims/expo.js', import.meta.url)) };
    for (const m of NATIVE_ONLY) config.resolve.alias[m] = fileURLToPath(new URL('./shims/empty.js', import.meta.url));
    config.resolve.alias['expo-splash-screen'] = fileURLToPath(new URL('./shims/expo-splash-screen.js', import.meta.url));
    // expo-font's server-only helper needs node:async_hooks; the app never runs on the server, so use its plain (no-op) version
    config.resolve.extensions = ['.web.tsx', '.web.ts', '.web.js', '.web.jsx', ...config.resolve.extensions];

    // 2. images and sounds that the app loads with require('../assets/x.png') become plain URLs
    for (const rule of config.module.rules) {
      if (rule.test && rule.test.test && rule.test.test('.png')) rule.exclude = /[\\/](assets|src)[\\/]/;
    }
    config.module.rules.push({ test: /\.(png|jpe?g|gif|webp|wav|mp3|ttf|otf)$/i, include: [/[\\/]assets[\\/]/, /[\\/]src[\\/]/, /@expo[\\/]vector-icons/], type: 'asset/resource', generator: { filename: 'static/media/[name].[hash][ext]' } });

    // 3. what Metro / Babel used to fill in
    const env = { __DEV__: JSON.stringify(process.env.NODE_ENV !== 'production'), 'process.env.EXPO_OS': JSON.stringify('web') };
    for (const [k, v] of Object.entries(process.env)) if (k.startsWith('EXPO_PUBLIC_')) env['process.env.' + k] = JSON.stringify(v);
    config.plugins.push(new wp.DefinePlugin(env));
    const plainServerContext = fileURLToPath(new URL('./node_modules/expo-font/build/serverContext.js', import.meta.url));
    config.plugins.push(new wp.NormalModuleReplacementPlugin(/^\.\/serverContext(\.web)?(\.js)?$/, (r) => { if (/expo-font/.test(r.context || '')) r.request = plainServerContext; }));
    return config;
  },
};
export default nextConfig;
