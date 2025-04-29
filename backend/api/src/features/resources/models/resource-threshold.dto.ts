/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { ResourceCategory } from '@amzn/ee-types';
import { Type } from 'class-transformer';
import { IsString, ValidateNested } from 'class-validator';

import { Threshold } from './threshold.dto';

export class ResourceThreshold {
  @IsString()
  resourceCategory!: ResourceCategory;

  @IsString()
  resourceType!: string;

  @Type(() => Threshold)
  @ValidateNested()
  threshold!: Threshold;
}
