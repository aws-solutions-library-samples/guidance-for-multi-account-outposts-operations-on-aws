/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { it, fc } from '@fast-check/jest';
import { getHelloMessages } from '../HelloApi';

describe('HelloApi', () => {
  const options = {
    cache: 'no-cache',
    credentials: 'include',
    headers: { 'Accept': 'application/json', 'X-CSRF-Token': undefined, 'Content-Type': 'application/json' },
    mode: 'cors',
    params: undefined,
    redirect: 'follow',
    skipCsrf: undefined,
  };

  const spyFetch = () => {
    global.fetch = () => Promise.resolve({ a: 'b' }) as unknown as Promise<Response>;
    return jest.spyOn(global, 'fetch');
  };

  describe('getHelloMessages', () => {
    it.prop([fc.string({ minLength: 1 }), fc.string({ minLength: 1 })])(
      'calls fetch with the correct parameters',
      async () => {
        const spy = spyFetch();
        await getHelloMessages();
        expect(spy).toHaveBeenLastCalledWith('/api/hello', {
          ...options,
          method: 'GET',
        });
      },
    );
  });
});
