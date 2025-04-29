/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export const configDbPrefixLoader = () => {
  const dbPrefix = process.env.APP_DB_PREFIX;
  // Do not fail if the "APP_DB_PREFIX" env variable is missing when executing tests
  if (!dbPrefix && process.env.NODE_ENV !== 'test') {
    throw Error('APP_DB_PREFIX is not defined');
  }
  return `${dbPrefix}-`;
};
