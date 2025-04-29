/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { createMock } from '@golevelup/ts-jest';
import { Test } from '@nestjs/testing';
import { Response } from 'express';

import { CsrfController } from './csrf.controller';

const requestResponseDefaultMocks = () => {
  const response = createMock<Response>({});
  const request = createMock<any>({
    csrfToken: jest.fn(() => {
      // csrfToken function should set csrf secret in cookie and return csrf token in response
      response.setHeader('set-cookie', '_csrf=csrf-secret');
      return 'csrf-token';
    }),
  });
  return { request, response };
};
const { request, response } = requestResponseDefaultMocks();

describe('CsrfController', () => {
  let csrfController: CsrfController;
  beforeEach(async () => {
    const app = await Test.createTestingModule({
      controllers: [CsrfController],
      providers: [],
    }).compile();
    csrfController = app.get<CsrfController>(CsrfController);
  });
  describe('csrf', () => {
    it('should return csrf token', () => {
      const responseHeaderSpy = jest.spyOn(response, 'setHeader');
      expect(csrfController.getCsrf(request)).toMatchObject({ csrfToken: 'csrf-token' });
      expect(responseHeaderSpy).toHaveBeenCalledWith('set-cookie', '_csrf=csrf-secret');
    });
  });
});
