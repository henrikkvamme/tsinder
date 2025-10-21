import tsinderConfig from "@tsinder/eslint-config";

export default tsinderConfig({
  react: true,
  ignores: [
    "**/dist/*",
    "**/node_modules/*",
    "**/.temp/*",
    "**/babel.config.js",
  ],
}, {
  rules: {
    // React 17+ doesn't require React in scope
    "react/jsx-uses-react": "off",
    "react/react-in-jsx-scope": "off",

    // Taro uses process.env for build-time constants
    "node/no-process-env": "off",

    // Allow Taro's default file naming conventions
    "unicorn/filename-case": ["error", {
      case: "kebabCase",
      ignore: ["README.md", /\.config\.(ts|js)$/],
    }],
  },
});
