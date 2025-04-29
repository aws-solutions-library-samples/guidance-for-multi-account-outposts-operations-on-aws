/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { describe, expect, it, jest } from '@jest/globals';

import { configEnvLoader } from '../config-env-loader';
import { testConfigClass } from './test-data/testConfig';

// Mock the load-env-config module
jest.mock('../load-env-config', () => {
  return {
    loadEnvConfig: jest.fn(() => 'testConfig'),
  };
});
const loadConfig = require('../load-env-config');

describe(`config-env-loader`, () => {
  it(`successfully returns the environment config object`, () => {
    const testLoadConfigFunction = configEnvLoader(testConfigClass);
    expect(typeof testLoadConfigFunction).toEqual('function');

    const config = testLoadConfigFunction();
    expect(loadConfig.loadEnvConfig).toHaveBeenCalled();
    expect(config).toBe('testConfig');
  });
});
