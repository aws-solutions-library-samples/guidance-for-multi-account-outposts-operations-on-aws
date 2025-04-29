/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import * as classTransformer from 'class-transformer';
import { ValidationError } from 'class-validator';

import * as validate from '../validate';
import { testConfigClass } from './test-data/testConfig';

describe(`load-env-config`, () => {
  let loadEnvConfig: <T extends object>(cls: classTransformer.ClassConstructor<T>) => T;

  beforeEach(() => {
    jest.spyOn(validate, 'validateSyncForbidUnknownValues').mockReturnValue([]);
    jest.spyOn(classTransformer, 'plainToClass').mockReturnValue(testConfigClass);
    loadEnvConfig = require('../load-env-config').loadEnvConfig;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it(`successfully returns the parsed config object`, () => {
    const config = loadEnvConfig(testConfigClass);
    expect(typeof config).toEqual('function');
    expect(classTransformer.plainToClass).toHaveBeenCalled();
    expect(validate.validateSyncForbidUnknownValues).toHaveBeenCalled();
  });

  it(`handles class transformation failures`, () => {
    jest.spyOn(classTransformer, 'plainToClass').mockImplementation(() => {
      throw new Error('Class conversion Error');
    });
    expect(() => loadEnvConfig(testConfigClass)).toThrow();
    expect(classTransformer.plainToClass).toHaveBeenCalled();
    expect(validate.validateSyncForbidUnknownValues).not.toHaveBeenCalled();
  });

  describe(`handles validation failures`, () => {
    it('when validate throws', () => {
      jest.spyOn(validate, 'validateSyncForbidUnknownValues').mockImplementation(() => {
        throw new Error('Validation Error');
      });
      expect(() => loadEnvConfig(testConfigClass)).toThrow();
      expect(classTransformer.plainToClass).toHaveBeenCalled();
      expect(validate.validateSyncForbidUnknownValues).toHaveBeenCalled();
    });
    it('when validate returns errors', () => {
      const validationError1 = new ValidationError();
      validationError1.property = 'testProperty';
      validationError1.constraints = {
        constraint1: '123',
      };
      jest
        .spyOn(validate, 'validateSyncForbidUnknownValues')
        .mockReturnValue([validationError1, new ValidationError()]);
      expect(() => loadEnvConfig(testConfigClass)).toThrow();
      expect(classTransformer.plainToClass).toHaveBeenCalled();
      expect(validate.validateSyncForbidUnknownValues).toHaveBeenCalled();
    });
  });
});
