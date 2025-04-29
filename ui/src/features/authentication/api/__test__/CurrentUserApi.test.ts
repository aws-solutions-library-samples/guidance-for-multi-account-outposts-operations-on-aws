/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { it, fc } from '@fast-check/jest';
import { beforeEach } from '@jest/globals';
import { UserData } from '../../../users/types/UserInterface';
import * as api from '../CurrentUserApi';

const options = {
  cache: 'no-cache',
  credentials: 'include',
  headers: { 'Accept': 'application/json', 'X-CSRF-Token': undefined, 'Content-Type': 'application/json' },
  mode: 'cors',
  params: undefined,
  redirect: 'follow',
  skipCsrf: undefined,
  method: 'GET',
};
const simpleObject = { a: 'b' };

const toPromiseResponse = (a: unknown) => Promise.resolve(a as Response);
const prependApiUrlCurried = (a: string) => (b?: string) => ['/api', a, ...(b ? [b] : [])].join('/');
const prependUserUrl = prependApiUrlCurried('user');

describe('CurrentUserApi', () => {
  let spy: jest.SpyInstance<Promise<Response>, [input: RequestInfo | URL, init?: RequestInit | undefined]>;

  beforeEach(() => {
    global.fetch = () => toPromiseResponse(simpleObject);
    spy = jest.spyOn(global, 'fetch');
  });

  describe('getCurrentUser', () => {
    it('calls fetch with the correct parameters', async () => {
      await api.getCurrentUser();
      expect(spy).toHaveBeenLastCalledWith(prependUserUrl(), options);
    });
  });

  describe('updateCurrentUser', () => {
    it.prop([fc.uuid(), fc.string(), fc.string()])(
      'calls fetch with the correct parameters',
      async (uid, firstName, lastName) => {
        await api.updateCurrentUser({ uid, firstName, lastName } as UserData);
        expect(spy).toHaveBeenLastCalledWith(prependUserUrl(), {
          ...options,
          body: JSON.stringify({ firstName, lastName }),
          method: 'PUT',
          params: {},
        });
      },
    );
  });
});
