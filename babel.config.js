module.exports = function (api) {
  api.cache(true);

  return {
    presets: [
      [
        "babel-preset-expo",
        {
          jsxImportSource: "nativewind",
          reactCompiler: false,
        },
      ],
    ],
    plugins: [
      // Reanimated must always be last
      "react-native-reanimated/plugin",
    ],
  };
};