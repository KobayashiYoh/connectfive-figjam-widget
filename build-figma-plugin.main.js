// The main bundle has no image loader by default, unlike the UI bundle.
module.exports = (buildOptions) => ({
  ...buildOptions,
  loader: { ...buildOptions.loader, ".jpg": "dataurl" },
});
