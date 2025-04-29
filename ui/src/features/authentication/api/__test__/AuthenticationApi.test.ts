/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { it, fc } from '@fast-check/jest';
import { beforeEach } from '@jest/globals';
import * as api from '../AuthenticationApi';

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

const fetchThrowError = () => {
  throw new Error();
};
const toPromiseResponse = (a: unknown) => Promise.resolve(a as Response);
const prependApiUrlCurried = (a: string) => (b?: string) => ['/api', a, ...(b ? [b] : [])].join('/');
const prependAuthUrl = prependApiUrlCurried('auth');

jest.mock('../../../../helpers/BaseHelpers', () => ({
  ...jest.requireActual('../../../../helpers/BaseHelpers'),
  delay: jest.fn(),
}));

describe('AuthenticationApi', () => {
  let spy: jest.SpyInstance<Promise<Response>, [input: RequestInfo | URL, init?: RequestInit | undefined]>;

  beforeEach(() => {
    global.fetch = () => toPromiseResponse(simpleObject);
    spy = jest.spyOn(global, 'fetch');
  });

  describe('getAuthRedirectUrl', () => {
    it.prop([fc.string(), fc.webUrl(), fc.string()])(
      'calls fetch with the correct parameters',
      async (state, redirectUrl, pkceChallenge) => {
        await api.getAuthRedirectUrl(redirectUrl, state, pkceChallenge);
        expect(spy).toHaveBeenLastCalledWith(prependAuthUrl('authorize'), {
          ...options,
          method: 'POST',
          body: JSON.stringify({
            redirectUrl,
            state,
            pkceChallenge,
          }),
        });
      },
    );
  });

  describe('exchangeAuthCodeForIdToken', () => {
    it.prop([fc.string(), fc.webUrl(), fc.string()])(
      'calls fetch with the correct parameters',
      async (code, redirectUrl, pkceVerifier) => {
        await api.exchangeAuthCodeForIdToken(code, redirectUrl, pkceVerifier);
        expect(spy).toHaveBeenLastCalledWith(prependAuthUrl('token'), {
          ...options,
          method: 'POST',
          body: JSON.stringify({
            code,
            redirectUrl,
            pkceVerifier,
          }),
        });
      },
    );
  });

  describe('authStatus', () => {
    it('calls fetch with the correct parameters', async () => {
      await expect(api.authStatus()).resolves.toEqual(true);
      expect(spy).toHaveBeenLastCalledWith(prependAuthUrl('status'), options);
    });

    it('does not call fetch and returns false when fetch throws error', async () => {
      global.fetch = fetchThrowError;
      await expect(api.authStatus()).resolves.toEqual(false);
      expect(spy).not.toHaveBeenLastCalledWith(prependAuthUrl('status'), options);
    });
  });

  describe('logout', () => {
    it.prop([fc.webUrl()])('calls fetch with the correct parameters', async (redirectUrl) => {
      await api.logout(redirectUrl);
      expect(spy).toHaveBeenLastCalledWith(prependAuthUrl('logout'), {
        ...options,
        body: JSON.stringify({ redirectUrl }),
        method: 'POST',
      });
    });
  });
});
