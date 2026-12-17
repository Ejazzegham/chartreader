// react-native-web plus the one native hook that react-native-svg looks for (it is not used in the browser).
export * from 'react-native-web/dist/index.js';
export const TurboModuleRegistry = { get: () => null, getEnforcing: () => ({}) };
