/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/* eslint-disable @typescript-eslint/no-var-requires */
import { describe, expect, it, jest } from '@jest/globals';
import { mergeAccountResourceUsedThresholds } from '../accounts';

jest.mock('../../services/resources-threshold.service', () => ({
  getAccountResourceThresholds: () => [
    {
      id: 'Outpost',
      resourceThresholds: [
        { threshold: { soft: 5, hard: 20 }, resourceCategory: 'EC2' as const, resourceType: 'm5.2xlarge' },
        { threshold: { soft: 5, hard: 7 }, resourceCategory: 'EC2' as const, resourceType: 'm5.xlarge' },
        {
          threshold: { soft: 1600000000000, hard: 500000000000 },
          resourceCategory: 'S3' as const,
          resourceType: 'S3',
        },
        { threshold: { soft: 400, hard: 500 }, resourceCategory: 'EBS' as const, resourceType: 'gp3' },
      ],
    },
    {
      id: '3333333333',
      resourceThresholds: [
        { threshold: { soft: 5, hard: 7 }, resourceCategory: 'EC2' as const, resourceType: 'm5.2xlarge' },
        { threshold: { soft: 5, hard: 7 }, resourceCategory: 'EC2' as const, resourceType: 'm5.xlarge' },
        {
          threshold: { soft: 400000000000, hard: 500000000000 },
          resourceCategory: 'S3' as const,
          resourceType: 'S3',
        },
      ],
    },
  ],
}));

jest.mock('../../services/resources-used.service', () => ({
  getAccountResourceUsed: () => [
    {
      id: 'Outpost',
      resourcesUsed: [
        { used: 55, resourceCategory: 'EC2' as const, resourceType: 'm5.xlarge' },
        { used: 77, resourceCategory: 'EC2' as const, resourceType: 'm5.2xlarge' },
        { used: 220, resourceCategory: 'S3' as const, resourceType: 'S3' },
        { used: 150, resourceCategory: 'EBS' as const, resourceType: 'gp3' },
      ],
    },
    {
      id: '3333333333',
      resourcesUsed: [
        { used: 30, resourceCategory: 'EC2' as const, resourceType: 'm5.xlarge' },
        { used: 20, resourceCategory: 'EC2' as const, resourceType: 'm5.2xlarge' },
        { used: 20, resourceCategory: 'S3' as const, resourceType: 'S3' },
      ],
    },
  ],
}));

const AccountResourceUsedService = require('../../services/resources-used.service');
const AccountResourceThresholdService = require('../../services/resources-threshold.service');

describe('Account utils', () => {
  it('merges account records', () => {
    const mockAccountResourceUsed = AccountResourceUsedService.getAccountResourceUsed();

    const mockAccountResourceThresholds = AccountResourceThresholdService.getAccountResourceThresholds();
    const mergeResult = [
      {
        id: 'Outpost',
        resourceThresholdsUsed: [
          { used: 55, resourceCategory: 'EC2', resourceType: 'm5.xlarge', threshold: { soft: 5, hard: 7 } },
          { used: 77, resourceCategory: 'EC2', resourceType: 'm5.2xlarge', threshold: { soft: 5, hard: 20 } },
          {
            used: 220,
            resourceCategory: 'S3',
            resourceType: 'S3',
            threshold: { soft: 1600000000000, hard: 500000000000 },
          },
          { used: 150, resourceCategory: 'EBS', resourceType: 'gp3', threshold: { soft: 400, hard: 500 } },
        ],
      },
      {
        id: '3333333333',
        resourceThresholdsUsed: [
          { used: 30, resourceCategory: 'EC2', resourceType: 'm5.xlarge', threshold: { soft: 5, hard: 7 } },
          { used: 20, resourceCategory: 'EC2', resourceType: 'm5.2xlarge', threshold: { soft: 5, hard: 7 } },
          {
            used: 20,
            resourceCategory: 'S3',
            resourceType: 'S3',
            threshold: { soft: 400000000000, hard: 500000000000 },
          },
        ],
      },
    ];
    expect(mergeAccountResourceUsedThresholds(mockAccountResourceUsed, mockAccountResourceThresholds)).toStrictEqual(
      mergeResult,
    );
  });
});
