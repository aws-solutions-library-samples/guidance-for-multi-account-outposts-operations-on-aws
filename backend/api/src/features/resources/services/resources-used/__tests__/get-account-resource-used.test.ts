/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { describe, expect, it } from '@jest/globals';

import { getAccountResourceUsed } from '../get-account-resource-used';

describe('getOutpostResourcesAvailable', () => {
  /**
   * Outpost ID value 'no_s3' is used by the mocked CloudWatch client
   * to prevent OutpostTotalBytes being returned
   * @see backend/api/__mocks__/@aws-sdk/client-cloudwatch.ts */
  it('returns correct resources available when no S3 exists', () =>
    expect(
      getAccountResourceUsed(['no_s3'], ['3333333333'], ['gp2', 'gp3'], ['m5.4xlarge', 'm5.xlarge']),
    ).resolves.toMatchObject([
      {
        id: 'Outpost',
        resourcesUsed: [
          { resourceCategory: 'EC2', resourceType: 'm5.4xlarge', used: 3 },
          { resourceCategory: 'EC2', resourceType: 'm5.xlarge', used: 3 },
          { resourceCategory: 'S3', resourceType: 'S3', used: Number.NaN },
          { resourceCategory: 'EBS', resourceType: 'gp2', used: 3 },
          { resourceCategory: 'EBS', resourceType: 'gp3', used: 3 },
        ],
      },
      {
        id: '3333333333',
        resourcesUsed: [
          { resourceCategory: 'EC2', resourceType: 'm5.4xlarge', used: 3 },
          { resourceCategory: 'EC2', resourceType: 'm5.xlarge', used: 3 },
          { resourceCategory: 'S3', resourceType: 'S3', used: 3 },
        ],
      },
    ]));

  it('returns correct resources available when no data exists and ignores empty account ids', () =>
    expect(
      getAccountResourceUsed(['no_values'], ['3333333333', ''], ['gp2', 'gp3'], ['m5.4xlarge', 'm5.xlarge']),
    ).resolves.toMatchObject([
      {
        id: 'Outpost',
        resourcesUsed: [{ resourceCategory: 'S3', resourceType: 'S3', used: Number.NaN }],
      },
      {
        id: '3333333333',
        resourcesUsed: [],
      },
    ]));
});
