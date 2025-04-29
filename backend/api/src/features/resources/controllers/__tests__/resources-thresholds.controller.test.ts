/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Test } from '@nestjs/testing';

import { AccountResourceThresholdDto } from '../../models/account-resource-threshold.dto';
import { EventsService } from '../../services/events.service';
import { ResourcesThresholdService } from '../../services/resources-threshold.service';
import { ResourcesUsedService } from '../../services/resources-used.service';
import { ResourcesThresholdsController } from '../resources-thresholds.controller';

describe('ResourcesThresholdsController', () => {
  let sut: ResourcesThresholdsController;
  let resourceThService: ResourcesThresholdService;
  let resourceUsedService: ResourcesUsedService;
  let eventsService: EventsService;

  beforeEach(async () => {
    resourceThService = {
      putResourcesThresholds: jest.fn(),
      getResourcesThresholds: jest.fn(),
    } as any;
    resourceUsedService = {
      getResourcesUsed: jest.fn(),
    } as any;
    eventsService = {
      pushInterventionEventForAccount: jest.fn(),
    } as any;

    const moduleRef = await Test.createTestingModule({
      controllers: [ResourcesThresholdsController],
      providers: [
        { provide: ResourcesThresholdService, useValue: resourceThService },
        { provide: ResourcesUsedService, useValue: resourceUsedService },
        { provide: EventsService, useValue: eventsService },
      ],
    }).compile();

    sut = moduleRef.get(ResourcesThresholdsController);
  });

  describe('putAccounts', () => {
    it('should update an account', async () => {
      jest.spyOn(resourceThService, 'putResourcesThresholds').mockResolvedValue();
      jest.spyOn(eventsService, 'pushInterventionEventForAccount').mockResolvedValue();

      const thData: AccountResourceThresholdDto = {
        id: 'Outpost',
        resourceThresholds: [{ threshold: { soft: 10, hard: 20 }, resourceCategory: 'S3', resourceType: 'S3' }],
      };

      expect(await sut.putAccount(thData)).toStrictEqual(thData);
      expect(resourceThService.putResourcesThresholds).toHaveBeenCalledWith(thData);
      expect(eventsService.pushInterventionEventForAccount).toHaveBeenCalledWith(thData.id);
    });
  });
  describe('getAccounts', () => {
    it('should return an array of accounts', async () => {
      const result = [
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
      jest.spyOn(resourceThService, 'getResourcesThresholds').mockImplementation(async () => [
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
      ]);
      jest.spyOn(resourceUsedService, 'getResourcesUsed').mockImplementation(async () => [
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
      ]);

      expect(await sut.getAccounts()).toStrictEqual(result);
    });
  });
});
