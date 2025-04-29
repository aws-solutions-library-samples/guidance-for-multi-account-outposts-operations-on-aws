/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { AccountResourceUsed } from '@amzn/ee-types';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ApiConfig } from '../../../config/api-config';
import { getAccountResourceUsed } from './resources-used/get-account-resource-used';

@Injectable()
export class ResourcesUsedService {
  constructor(private readonly configService: ConfigService<ApiConfig>) {}

  getResourcesUsed(): Promise<AccountResourceUsed[]> {
    return getAccountResourceUsed(
      [this.configService.getOrThrow('outpostId')],
      this.configService.getOrThrow('tenants'),
      this.configService.getOrThrow('volumeTypes'),
      this.configService.getOrThrow('instanceTypes'),
    );
  }
}
