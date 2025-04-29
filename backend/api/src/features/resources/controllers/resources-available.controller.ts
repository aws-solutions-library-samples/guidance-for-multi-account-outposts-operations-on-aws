/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { OutpostResourcesAvailableOutput } from '@amzn/ee-types';
import { Controller, Get } from '@nestjs/common';

import { Action } from '../../auth/action.decorator';
import { Resource } from '../../auth/resource.decorator';
import { ResourcesActions, ResourcesResource } from '../auth/resources.authz';
import { ResourcesAvailableService } from '../services/resources-available.service';

@Resource(ResourcesResource.Available)
@Controller('/resources/available')
export class ResourcesAvailableController {
  constructor(private readonly resourcesAvailableService: ResourcesAvailableService) {}

  @Get()
  @Action(ResourcesActions.List)
  getCapacityReservations(): Promise<OutpostResourcesAvailableOutput> {
    return this.resourcesAvailableService.getResourcesAvailable();
  }
}
