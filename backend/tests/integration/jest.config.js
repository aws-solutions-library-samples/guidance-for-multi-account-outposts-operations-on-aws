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
  globalSetup: '<rootDir>/lib/framework/global-setup.ts',
  globalTeardown: '<rootDir>/lib/framework/global-teardown.ts',
  setupFilesAfterEnv: ['<rootDir>/setup-tests.ts'],
  preset: 'ts-jest',
};
