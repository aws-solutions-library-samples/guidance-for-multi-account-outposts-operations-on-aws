/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { ResourcesAvailableController } from '../controllers/resources-available.controller';
import { ResourcesThresholdsController } from '../controllers/resources-thresholds.controller';
import { EventsService } from '../services/events.service';
import { ResourcesAvailableService } from '../services/resources-available.service';
import { ResourcesThresholdService } from '../services/resources-threshold.service';
import { ResourcesUsedService } from '../services/resources-used.service';

@Module({
  imports: [ConfigModule],
  controllers: [ResourcesThresholdsController, ResourcesAvailableController],
  providers: [ResourcesThresholdService, ResourcesUsedService, ResourcesAvailableService, EventsService],
})
export class ResourcesModule {}
