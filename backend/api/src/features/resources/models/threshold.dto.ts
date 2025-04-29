/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { IsNumber, Min } from 'class-validator';

export class Threshold {
  @IsNumber()
  @Min(0)
  soft!: number;

  @IsNumber()
  @Min(0)
  hard!: number;
}
