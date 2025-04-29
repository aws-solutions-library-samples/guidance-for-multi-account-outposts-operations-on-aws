/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { describe, expect, it, jest } from '@jest/globals';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';

import { ResourcesAvailableService } from '../resources-available.service';

describe('ResourcesAvailableService', () => {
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
      providers: [ResourcesAvailableService, { provide: ConfigService, useValue: configService }],
    }).compile();
    const sut = moduleRef.get(ResourcesAvailableService);
    await expect(sut.getResourcesAvailable()).resolves.toMatchObject({
      'm5.4xlarge': 6,
      'm5.xlarge': 6,
      S3: 3,
      gp2: 6,
      gp3: 6,
    });
  });
});
