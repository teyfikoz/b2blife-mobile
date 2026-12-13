const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Disable React Native DevTools auto-open in dev builds
config.server = {
  ...config.server,
  experimentalImportBundleSupport: false,
};

module.exports = config;
