/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { AccountResourceThresholdsUsed } from '@amzn/ee-types';
import { Body, Controller, Get, Put } from '@nestjs/common';
import { EventsService } from '../services/events.service';

import { Action } from '../../auth/action.decorator';
import { Resource } from '../../auth/resource.decorator';
import { ResourcesActions, ResourcesResource } from '../auth/resources.authz';
import { AccountResourceThresholdDto } from '../models/account-resource-threshold.dto';
import { ResourcesThresholdService } from '../services/resources-threshold.service';
import { ResourcesUsedService } from '../services/resources-used.service';
import { mergeAccountResourceUsedThresholds } from '../utils/accounts';

@Resource(ResourcesResource.Thresholds)
@Controller('/resources/thresholds')
export class ResourcesThresholdsController {
  constructor(
    private readonly resourcesThresholdService: ResourcesThresholdService,
    private readonly resourcesUsedService: ResourcesUsedService,
    private readonly eventsService: EventsService,
  ) {}

  @Put()
  @Action(ResourcesActions.Update)
  async putAccount(@Body() body: AccountResourceThresholdDto): Promise<AccountResourceThresholdDto> {
    await this.resourcesThresholdService.putResourcesThresholds(body);
    await this.eventsService.pushInterventionEventForAccount(body.id);
    return body;
  }

  @Get()
  @Action(ResourcesActions.List)
  async getAccounts(): Promise<AccountResourceThresholdsUsed[]> {
    const accountResourceThresholds = await this.resourcesThresholdService.getResourcesThresholds();
    const accountResourceUsed = await this.resourcesUsedService.getResourcesUsed();
    return mergeAccountResourceUsedThresholds(accountResourceUsed, accountResourceThresholds);
  }
}
