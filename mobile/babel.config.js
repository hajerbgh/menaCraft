module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: ['react-native-reanimated/plugin'],
    overrides: [
      {
        test: /node_modules\/@expo\/metro-runtime/,
        presets: [['babel-preset-expo', { flow: false, typescript: true }]],
      },
    ],
  };
};