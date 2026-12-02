export const lint = {
  rules: {
    // Reusing a precise name in a nested callback reads better.
    "eslint/no-shadow": "off",
    "eslint/eqeqeq": "error",
    // oxlint-disable-next-line schnau/require-off-reason -- fixture: a rule off without a reason
    "eslint/no-await-in-loop": "off",
    // oxlint-disable-next-line schnau/require-off-reason -- fixture: a reason that trails the rule above
    "oxc/no-map-spread": "off", // A trailing comment belongs to this line.
    // oxlint-disable-next-line schnau/require-off-reason -- fixture: off with options
    "import/extensions": ["off", { ignorePackages: true }],
    // oxlint-disable-next-line schnau/require-off-reason -- fixture: off as 0
    "eslint/no-console": 0,
    /* A block comment says why as well. */
    "unicorn/no-null": "allow",
  },
  overrides: [
    {
      // One reason for the override's rules: the generated client is written by a tool.
      files: ["src/generated/**"],
      rules: { "typescript/no-explicit-any": "off" },
    },
    {
      files: ["scripts/**"],
      // oxlint-disable-next-line schnau/require-off-reason -- fixture: an override without a reason
      rules: { "node/no-process-env": "off" },
    },
  ],
};
