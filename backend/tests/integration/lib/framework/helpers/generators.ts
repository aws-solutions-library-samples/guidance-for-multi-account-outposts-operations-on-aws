/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Chance } from 'chance';

import { generatePassword } from './generate-password';

/**
 * In many scenarios during the tests, we need to generate different values. These generators make this
 * process easier. When possible 'runId' is added to the values returned. 'runId' is unique for each run
 * of the integration tests, this means that all resources that are created, by the same run, will be
 * identified via the runId.
 */
const chance = new Chance();
const runId = Date.now();
const string = ({ prefix = 'test', suffix = '', length = 6 } = {}) =>
  `${prefix}-${runId}-${chance.string({ alpha: true, casing: 'lower', length })}${suffix}`;

export const generators = {
  runId,
  string,
  username: ({ tagPrefix = 'test' } = {}) =>
    string({ prefix: `success+${tagPrefix}`, suffix: '@simulator.amazonses.com' }),
  password: () => generatePassword(),
  firstName: () => `TestUser${chance.first({ nationality: 'en' })}`,
  lastName: () => `TestUser${chance.last({ nationality: 'en' })}`,
  description: () => `Resource automatically created by integration test - ${runId}`,
  accountId: () => chance.string({ length: 12, pool: '123456789012' }), // aws account ids are always 12 digits
  vpcId: () => `vpc-${chance.string({ length: 17, pool: '1234567890abcdef' })}`,
  subnetId: () => `subnet-${chance.string({ length: 17, pool: '1234567890abcdef' })}`,
  kmsKeyArn: () => `arn:aws:kms:${chance.string()}`, // doesn't actually conform to ARN spec, passes DI schema validation tho
  integer: (thresholds = {}) => chance.integer({ min: 0, max: 50000, ...thresholds }),
};
