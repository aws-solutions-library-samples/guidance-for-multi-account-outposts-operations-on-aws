/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { describe, expect, it } from '@jest/globals';

import { getOutpostResourcesAvailable } from '../get-outpost-resources-available';

describe('getOutpostResourcesAvailable', () => {
  /**
   * Outpost ID value 'no_s3' is used by the mocked CloudWatch client
   * to prevent OutpostTotalBytes being returned
   * @see backend/api/__mocks__/@aws-sdk/client-cloudwatch.ts */
  it('returns correct resources available when no S3 exists', () =>
    expect(
      getOutpostResourcesAvailable(['no_s3'], ['3333333333'], ['gp2', 'gp3'], ['m5.4xlarge', 'm5.xlarge']),
    ).resolves.toMatchObject({
      'm5.4xlarge': 6,
      'm5.xlarge': 6,
      S3: 0,
      gp2: 6,
      gp3: 6,
    }));
});
