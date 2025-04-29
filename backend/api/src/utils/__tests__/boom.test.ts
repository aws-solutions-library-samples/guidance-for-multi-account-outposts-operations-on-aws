/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { describe, expect, it } from '@jest/globals';

import { Boom } from '../boom';

describe(`boom`, () => {
  describe(`create`, () => {
    it(`successfully create a Boom Object.`, () => {
      const testBoomProps = {
        message: 'test message',
        error: undefined,
        safe: false,
        payload: 'test',
      };
      expect(Boom.create(testBoomProps)).toBeInstanceOf(Boom);
    });
  });

  describe(`msg`, () => {
    it(`the error from message is successfully created`, () => {
      const testErrorMessage = 'test error';
      const boomTestObject = Boom.msg(testErrorMessage);
      expect(boomTestObject).toBeInstanceOf(Boom);
      expect(boomTestObject.message).toEqual(testErrorMessage);
    });
  });

  describe(`safeMsg`, () => {
    it(`the safe error from message is successfully created`, () => {
      const testErrorMessage = 'test safe error';
      const boomTestObject = Boom.safeMsg(testErrorMessage);
      expect(boomTestObject).toBeInstanceOf(Boom);
      expect(boomTestObject.message).toEqual(testErrorMessage);
      expect(boomTestObject.safe).toEqual(true);
    });
  });

  describe(`isBoom`, () => {
    it(`successfully returns if the exception is boom`, () => {
      const testError: any = new Error();
      expect(Boom.isBoom(testError)).toEqual(false);
      testError.boom = true;
      expect(Boom.isBoom(testError)).toEqual(true);
    });
  });

  describe(`withPayload`, () => {
    it(`successfully returns boom object with payload`, () => {
      const testErrorInfo = 'test error info';
      const boomTestObject = Boom.msg('test error').withPayload(testErrorInfo);
      expect(boomTestObject).toBeInstanceOf(Boom);
      expect(boomTestObject.payload).toEqual(testErrorInfo);
    });
  });
});
