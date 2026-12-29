/** Component tests (jest-expo + React Native Testing Library); logic is tested in packages/. */
module.exports = {
  preset: "jest-expo",
  // A worker takes 1.5 to 2 GB, and by itself jest starts one per core: 16 GB on a machine others use too.
  ...(process.env.CI ? {} : { maxWorkers: "40%" }),
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: {
    "^#/(.*)$": "<rootDir>/src/$1",
    "^(\\.{1,2}/.*)\\.js$": "$1",
    // The icons' React Native build is ES modules (.mjs), which the preset does not transform.
    "^lucide-react-native$": require.resolve("lucide-react-native"),
  },
  // d3 (the charts' scales) ships ES modules as .mjs, which the preset does not transform.
  transform: { "\\.mjs$": "babel-jest" },
  // pnpm keeps packages under node_modules/.pnpm; the native ones ship untranspiled sources.
  transformIgnorePatterns: [
    "node_modules/(?!(?:\\.pnpm/[^/]+/node_modules/)?(?:@babel/parser|(?:jest-)?react-native|@react-native(?:-community)?|expo(?:nent)?|@expo(?:nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@maplibre/.*|@shopify/.*|nativewind|react-native-css-interop|lucide(?:-react-native)?|@bufbuild/.*|@connectrpc/.*|@tokuly/.*|standard-navigation|@scure/base|@oomfware/.*|@formatjs/.*|@rn-primitives/.*|supercluster|kdbush|p-retry|is-network-error|culori|pretty-bytes|marked|github-slugger|css-select|css-what|domutils|domhandler|dom-serializer|domelementtype|entities|boolbase|nth-check|reanimated-color-picker|d3-[a-z-]+|internmap|sonner-native))",
  ],
  testPathIgnorePatterns: ["/node_modules/", "/maestro/"],
};
