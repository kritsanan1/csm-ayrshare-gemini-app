
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Enable tree shaking
config.transformer = {
  ...config.transformer,
  minifierConfig: {
    mangle: {
      keep_fnames: true,
    },
    output: {
      ascii_only: true,
      quote_keys: false,
      wrap_iife: true,
    },
    sourceMap: {
      includeSources: false,
    },
    toplevel: false,
    warnings: false,
  },
};

// Enable asset optimizations
config.resolver = {
  ...config.resolver,
  assetExts: [...config.resolver.assetExts, 'bin'],
};

// Enable bundle splitting for web
if (process.env.EXPO_PUBLIC_PLATFORM === 'web') {
  config.transformer.enableBabelRCLookup = false;
  config.transformer.enableBabelRuntime = false;
}

module.exports = config;
