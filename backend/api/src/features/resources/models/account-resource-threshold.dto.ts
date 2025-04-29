/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Type } from 'class-transformer';
import { IsString, ValidateNested } from 'class-validator';

import { ResourceThreshold } from './resource-threshold.dto';

export class AccountResourceThresholdDto {
  @IsString()
  id!: string;

  @Type(() => ResourceThreshold)
  @ValidateNested({ each: true })
  resourceThresholds!: ResourceThreshold[];
}
