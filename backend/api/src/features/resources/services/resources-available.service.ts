/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { OutpostResourcesAvailableOutput } from '@amzn/ee-types';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ApiConfig } from '../../../config/api-config';
import { getOutpostResourcesAvailable } from './resources-available/get-outpost-resources-available';

@Injectable()
export class ResourcesAvailableService {
  constructor(private readonly configService: ConfigService<ApiConfig>) {}

  getResourcesAvailable(): Promise<OutpostResourcesAvailableOutput> {
    return getOutpostResourcesAvailable(
      [this.configService.getOrThrow('outpostId')],
      this.configService.getOrThrow('tenants'),
      this.configService.getOrThrow('volumeTypes'),
      this.configService.getOrThrow('instanceTypes'),
    );
  }
}
