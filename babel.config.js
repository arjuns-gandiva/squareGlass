module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      // This plugin is required for WatermelonDB decorators
      ["@babel/plugin-proposal-decorators", { legacy: true }],
    ],
  };
};
