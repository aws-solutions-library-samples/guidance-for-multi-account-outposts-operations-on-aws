/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { fc, it } from '@fast-check/jest';
import { describe, expect } from '@jest/globals';
import { Paramtype, ValidationPipe } from '@nestjs/common';
import { IsInt, IsString } from 'class-validator';
import { defaultValidationPipe } from '../default-validation-pipe';

class Metadata {
  @IsInt()
  maxItems?: number;

  @IsString()
  nextToken?: string;
}

describe('defaultValidationPipe', () => {
  it('successfully returns the ValidationPipe object', () =>
    expect(defaultValidationPipe).toBeInstanceOf(ValidationPipe));

  it.prop([
    fc.constantFrom('body', 'query', 'param', 'custom'),
    fc.record({ maxItems: fc.integer(), nextToken: fc.string() }),
  ])('validates correctly', async (type, data) => {
    await expect(
      defaultValidationPipe.transform(data, {
        type: type as Paramtype,
        metatype: Metadata,
      }),
    ).resolves.toEqual(data);
  });
});
