/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { describe, expect, it } from '@jest/globals';
import { configDbPrefixLoader } from '../config-db-prefix-loader';

describe(`config-db-prefix-loader`, () => {
  it(`successfully returns APP_DB_PREFIX`, () => {
    const testDBPrefix = 'test';
    process.env.APP_DB_PREFIX = testDBPrefix;
    expect(configDbPrefixLoader()).toEqual(testDBPrefix.concat('-'));
    delete process.env.APP_DB_PREFIX;
  });

  it(`successfully throws error when APP_DB_PREFIX is not found`, () => {
    let error: any;
    const originalNodeEnvironment = process.env.NODE_ENV;
    process.env.NODE_ENV = 'test-db-loader';
    try {
      configDbPrefixLoader();
    } catch (err) {
      error = err;
    }
    process.env.NODE_ENV = originalNodeEnvironment;
    expect(error).toBeDefined();
    expect(typeof error).toEqual('object');
    expect(error).toBeInstanceOf(Error);
  });
});
