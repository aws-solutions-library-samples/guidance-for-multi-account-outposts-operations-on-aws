/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { createHash } from 'crypto';

/**
 * Creates a unique 10 character hash to use for CDK toolkit separation
 */
export function cdkQualifier(name: string): string {
  return createHash('md5').update(name).digest('hex').substring(0, 10);
}
