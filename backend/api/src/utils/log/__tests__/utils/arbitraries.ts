/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { fc } from '@fast-check/jest';

const isInteger = (a: string) => !Number.isNaN(Number.parseInt(a, 10));

export const optionalString = fc.oneof(fc.string(), fc.constant(undefined));

export const nonIntegerString = fc.string().filter((a) => !isInteger(a));

export const sensitiveFields = (regularFieldKey: string) =>
  fc.record({
    'x-amz-security-token': fc.string(),
    user: fc.string(),
    accessKey: fc.string(),
    password: fc.string(),
    [regularFieldKey]: fc.string(),
  });
