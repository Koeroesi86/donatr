const shared = {
  // strips the types only, `npm run typecheck` checks them
  transform: {
    "^.+\\.(m?t|j)sx?$": ["@swc/jest", {
      jsc: {
        parser: { syntax: "typescript", tsx: true },
        transform: { react: { runtime: "classic" } },
        target: "es2022"
      }
    }]
  },
  modulePathIgnorePatterns: [
    "<rootDir>/build/"
  ],
  cacheDirectory: "<rootDir>/.cache/jest",
  moduleNameMapper: {
    "^chokidar$": "<rootDir>/src/test/mocks/chokidar.ts"
  },
};

module.exports = {
  collectCoverageFrom: [
    "src/**/*.{js,jsx,ts,tsx}",
    "!src/**/*.d.ts",
    "!src/**/*.test.{ts,tsx}",
    "!src/test/**",
    "scripts/translations-cli.mts",
    "webpack.config.mts"
  ],
  coverageDirectory: "<rootDir>/.cache/coverage",
  projects: [
    {
      ...shared,
      displayName: "unit",
      testMatch: [
        "<rootDir>/src/**/*.(spec|test).{ts,tsx,js,jsx}",
        "<rootDir>/scripts/*.test.mts",
        "<rootDir>/*.test.mts"
      ],
      setupFilesAfterEnv: [
        "<rootDir>/src/setupTests.ts"
      ],
      testEnvironment: "jsdom",
      testEnvironmentOptions: {
        url: "http://localhost"
      },
    },
    {
      ...shared,
      displayName: "integration",
      testMatch: [
        "<rootDir>/tests/integration/**/*.test.{ts,tsx}"
      ],
      testEnvironment: "node",
    },
  ],
};
