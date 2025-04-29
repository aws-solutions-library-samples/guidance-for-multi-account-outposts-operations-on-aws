/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { describe, expect, it, jest } from '@jest/globals';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';

import { ResourcesUsedService } from '../resources-used.service';

describe('ResourcesUsedService', () => {
  it('returns correct resources available', async () => {
    const testConfig: Record<string, unknown> = {
      apiConfig: {
        outpostId: 'op-00000000000000000',
        tenants: ['3333333333'],
        instanceTypes: ['m5.4xlarge', 'm5.xlarge'],
        volumeTypes: ['gp2', 'gp3'],
        namespace: 'test-ldn-multi-tenancy-outposts',
      },
    };
    const configService = {
      getOrThrow: jest.fn((key: string) => testConfig[key]),
    };
    const moduleRef = await Test.createTestingModule({
      providers: [ResourcesUsedService, { provide: ConfigService, useValue: configService }],
    }).compile();
    const sut = moduleRef.get(ResourcesUsedService);
    await expect(sut.getResourcesUsed()).resolves.toMatchObject([
      {
        id: 'Outpost',
        resourcesUsed: [
          { resourceCategory: 'EC2', resourceType: 'm5.4xlarge', used: 3 },
          { resourceCategory: 'EC2', resourceType: 'm5.xlarge', used: 3 },
          { resourceCategory: 'S3', resourceType: 'S3', used: 0 },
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
    ]);
  });
});
