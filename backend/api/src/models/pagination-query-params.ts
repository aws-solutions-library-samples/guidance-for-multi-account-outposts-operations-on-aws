/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class PaginationQueryParams {
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  @Min(1)
  maxItems?: number;

  @IsOptional()
  @IsString()
  nextToken?: string;
}
