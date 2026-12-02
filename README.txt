Market Hours liquidity graphic

Unzip this into the root of your poireader-web project. The src/ folder merges with your own:

  src/LiquidityChart.tsx    new   the animated graphic
  src/liquidity.ts          new   curve maths built on forexHours.ts
  src/ForexHoursBody.tsx    replaces your current file (adds one import and the new section)

No new packages are needed (react-native-svg is already in package.json).
Back up your current src/ForexHoursBody.tsx before replacing it.
