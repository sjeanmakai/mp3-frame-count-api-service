import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest', // Use ts-jest for TypeScript
  testEnvironment: 'node', // Node.js environment
  testMatch: ['**/tests/**/*.test.ts', '**/tests/**/*.spec.ts'],
  moduleFileExtensions: ['ts', 'js', 'json', 'node'],
  transform: {
    '^.+\\.ts$': 'ts-jest', // Transform TypeScript files
  },
  transformIgnorePatterns: ['/node_modules/'], // Ignore node_modules
  verbose: true, // Optional: verbose test output
  collectCoverage: true, // Enable coverage reporting
  collectCoverageFrom: ['src/**/*.ts'],
  coverageDirectory: 'coverage',
  testTimeout: 10000, // 10 seconds globally (5000 is default)
};

export default config;
