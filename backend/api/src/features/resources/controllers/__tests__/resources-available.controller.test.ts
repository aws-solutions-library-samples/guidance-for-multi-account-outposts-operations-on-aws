/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { OutpostResourcesAvailableOutput } from '@amzn/ee-types';
import { describe, expect, it } from '@jest/globals';

import { ResourcesAvailableService } from '../../services/resources-available.service';
import { ResourcesAvailableController } from '../resources-available.controller';

describe('ResourcesAvailableController', () => {
  it('calls the getOutpostResourcesAvailable from its function', async () => {
    const resourceRecord = { S3: 1000 };
    const sut = new ResourcesAvailableController({
      getResourcesAvailable: (): Promise<OutpostResourcesAvailableOutput> => Promise.resolve(resourceRecord),
    } as ResourcesAvailableService);
    await expect(sut.getCapacityReservations()).resolves.toMatchObject(resourceRecord);
  });
});
