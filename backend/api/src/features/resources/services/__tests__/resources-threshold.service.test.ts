/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { MetricAlarm } from '@aws-sdk/client-cloudwatch';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import assert from 'assert';

import type { AccountResourceThresholdDto } from '../../models/account-resource-threshold.dto';
import { ResourcesThresholdService } from '../resources-threshold.service';

const testConfig: Record<string, unknown> = {
  outpostId: 'op-00000000000000000',
  tenants: ['3333333333'],
  instanceTypes: ['m5.2xlarge', 'm5.xlarge'],
  volumeTypes: ['gp3'],
  namespace: 'test-ldn-multi-tenancy-outposts',
};

describe('ResourcesThresholdService', () => {
  let sut: ResourcesThresholdService;

  beforeEach(async () => {
    const configService = {
      getOrThrow: jest.fn((key: string) => testConfig[key]),
    };

    const alarmHelper = {
      describeAlarm: jest.fn(
        async (alarmNameParts: { account: string; metricNS: string; metricName: string; resourcesType: string }) => {
          const softAlarm: MetricAlarm = { AlarmName: 'softalarm', Threshold: 5 };
          const hardAlarm: MetricAlarm = { AlarmName: 'hardalarm', Threshold: 10 };
          return { softAlarm, hardAlarm };
        },
      ),

      updateAlarmThresholds: jest.fn(
        async ({
          alarmNameParts,
          soft,
          hard,
        }: {
          alarmNameParts: { metricNS: string; metricName: string };
          soft: number;
          hard: number;
        }) => {
          assert(alarmNameParts.metricNS === 'AWS/S3Outposts');
          assert(alarmNameParts.metricName === 'AccountUsedBytes');
          assert(soft === 10);
          assert(hard === 20);
        },
      ),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        ResourcesThresholdService,
        { provide: 'ALARM_HELPER', useValue: alarmHelper },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    sut = moduleRef.get(ResourcesThresholdService);
  });

  describe('getAccountResourceThresholds', () => {
    it('should return an array of resource thresholds', async () => {
      const result = [
        {
          id: '3333333333',
          resourceThresholds: [
            { threshold: { soft: 5, hard: 10 }, resourceCategory: 'EC2' as const, resourceType: 'm5.2xlarge' },
            { threshold: { soft: 5, hard: 10 }, resourceCategory: 'EC2' as const, resourceType: 'm5.xlarge' },
            {
              threshold: { soft: 5, hard: 10 },
              resourceCategory: 'S3' as const,
              resourceType: 'S3',
            },
          ],
        },
        {
          id: 'Outpost',
          resourceThresholds: [
            { threshold: { soft: 5, hard: 10 }, resourceCategory: 'EC2' as const, resourceType: 'm5.2xlarge' },
            { threshold: { soft: 5, hard: 10 }, resourceCategory: 'EC2' as const, resourceType: 'm5.xlarge' },
            {
              threshold: { soft: 5, hard: 10 },
              resourceCategory: 'S3' as const,
              resourceType: 'S3',
            },
            { threshold: { soft: 5, hard: 10 }, resourceCategory: 'EBS' as const, resourceType: 'gp3' },
          ],
        },
      ];

      expect(await sut.getResourcesThresholds()).toStrictEqual(result);
    });
  });

  describe('putAccountResourceThresholds', () => {
    it('should update resource thresholds', async () => {
      const thData: AccountResourceThresholdDto = {
        id: 'Outpost',
        resourceThresholds: [{ threshold: { soft: 10, hard: 20 }, resourceCategory: 'S3', resourceType: 'S3' }],
      };
      expect(await sut.putResourcesThresholds(thData)).toBeUndefined();
    });
  });
});
