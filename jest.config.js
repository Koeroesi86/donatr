const shared = {
  // strips the types only, `npm run typecheck` checks them
  transform: {
    "^.+\\.(t|j)sx?$": ["@swc/jest", {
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
    "^chokidar$": "<rootDir>/src/test/mocks/chokidar.ts",
    "^uuid$": "<rootDir>/src/test/mocks/uuid.ts"
  },
};

module.exports = {
  collectCoverageFrom: [
    "src/**/*.{js,jsx,ts,tsx}",
    "!src/**/*.d.ts",
    "!src/**/*.test.{ts,tsx}",
    "!src/test/**"
  ],
  coverageDirectory: "<rootDir>/.cache/coverage",
  projects: [
    {
      ...shared,
      displayName: "unit",
      testMatch: [
        "<rootDir>/src/**/*.(spec|test).{ts,tsx,js,jsx}"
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
