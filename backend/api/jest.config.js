/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
// jest.config.js
module.exports = {
  reporters: [
    'default',
    [
      'jest-junit',
      {
        outputDirectory: '<rootDir>/.test/unit-test',
        outputName: 'report.xml',
      },
    ],
  ],
  // verbose: true,
  notify: false,
  testEnvironment: 'node',
  // testPathIgnorePatterns: ['service.test.js'],
  modulePathIgnorePatterns: ['<rootDir>/dist/', '<rootDir>/.build/'],
  setupFilesAfterEnv: ['<rootDir>/setup-tests.ts'],
  testRegex: '.*\\.spec\\.ts$',
  collectCoverageFrom: [
    './src/**/*.ts',
    '!**/*.test.ts',
    '!**/index.ts',
    '!**/*.config.ts',
    '!**/__fixtures__/**',
    '!/dist/',
    '!/.build/',
  ],
  coverageThreshold: {
    global: {
      lines: 0.5,
    },
  },
  coverageDirectory: '<rootDir>/.test/coverage/',
  preset: 'ts-jest',
};
