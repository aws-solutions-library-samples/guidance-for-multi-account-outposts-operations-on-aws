/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { fc, it } from '@fast-check/jest';
import { describe, expect, jest } from '@jest/globals';
import * as classValidator from 'class-validator';
import { ValidatorOptions } from 'class-validator';
import { validateSyncForbidUnknownValues } from '../validate';

describe('validateSyncForbidUnknownValues', () => {
  const spy = jest.spyOn(classValidator, 'validateSync');
  it.prop([fc.object(), fc.record({ forbidUnknownValues: fc.option(fc.boolean()) })])(
    'calls validateSync with forbidUnknownValues true for any parameters',
    (object, validatorOptions) => {
      validateSyncForbidUnknownValues(object, validatorOptions as ValidatorOptions);
      expect(spy).toHaveBeenCalledWith(object, {
        ...validatorOptions,
        forbidUnknownValues: true,
      });
    },
  );
});
