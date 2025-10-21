import baseConfig from "@tsinder/vitest-config";
import path from "node:path";
import { mergeConfig } from "vitest/config";

export default mergeConfig(baseConfig, {
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
