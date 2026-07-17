module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // DEBUG: plugin de reanimated comentado para aislar crash NativeWorklets
    // plugins: ['react-native-reanimated/plugin'],
  };
};
